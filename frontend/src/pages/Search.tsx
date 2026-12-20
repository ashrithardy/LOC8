import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, SearchX, WifiOff, X } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Room, RoomCategory } from "@/lib/rooms";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  FALLBACK_ROOMS,
  filterRooms,
  type RoomFilters,
} from "@/lib/rooms";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import RoomCard from "@/components/RoomCard";
import RoomDetailSheet from "@/components/RoomDetailSheet";

const FLOOR_VALUES = ["0", "1", "2", "3", "4"];
const YEAR_VALUES = ["1", "2", "3", "4"];

interface ChipOption {
  value: string;
  label: string;
}

function ChipRow({
  label,
  options,
  activeValue,
  onPick,
  testPrefix,
}: {
  label: string;
  options: ChipOption[];
  activeValue: string;
  onPick: (value: string) => void;
  testPrefix: string;
}) {
  return (
    <div className="flex items-center gap-2" data-testid={`chip-row-${testPrefix}`}>
      <span className="hidden w-14 shrink-0 text-right text-[11px] font-medium uppercase tracking-widest text-muted-foreground sm:block">
        {label}
      </span>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto py-0.5">
        {options.map((option) => {
          const active = option.value === activeValue;
          return (
            <button
              key={option.value}
              type="button"
              data-testid={`chip-${testPrefix}-${option.value}`}
              aria-pressed={active}
              onClick={() => onPick(option.value)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-[#1E3A8A] bg-[#1E3A8A] text-blue-50 dark:border-blue-300 dark:bg-blue-300 dark:text-blue-950"
                  : "border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);

  const q = searchParams.get("q") ?? "";
  const catParam = searchParams.get("category");
  const category = CATEGORY_ORDER.includes(catParam as RoomCategory)
    ? (catParam as RoomCategory)
    : "all";
  const blockParam = searchParams.get("block");
  const block = blockParam === "1" || blockParam === "2" ? Number(blockParam) : "all";
  const floorParam = searchParams.get("floor");
  const floor =
    floorParam !== null && FLOOR_VALUES.includes(floorParam) ? Number(floorParam) : "all";
  const yearParam = searchParams.get("year");
  const year = yearParam !== null && YEAR_VALUES.includes(yearParam) ? Number(yearParam) : "all";

  const filters: RoomFilters = { q, category, block, floor, year };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === "all" || value === "") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: () => apiGet<Room[]>("/rooms"),
    retry: 1,
    staleTime: 60_000,
  });
  const loading = !roomsQuery.data && !roomsQuery.isError;
  const usingFallback = roomsQuery.isError && !roomsQuery.data;
  const rooms = roomsQuery.data ?? (usingFallback ? FALLBACK_ROOMS : []);

  const filtered = useMemo(() => filterRooms(rooms, filters), [rooms, q, category, block, floor, year]);
  const hasActiveFilters =
    q.trim() !== "" || category !== "all" || block !== "all" || floor !== "all" || year !== "all";

  return (
    <div className="mx-auto w-full max-w-6xl px-4">
      {/* Sticky search + filter header */}
      <div className="sticky top-14 z-30 -mx-4 border-b bg-background/90 px-4 pb-3 pt-4 backdrop-blur-md print:hidden">
        <div className="animate-loc8-pulse-ring rounded-xl">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              data-testid="search-input"
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
              placeholder="Search room number, section, block or facility…"
              aria-label="Search rooms"
              className="h-11 rounded-xl pl-10 pr-10 text-base"
            />
            {q !== "" && (
              <button
                type="button"
                data-testid="search-clear-button"
                aria-label="Clear search"
                onClick={() => setParam("q", "")}
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar mt-3 flex flex-col gap-2 overflow-x-auto">
          <ChipRow
            label="Category"
            testPrefix="category"
            activeValue={category}
            onPick={(value) => setParam("category", value)}
            options={[
              { value: "all", label: "All" },
              ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_META[c].plural })),
            ]}
          />
          <div className="flex gap-4">
            <ChipRow
              label="Block"
              testPrefix="block"
              activeValue={String(block)}
              onPick={(value) => setParam("block", value)}
              options={[
                { value: "all", label: "All" },
                { value: "1", label: "Block 1" },
                { value: "2", label: "Block 2" },
              ]}
            />
            <ChipRow
              label="Floor"
              testPrefix="floor"
              activeValue={String(floor)}
              onPick={(value) => setParam("floor", value)}
              options={[
                { value: "all", label: "All" },
                ...FLOOR_VALUES.map((f) => ({ value: f, label: f === "0" ? "Ground" : f })),
              ]}
            />
            <ChipRow
              label="Year"
              testPrefix="year"
              activeValue={String(year)}
              onPick={(value) => setParam("year", value)}
              options={[
                { value: "all", label: "All" },
                ...YEAR_VALUES.map((y) => ({ value: y, label: `Yr ${y}` })),
              ]}
            />
          </div>
        </div>
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between gap-3 pb-3 pt-5">
        <p className="text-sm text-muted-foreground" data-testid="results-count">
          {loading ? "Loading rooms…" : `${filtered.length} ${filtered.length === 1 ? "room" : "rooms"} found`}
        </p>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            data-testid="clear-all-filters-button"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            <X className="size-4" />
            Clear all filters
          </Button>
        )}
      </div>

      {usingFallback && (
        <div
          data-testid="offline-fallback-banner"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <WifiOff className="mt-0.5 size-4 shrink-0" />
          Campus server unreachable — showing the built-in room directory. Everything still works
          offline.
        </div>
      )}

      {/* Room grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-[124px] animate-pulse rounded-xl border bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center" data-testid="no-results-state">
          <SearchX className="size-10 text-muted-foreground" />
          <div>
            <p className="font-heading text-lg font-semibold">No rooms match</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a room number like “2101”, a section like “CSE-A”, or clear the filters.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            data-testid="no-results-clear-button"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 pb-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((room, index) => (
            <RoomCard key={room.id} room={room} index={index} onOpen={setActiveRoom} />
          ))}
        </div>
      )}

      <RoomDetailSheet room={activeRoom} onClose={() => setActiveRoom(null)} />
    </div>
  );
}
