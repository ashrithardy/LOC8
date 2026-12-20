"""Pydantic v2 models for rooms + admin auth. Keep the TS mirrors in frontend/src/lib/rooms.ts in sync."""

import uuid
from typing import Optional

from pydantic import BaseModel, Field, field_validator

CATEGORIES = ("classroom", "laboratory", "admin", "other")


class Room(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    room_number: str
    name: str
    category: str = "classroom"
    block: int = 1
    floor: int = 0
    year: Optional[int] = None
    description: str = ""

    @field_validator("category")
    @classmethod
    def category_valid(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError(f"category must be one of {', '.join(CATEGORIES)}")
        return v


class RoomCreate(BaseModel):
    room_number: str
    name: str
    category: str = "classroom"
    block: int = 1
    floor: int = 0
    year: Optional[int] = None
    description: str = ""

    @field_validator("category")
    @classmethod
    def category_valid(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError(f"category must be one of {', '.join(CATEGORIES)}")
        return v


class RoomUpdate(BaseModel):
    room_number: Optional[str] = None
    name: Optional[str] = None
    category: Optional[str] = None
    block: Optional[int] = None
    floor: Optional[int] = None
    year: Optional[int] = None
    description: Optional[str] = None

    @field_validator("category")
    @classmethod
    def category_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in CATEGORIES:
            raise ValueError(f"category must be one of {', '.join(CATEGORIES)}")
        return v
