"""Secure admin authentication using PIN verification and signed sessions."""

import hashlib
import hmac
import os

from fastapi import HTTPException, Request

COOKIE_NAME = "loc8_admin"


def admin_pin() -> str:
    pin = os.environ.get("ADMIN_PIN")

    if not pin or len(pin) < 12:
        raise RuntimeError(
            "ADMIN_PIN must be configured and contain at least 12 characters."
        )

    return pin


def admin_token() -> str:
    secret = os.environ.get("SESSION_SECRET")

    if not secret or len(secret) < 32:
        raise RuntimeError(
            "SESSION_SECRET must be configured with a strong secret."
        )

    return hmac.new(
        secret.encode("utf-8"),
        b"loc8-admin-session",
        hashlib.sha256,
    ).hexdigest()


def verify_admin_pin(pin: str) -> bool:
    return hmac.compare_digest(pin, admin_pin())


def is_admin(request: Request) -> bool:
    session_cookie = request.cookies.get(COOKIE_NAME)

    if not session_cookie:
        return False

    return hmac.compare_digest(session_cookie, admin_token())


async def require_admin(request: Request) -> None:
    if not is_admin(request):
        raise HTTPException(
            status_code=401,
            detail="Admin authentication required",
        )