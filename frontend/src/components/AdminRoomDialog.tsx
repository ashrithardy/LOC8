import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiPost, apiPut, ApiError } from "@/lib/api";
import type { Room, RoomCategory } from "@/lib/rooms";
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/rooms";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface AdminRoomDialogProps {
  open: boolean;
  room: Room | null; // null → create mode
  onOpenChange: (open: boolean) => void;
}

interface FormState {
  room_number: string;
  name: string;
  category: RoomCategory;
  block: string;
  floor: string;
  year: string;
  description: string;
}

const EMPTY_FORM: FormState = {
  room_number: "",
  name: "",
  category: "classroom",
  block: "1",
  floor: "0",
  year: "",
  description: "",
};

const FLOOR_OPTIONS = ["0", "1", "2", "3", "4"];
const YEAR_OPTIONS = ["1", "2", "3", "4"];

export default function AdminRoomDialog({ open, room, onOpenChange }: AdminRoomDialogProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (room) {
      setForm({
        room_number: room.room_number,
        name: room.name,
        category: room.category,
        block: String(room.block),
        floor: String(room.floor),
        year: room.year === null ? "" : String(room.year),
        description: room.description,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, room]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        room_number: form.room_number.trim(),
        name: form.name.trim(),
        category: form.category,
        block: Number(form.block),
        floor: Number(form.floor),
        year: form.year === "" ? null : Number(form.year),
        description: form.description.trim(),
      };
      return room ? apiPut<Room>(`/rooms/${room.id}`, payload) : apiPost<Room>("/rooms", payload);
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast.success(room ? `Room ${saved.room_number} updated` : `Room ${saved.room_number} added`);
      onOpenChange(false);
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        queryClient.setQueryData(["admin", "session"], { authenticated: false });
        toast.error("Session expired — sign in again");
        onOpenChange(false);
        return;
      }
      const invalid =
        error instanceof ApiError && (error.status === 422 || error.status === 400);
      toast.error(
        invalid
          ? "Check the room details — category, block and floor must be valid"
          : "Could not save the room",
      );
    },
  });

  const canSave = form.room_number.trim() !== "" && form.name.trim() !== "" && !save.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="room-dialog" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{room ? `Edit room ${room.room_number}` : "Add a room"}</DialogTitle>
          <DialogDescription>
            {room
              ? "Update the room details and save your changes."
              : "Register a new classroom, lab, office or facility to the campus directory."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="room-number-input">Room number</Label>
              <Input
                id="room-number-input"
                data-testid="room-dialog-room-number-input"
                value={form.room_number}
                onChange={(e) => setForm((f) => ({ ...f, room_number: e.target.value }))}
                placeholder="e.g. 1101 or 1201A"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="room-name-input">Room name / section</Label>
              <Input
                id="room-name-input"
                data-testid="room-dialog-name-input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. CSE-A, Library"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Category</Label>
            <Select
              value={form.category}
              onValueChange={(value: string) =>
                setForm((f) => ({ ...f, category: value as RoomCategory }))
              }
            >
              <SelectTrigger data-testid="room-dialog-category-select">
                <SelectValue>{(v: string) => CATEGORY_META[v as RoomCategory]?.plural ?? v}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_ORDER.map((category) => (
                  <SelectItem key={category} value={category}>
                    {CATEGORY_META[category].plural}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label>Block</Label>
              <Select value={form.block} onValueChange={(value: string) => setForm((f) => ({ ...f, block: value }))}>
                <SelectTrigger data-testid="room-dialog-block-select">
                  <SelectValue>{(v: string) => `Block ${v}`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Block 1</SelectItem>
                  <SelectItem value="2">Block 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Floor</Label>
              <Select value={form.floor} onValueChange={(value: string) => setForm((f) => ({ ...f, floor: value }))}>
                <SelectTrigger data-testid="room-dialog-floor-select">
                  <SelectValue>{(v: string) => (v === "0" ? "Ground" : `Floor ${v}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {FLOOR_OPTIONS.map((floor) => (
                    <SelectItem key={floor} value={floor}>
                      {floor === "0" ? "Ground" : `Floor ${floor}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Year</Label>
              <Select
                value={form.year === "" ? "none" : form.year}
                onValueChange={(value: string) =>
                  setForm((f) => ({ ...f, year: value === "none" ? "" : value }))
                }
              >
                <SelectTrigger data-testid="room-dialog-year-select">
                  <SelectValue>{(v: string) => (v ? `Year ${v}` : "Not assigned")}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not assigned</SelectItem>
                  {YEAR_OPTIONS.map((year) => (
                    <SelectItem key={year} value={year}>
                      Year {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="room-description-input">Notes (optional)</Label>
            <Textarea
              id="room-description-input"
              data-testid="room-dialog-description-input"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g. Next to the stairwell, projector available"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            data-testid="room-dialog-cancel-button"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            data-testid="room-dialog-save-button"
            disabled={!canSave}
            onClick={() => save.mutate()}
          >
            {save.isPending ? "Saving…" : room ? "Save changes" : "Add room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
