// Room domain types + offline fallback. Mirrors backend/models/room.py — keep in sync by hand.
import type { LucideIcon } from "lucide-react";
import { Presentation, FlaskConical, Briefcase, LayoutGrid } from "lucide-react";

export type RoomCategory = "classroom" | "laboratory" | "admin" | "other";

export interface Room {
  id: string;
  room_number: string;
  name: string;
  category: RoomCategory;
  block: number;
  floor: number;
  year: number | null;
  description: string;
}

export const CATEGORY_ORDER: RoomCategory[] = ["classroom", "laboratory", "admin", "other"];

export const CATEGORY_META: Record<
  RoomCategory,
  { label: string; plural: string; badgeClass: string; icon: LucideIcon; iconClass: string }
> = {
  classroom: {
    label: "Classroom",
    plural: "Classrooms",
    badgeClass:
      "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900",
    icon: Presentation,
    iconClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  laboratory: {
    label: "Laboratory",
    plural: "Laboratories",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900",
    icon: FlaskConical,
    iconClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  admin: {
    label: "Admin Office",
    plural: "Admin Offices",
    badgeClass:
      "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900",
    icon: Briefcase,
    iconClass: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
  other: {
    label: "Other Facility",
    plural: "Others",
    badgeClass:
      "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900",
    icon: LayoutGrid,
    iconClass: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  },
};

export function floorLabel(floor: number): string {
  return floor === 0 ? "Ground Floor" : `Floor ${floor}`;
}

export function testidSafe(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export interface RoomFilters {
  q: string;
  category: RoomCategory | "all";
  block: number | "all";
  floor: number | "all";
  year: number | "all";
}

export const DEFAULT_FILTERS: RoomFilters = {
  q: "",
  category: "all",
  block: "all",
  floor: "all",
  year: "all",
};

export function roomHaystack(room: Room): string {
  return [
    room.room_number,
    room.name,
    CATEGORY_META[room.category].plural,
    CATEGORY_META[room.category].label,
    `block ${room.block}`,
    floorLabel(room.floor),
    room.year !== null ? `year ${room.year}` : "",
  ]
    .join(" ")
    .toLowerCase();
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  const q = filters.q.trim().toLowerCase();
  return rooms.filter((room) => {
    if (filters.category !== "all" && room.category !== filters.category) return false;
    if (filters.block !== "all" && room.block !== filters.block) return false;
    if (filters.floor !== "all" && room.floor !== filters.floor) return false;
    if (filters.year !== "all" && room.year !== filters.year) return false;
    if (q && !roomHaystack(room).includes(q)) return false;
    return true;
  });
}

export function countByCategory(rooms: Room[]): Record<RoomCategory, number> {
  const counts = { classroom: 0, laboratory: 0, admin: 0, other: 0 };
  for (const room of rooms) counts[room.category] += 1;
  return counts;
}

const fb = (
  room_number: string,
  name: string,
  category: RoomCategory,
  block: number,
  floor: number,
  year: number | null = null,
): Room => ({ id: `fb-${room_number}`, room_number, name, category, block, floor, year, description: "" });

// Full GLEC directory, identical to the backend seed — used when /api/rooms is unreachable
// (e.g. the static CDN preview) so search, filters and QR signage keep working.
export const FALLBACK_ROOMS: Room[] = [
  fb("1101", "CSE-C", "classroom", 1, 1, 1),
  fb("1102", "CSE-D", "classroom", 1, 1, 1),
  fb("1106", "CSE-E", "classroom", 1, 1, 1),
  fb("1107", "CSE-A", "classroom", 1, 1, 1),
  fb("1108", "CSE-B", "classroom", 1, 1, 1),
  fb("1401", "AIML-A", "classroom", 1, 4, 1),
  fb("1402", "AIML-B", "classroom", 1, 4, 1),
  fb("1406", "CSE-F", "classroom", 1, 4, 1),
  fb("2101", "CSE-A", "classroom", 2, 1, 2),
  fb("2103", "IT-B", "classroom", 2, 1, 3),
  fb("2104", "IT-A", "classroom", 2, 1, 3),
  fb("2105", "CS", "classroom", 2, 1, 2),
  fb("2106", "CSE-E", "classroom", 2, 1, 2),
  fb("2107", "CSE-D", "classroom", 2, 1, 2),
  fb("2108", "CSE-C", "classroom", 2, 1, 2),
  fb("2109", "CSE-B", "classroom", 2, 1, 2),
  fb("2204", "CSE-A", "classroom", 2, 2, 3),
  fb("2205", "CSE-B", "classroom", 2, 2, 3),
  fb("2206", "CSE-C", "classroom", 2, 2, 3),
  fb("2303", "IT-B", "classroom", 2, 3, 4),
  fb("2304", "IT-A", "classroom", 2, 3, 4),
  fb("2306", "CSE-B", "classroom", 2, 3, 4),
  fb("1002", "EG (60)", "laboratory", 1, 0),
  fb("1103", "Chemistry", "laboratory", 1, 1),
  fb("1104", "Physics", "laboratory", 1, 1),
  fb("1105", "PPS", "laboratory", 1, 1),
  fb("1201A", "Computer Center", "laboratory", 1, 2),
  fb("1201B", "ACS", "laboratory", 1, 2),
  fb("1202", "Reading Lab", "laboratory", 1, 2),
  fb("1302", "English", "laboratory", 1, 3),
  fb("1305", "EG", "laboratory", 1, 3),
  fb("1308", "BE", "laboratory", 1, 3),
  fb("1407", "DSA", "laboratory", 1, 4),
  fb("1408", "JAVA", "laboratory", 1, 4),
  fb("2001", "BEE", "laboratory", 2, 0),
  fb("2002", "EWS", "laboratory", 2, 0),
  fb("2207", "VAD/OS", "laboratory", 2, 2),
  fb("2208", "CN", "laboratory", 2, 2),
  fb("2307", "SE", "laboratory", 2, 3),
  fb("2308", "AI", "laboratory", 2, 3),
  fb("2405A,2406A", "Computer Lab", "laboratory", 2, 4),
  fb("1001", "Office Room", "admin", 1, 0),
  fb("1004", "Principal Cabin", "admin", 1, 0),
  fb("1003", "Examination Branch", "admin", 1, 0),
  fb("1007", "Board Room", "admin", 1, 0),
  fb("1303", "HOD Cabin-1", "admin", 1, 3),
  fb("1306,1307", "Staff Room", "admin", 1, 3),
  fb("1404", "Placement Office", "admin", 1, 4),
  fb("2201", "Staff Room", "admin", 2, 2),
  fb("2202", "HOD Cabin-2", "admin", 2, 2),
  fb("2301", "Staff Room", "admin", 2, 3),
  fb("2404", "Placement Office", "admin", 2, 4),
  fb("1006", "Stationery", "other", 1, 0),
  fb("1005", "House Keeping", "other", 1, 0),
  fb("1011", "Dining Hall", "other", 1, 0),
  fb("1203", "Library", "other", 1, 2),
  fb("1204,1209", "Reading Room", "other", 1, 2),
  fb("1301", "Seminar Hall", "other", 1, 3),
  fb("1410", "Tutorial", "other", 1, 4),
  fb("1405", "Central Store", "other", 1, 4),
  fb("1403", "Pantry to Staff", "other", 1, 4),
  fb("2003", "Canteen", "other", 2, 0),
  fb("2005", "Power House", "other", 2, 0),
  fb("2007", "Sick Room", "other", 2, 0),
  fb("2203", "Tutorial", "other", 2, 2),
];
