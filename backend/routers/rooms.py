"""Room CRUD. Reads are public (that is the whole point of LOC8); writes require the admin cookie."""

from pymongo import ReturnDocument
from fastapi import APIRouter, Depends, HTTPException

from lib.auth import require_admin
from lib.db import db
from models.room import Room, RoomCreate, RoomUpdate

router = APIRouter(tags=["rooms"])

SORT = [("block", 1), ("floor", 1), ("room_number", 1)]


@router.get("/rooms", response_model=list[Room])
async def list_rooms():
    docs = await db.rooms.find().sort(SORT).to_list(2000)
    return [Room(**doc) for doc in docs]


@router.post("/rooms", response_model=Room, status_code=201, dependencies=[Depends(require_admin)])
async def create_room(body: RoomCreate):
    room = Room(**body.model_dump())
    await db.rooms.insert_one(room.model_dump())
    return room


@router.put("/rooms/{room_id}", response_model=Room, dependencies=[Depends(require_admin)])
async def update_room(room_id: str, body: RoomUpdate):
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="No fields to update")
    doc = await db.rooms.find_one_and_update(
        {"id": room_id},
        {"$set": changes},
        return_document=ReturnDocument.AFTER,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Room not found")
    return Room(**doc)


@router.delete("/rooms/{room_id}", dependencies=[Depends(require_admin)])
async def delete_room(room_id: str):
    result = await db.rooms.delete_one({"id": room_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"ok": True}
