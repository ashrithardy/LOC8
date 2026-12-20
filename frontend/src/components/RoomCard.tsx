import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import type { Room } from "@/lib/rooms";
import { CATEGORY_META, floorLabel, testidSafe } from "@/lib/rooms";
import { cn } from "@/lib/utils";

interface RoomCardProps {
  room: Room;
  index: number;
  onOpen: (room: Room) => void;
}

export default function RoomCard({ room, index, onOpen }: RoomCardProps) {
  const meta = CATEGORY_META[room.category];
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 12) * 0.04, ease: "easeOut" }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onOpen(room)}
      data-testid={`room-card-${testidSafe(room.room_number)}`}
      className="group flex flex-col rounded-xl border bg-card p-4 text-left shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-2xl font-semibold leading-none tracking-tight">
          {room.room_number}
        </span>
        <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </div>
      <p className="mt-2 truncate text-sm font-medium">{room.name}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-[11px] font-medium",
            meta.badgeClass,
          )}
        >
          {meta.label}
        </span>
        <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          Block {room.block}
        </span>
        <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {floorLabel(room.floor)}
        </span>
        {room.year !== null && (
          <span className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Year {room.year}
          </span>
        )}
      </div>
    </motion.button>
  );
}
