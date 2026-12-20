import { useState } from "react";
import { Check, Copy, Footprints } from "lucide-react";
import { toast } from "sonner";
import type { Room } from "@/lib/rooms";
import { CATEGORY_META, floorLabel } from "@/lib/rooms";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface RoomDetailSheetProps {
  room: Room | null;
  onClose: () => void;
}

export default function RoomDetailSheet({ room, onClose }: RoomDetailSheetProps) {
  const [copied, setCopied] = useState(false);
  if (!room) return null;

  const meta = CATEGORY_META[room.category];
  const wayfinding = `Enter Block ${room.block}, take the stairs or lift to the ${floorLabel(
    room.floor,
  ).toLowerCase()}, and follow the corridor to room ${room.room_number}.`;

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(
        `Room ${room.room_number} — ${room.name} (${meta.label}), Block ${room.block}, ${floorLabel(room.floor)}${room.year !== null ? `, Year ${room.year}` : ""}`,
      );
      setCopied(true);
      toast.success("Room details copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy details");
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        data-testid="room-detail-sheet"
        className="rounded-t-2xl px-5 pb-8 pt-2 sm:max-w-md sm:rounded-none"
      >
        <SheetHeader className="border-b pb-4 text-left">
          <SheetTitle className="flex flex-col gap-1">
            <span className="font-mono text-3xl font-semibold tracking-tight">{room.room_number}</span>
            <span className="text-base font-medium text-muted-foreground">{room.name}</span>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full border px-2.5 py-1 text-xs font-medium", meta.badgeClass)}>
            {meta.plural}
          </span>
          <span className="rounded-full border px-2.5 py-1 text-xs font-medium">Block {room.block}</span>
          <span className="rounded-full border px-2.5 py-1 text-xs font-medium">
            {floorLabel(room.floor)}
          </span>
          {room.year !== null && (
            <span className="rounded-full border px-2.5 py-1 text-xs font-medium">Year {room.year}</span>
          )}
        </div>

        <div
          data-testid="room-wayfinding"
          className="mt-5 rounded-xl border border-primary/25 bg-accent p-4"
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
            <Footprints className="size-4" />
            How to get there
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-accent-foreground/90">{wayfinding}</p>
        </div>

        {room.description && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{room.description}</p>
        )}

        <Button className="mt-6 w-full" size="lg" data-testid="room-copy-details-button" onClick={copyDetails}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy room details"}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
