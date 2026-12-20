"""Admin login, logout and session management."""

import os

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel

from lib.auth import (
    COOKIE_NAME,
    admin_token,
    is_admin,
    verify_admin_pin,
)

router = APIRouter(prefix="/admin", tags=["admin"])


class AdminLoginRequest(BaseModel):
    pin: str


class AdminOkResponse(BaseModel):
    ok: bool


class AdminSessionResponse(BaseModel):
    authenticated: bool


@router.post("/login", response_model=AdminOkResponse)
async def admin_login(body: AdminLoginRequest, response: Response):
    if not verify_admin_pin(body.pin):
        raise HTTPException(status_code=401, detail="Incorrect PIN")

    secure_cookie = os.environ.get(
        "COOKIE_SECURE", "false"
    ).lower() in ("true", "1", "yes")

    response.set_cookie(
        key=COOKIE_NAME,
        value=admin_token(),
        httponly=True,
        secure=secure_cookie,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
        path="/",
    )

    return AdminOkResponse(ok=True)


@router.post("/logout", response_model=AdminOkResponse)
async def admin_logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
    )

    return AdminOkResponse(ok=True)


@router.get("/session", response_model=AdminSessionResponse)
async def admin_session(request: Request):
    return AdminSessionResponse(authenticated=is_admin(request))