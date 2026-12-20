import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Briefcase,
  FlaskConical,
  LayoutGrid,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Presentation,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { apiDelete, apiGet, apiPost, ApiError } from "@/lib/api";
import type { Room } from "@/lib/rooms";
import { CATEGORY_META, floorLabel, testidSafe } from "@/lib/rooms";
import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AdminRoomDialog from "@/components/AdminRoomDialog";

interface AdminSession {
  authenticated: boolean;
}

function PinGate() {
  const queryClient = useQueryClient();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shaking, setShaking] = useState(false);

  const login = useMutation({
    mutationFn: () => apiPost("/admin/login", { pin }),
    onSuccess: () => {
      queryClient.setQueryData<AdminSession>(["admin", "session"], { authenticated: true });
      toast.success("Welcome back, admin");
    },
    onError: (err) => {
      const incorrect = err instanceof ApiError && err.status === 401;
      setError(incorrect ? "Incorrect PIN — try again" : "Could not reach the server");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    },
  });

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pt-16">
      <div
        data-testid="admin-pin-gate"
        className={`w-full rounded-2xl border bg-card p-8 text-center shadow-sm ${shaking ? "animate-loc8-shake" : ""}`}
      >
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Lock className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight">Admin access</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the admin PIN to manage the campus room directory.
        </p>

        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (pin.trim()) login.mutate();
          }}
          data-testid="admin-login-form"
        >
          <Input
            type="password"
            data-testid="admin-pin-input"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Admin PIN"
            aria-label="Admin PIN"
            autoComplete="current-password"
            className="h-12 text-center font-mono text-lg tracking-widest"
          />
          {error && (
            <p className="text-sm font-medium text-destructive" data-testid="admin-login-error" role="alert">
              {error}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            data-testid="admin-login-button"
            disabled={pin.trim() === "" || login.isPending}
          >
            <ShieldCheck className="size-4" />
            {login.isPending ? "Checking…" : "Unlock panel"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function Admin() {
  const queryClient = useQueryClient();
  const [tableFilter, setTableFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);

  const sessionQuery = useQuery({
    queryKey: ["admin", "session"],
    queryFn: () => apiGet<AdminSession>("/admin/session"),
    retry: false,
  });
  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: () => apiGet<Room[]>("/rooms"),
    retry: 1,
    staleTime: 60_000,
  });

  const authenticated = sessionQuery.data?.authenticated === true;
  const rooms = roomsQuery.data ?? [];

  const onAuthLost = () =>
    queryClient.setQueryData<AdminSession>(["admin", "session"], { authenticated: false });

  const logout = useMutation({
    mutationFn: () => apiPost("/admin/logout"),
    onSuccess: () => {
      onAuthLost();
      toast.success("Signed out of the admin panel");
    },
  });

  const removeRoom = useMutation({
    mutationFn: (id: string) => apiDelete(`/rooms/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast.success("Room deleted");
      setRoomToDelete(null);
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        onAuthLost();
        toast.error("Session expired — sign in again");
        return;
      }
      toast.error("Could not delete the room");
    },
  });

  const filteredRooms = useMemo(() => {
    const needle = tableFilter.trim().toLowerCase();
    if (!needle) return rooms;
    return rooms.filter(
      (room) =>
        room.room_number.toLowerCase().includes(needle) ||
        room.name.toLowerCase().includes(needle) ||
        CATEGORY_META[room.category].plural.toLowerCase().includes(needle),
    );
  }, [rooms, tableFilter]);

  if (sessionQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-16">
        <div className="h-72 animate-pulse rounded-2xl border bg-card" />
      </div>
    );
  }

  if (!authenticated) return <PinGate />;

  const stats = [
    { label: "Total rooms", value: rooms.length, icon: ShieldCheck, iconClass: "bg-primary/10 text-primary" },
    {
      label: "Classrooms",
      value: rooms.filter((r) => r.category === "classroom").length,
      icon: Presentation,
      iconClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      label: "Laboratories",
      value: rooms.filter((r) => r.category === "laboratory").length,
      icon: FlaskConical,
      iconClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Admin offices",
      value: rooms.filter((r) => r.category === "admin").length,
      icon: Briefcase,
      iconClass: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "Other facilities",
      value: rooms.filter((r) => r.category === "other").length,
      icon: LayoutGrid,
      iconClass: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Room directory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit or remove rooms — changes go live for everyone instantly.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            data-testid="admin-add-room-button"
            onClick={() => {
              setEditingRoom(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add room
          </Button>
          <Button
            variant="outline"
            data-testid="admin-logout-button"
            onClick={() => logout.mutate()}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="admin-stats">
        {stats.map(({ label, value, icon: Icon, iconClass }) => (
          <div key={label} className="rounded-xl border bg-card p-4 shadow-sm">
            <span className={`flex size-9 items-center justify-center rounded-lg ${iconClass}`}>
              <Icon className="size-4" />
            </span>
            <p className="mt-2.5 font-heading text-2xl font-bold tracking-tight" data-testid={`admin-stat-${label.toLowerCase().replace(/ /g, "-")}`}>
              {value}
            </p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Table filter */}
      <div className="relative mt-8 max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          data-testid="admin-table-filter-input"
          value={tableFilter}
          onChange={(e) => setTableFilter(e.target.value)}
          placeholder="Filter the table…"
          aria-label="Filter rooms table"
          className="pl-10"
        />
      </div>

      {/* Rooms table */}
      <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm" data-testid="admin-rooms-table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-center">Block</TableHead>
              <TableHead className="text-center">Floor</TableHead>
              <TableHead className="text-center">Year</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roomsQuery.isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Loading rooms…
                </TableCell>
              </TableRow>
            ) : filteredRooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No rooms match “{tableFilter}”.
                </TableCell>
              </TableRow>
            ) : (
              filteredRooms.map((room) => (
                <TableRow key={room.id} data-testid={`admin-room-row-${testidSafe(room.room_number)}`}>
                  <TableCell className="font-mono font-semibold">{room.room_number}</TableCell>
                  <TableCell className="max-w-52 truncate">{room.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={CATEGORY_META[room.category].badgeClass}>
                      {CATEGORY_META[room.category].plural}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{room.block}</TableCell>
                  <TableCell className="text-center">{floorLabel(room.floor)}</TableCell>
                  <TableCell className="text-center">{room.year ?? "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit room ${room.room_number}`}
                        data-testid={`admin-edit-button-${testidSafe(room.room_number)}`}
                        onClick={() => {
                          setEditingRoom(room);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete room ${room.room_number}`}
                        data-testid={`admin-delete-button-${testidSafe(room.room_number)}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setRoomToDelete(room)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AdminRoomDialog open={dialogOpen} room={editingRoom} onOpenChange={setDialogOpen} />

      {/* Delete confirmation */}
      <Dialog open={roomToDelete !== null} onOpenChange={(open) => !open && setRoomToDelete(null)}>
        <DialogContent className="sm:max-w-sm" data-testid="delete-confirm-dialog">
          <DialogHeader>
            <DialogTitle>Delete room {roomToDelete?.room_number}?</DialogTitle>
            <DialogDescription>
              {roomToDelete?.name} will be removed from the campus directory for everyone. This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" data-testid="admin-delete-cancel-button" onClick={() => setRoomToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              data-testid="admin-delete-confirm-button"
              disabled={removeRoom.isPending}
              onClick={() => roomToDelete && removeRoom.mutate(roomToDelete.id)}
            >
              {removeRoom.isPending ? "Deleting…" : "Delete room"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
