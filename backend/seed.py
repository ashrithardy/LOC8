"""Seed all GLEC rooms (transcribed from the original LOC8 HTML prototype).
Non-destructive and idempotent: upserts every room by room_number, leaves any
admin-created rooms untouched.
Run: cd /app/backend && python seed.py
"""

import asyncio

from lib.db import db, ensure_indexes
from models.room import Room

# (room_number, name, category, block, floor, year) — year is None outside classrooms.
ROOMS: list[tuple[str, str, str, int, int, int | None]] = [
    # Classrooms — Block 1 (Year 1)
    ("1101", "CSE-C", "classroom", 1, 1, 1),
    ("1102", "CSE-D", "classroom", 1, 1, 1),
    ("1106", "CSE-E", "classroom", 1, 1, 1),
    ("1107", "CSE-A", "classroom", 1, 1, 1),
    ("1108", "CSE-B", "classroom", 1, 1, 1),
    ("1401", "AIML-A", "classroom", 1, 4, 1),
    ("1402", "AIML-B", "classroom", 1, 4, 1),
    ("1406", "CSE-F", "classroom", 1, 4, 1),
    # Classrooms — Block 2 (Years 2-4)
    ("2101", "CSE-A", "classroom", 2, 1, 2),
    ("2103", "IT-B", "classroom", 2, 1, 3),
    ("2104", "IT-A", "classroom", 2, 1, 3),
    ("2105", "CS", "classroom", 2, 1, 2),
    ("2106", "CSE-E", "classroom", 2, 1, 2),
    ("2107", "CSE-D", "classroom", 2, 1, 2),
    ("2108", "CSE-C", "classroom", 2, 1, 2),
    ("2109", "CSE-B", "classroom", 2, 1, 2),
    ("2204", "CSE-A", "classroom", 2, 2, 3),
    ("2205", "CSE-B", "classroom", 2, 2, 3),
    ("2206", "CSE-C", "classroom", 2, 2, 3),
    ("2303", "IT-B", "classroom", 2, 3, 4),
    ("2304", "IT-A", "classroom", 2, 3, 4),
    ("2306", "CSE-B", "classroom", 2, 3, 4),
    # Laboratories — Block 1
    ("1002", "EG (60)", "laboratory", 1, 0, None),
    ("1103", "Chemistry", "laboratory", 1, 1, None),
    ("1104", "Physics", "laboratory", 1, 1, None),
    ("1105", "PPS", "laboratory", 1, 1, None),
    ("1201A", "Computer Center", "laboratory", 1, 2, None),
    ("1201B", "ACS", "laboratory", 1, 2, None),
    ("1202", "Reading Lab", "laboratory", 1, 2, None),
    ("1302", "English", "laboratory", 1, 3, None),
    ("1305", "EG", "laboratory", 1, 3, None),
    ("1308", "BE", "laboratory", 1, 3, None),
    ("1407", "DSA", "laboratory", 1, 4, None),
    ("1408", "JAVA", "laboratory", 1, 4, None),
    # Laboratories — Block 2
    ("2001", "BEE", "laboratory", 2, 0, None),
    ("2002", "EWS", "laboratory", 2, 0, None),
    ("2207", "VAD/OS", "laboratory", 2, 2, None),
    ("2208", "CN", "laboratory", 2, 2, None),
    ("2307", "SE", "laboratory", 2, 3, None),
    ("2308", "AI", "laboratory", 2, 3, None),
    ("2405A,2406A", "Computer Lab", "laboratory", 2, 4, None),
    # Administrative offices
    ("1001", "Office Room", "admin", 1, 0, None),
    ("1004", "Principal Cabin", "admin", 1, 0, None),
    ("1003", "Examination Branch", "admin", 1, 0, None),
    ("1007", "Board Room", "admin", 1, 0, None),
    ("1303", "HOD Cabin-1", "admin", 1, 3, None),
    ("1306,1307", "Staff Room", "admin", 1, 3, None),
    ("1404", "Placement Office", "admin", 1, 4, None),
    ("2201", "Staff Room", "admin", 2, 2, None),
    ("2202", "HOD Cabin-2", "admin", 2, 2, None),
    ("2301", "Staff Room", "admin", 2, 3, None),
    ("2404", "Placement Office", "admin", 2, 4, None),
    # Others — Block 1
    ("1006", "Stationery", "other", 1, 0, None),
    ("1005", "House Keeping", "other", 1, 0, None),
    ("1011", "Dining Hall", "other", 1, 0, None),
    ("1203", "Library", "other", 1, 2, None),
    ("1204,1209", "Reading Room", "other", 1, 2, None),
    ("1301", "Seminar Hall", "other", 1, 3, None),
    ("1410", "Tutorial", "other", 1, 4, None),
    ("1405", "Central Store", "other", 1, 4, None),
    ("1403", "Pantry to Staff", "other", 1, 4, None),
    # Others — Block 2
    ("2003", "Canteen", "other", 2, 0, None),
    ("2005", "Power House", "other", 2, 0, None),
    ("2007", "Sick Room", "other", 2, 0, None),
    ("2203", "Tutorial", "other", 2, 2, None),
]


async def seed() -> None:
    # Repair docs left behind by an interrupted earlier run: an upsert insert that never
    # reached $setOnInsert carries no id (id: null), which would collide on the unique index.
    await db.rooms.delete_many({"id": None})
    for rn, name, cat, block, floor, year in ROOMS:
        room = Room(room_number=rn, name=name, category=cat, block=block, floor=floor, year=year)
        payload = room.model_dump()
        await db.rooms.update_one(
            {"room_number": rn},
            {
                "$set": {k: v for k, v in payload.items() if k != "id"},
                "$setOnInsert": {"id": payload["id"]},
            },
            upsert=True,
        )
    await ensure_indexes()
    print(f"Upserted {len(ROOMS)} rooms.")


if __name__ == "__main__":
    asyncio.run(seed())
