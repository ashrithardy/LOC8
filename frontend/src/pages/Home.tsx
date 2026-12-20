import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight, Search, Zap } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Room } from "@/lib/rooms";
import { CATEGORY_META, CATEGORY_ORDER, FALLBACK_ROOMS, countByCategory } from "@/lib/rooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Home() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  // Directory stats; falls back to the built-in dataset when the backend is unreachable.
  const roomsQuery = useQuery({
    queryKey: ["rooms"],
    queryFn: () => apiGet<Room[]>("/rooms"),
    retry: 1,
    staleTime: 60_000,
  });
  const rooms = roomsQuery.data ?? FALLBACK_ROOMS;
  const counts = countByCategory(rooms);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(term.trim() ? `/search?q=${encodeURIComponent(term.trim())}` : "/search");
  };

  return (
    <div>
      {/* Hero — plain deep-blue backdrop, college name only */}
      <section className="relative flex min-h-[72svh] items-end overflow-hidden bg-gradient-to-br from-[#0B1F4B] via-[#142A62] to-[#0A1428] print:hidden">
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-2xl text-white"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-blue-200 backdrop-blur">
              <Zap className="size-3.5" />
              Gokaraju Lailavathi Engineering College
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              Find any room on campus.
              <span className="block text-blue-300">In seconds.</span>
            </h1>

            <form onSubmit={submitSearch} className="mt-7 flex gap-2" data-testid="hero-search-form">
              <div className="relative flex-1 sm:max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  data-testid="hero-search-input"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Try “2101”, “CSE-A” or “Library”…"
                  aria-label="Search rooms"
                  className="h-12 rounded-xl border-white/20 bg-white/95 pl-10 text-base text-slate-900 shadow-lg placeholder:text-slate-400"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                data-testid="hero-search-button"
                className="h-12 rounded-xl px-5 font-semibold"
              >
                Search
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">Browse by category</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {rooms.length} rooms across 2 blocks · floors Ground to 4
            </p>
          </div>
          <Link
            to="/search"
            data-testid="view-all-rooms-link"
            className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:inline-flex"
          >
            View all rooms
            <ChevronRight className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORY_ORDER.map((category, index) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  to={`/search?category=${category}`}
                  data-testid={`category-card-${category}`}
                  className="group flex h-full flex-col rounded-xl border bg-card p-4 shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md"
                >
                  <span
                    className={`flex size-11 items-center justify-center rounded-lg ${meta.iconClass}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="mt-3 font-heading text-lg font-semibold tracking-tight">
                    {meta.plural}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    {counts[category]} locations
                    <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Block quick jump */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[1, 2].map((block) => (
            <Link
              key={block}
              to={`/search?block=${block}`}
              data-testid={`block-card-${block}`}
              className="group flex items-center justify-between rounded-xl border bg-card p-5 shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <p className="font-heading text-lg font-semibold tracking-tight">Block {block}</p>
                <p className="text-sm text-muted-foreground">
                  {rooms.filter((room) => room.block === block).length} rooms · labs · offices
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>

        <p
          data-testid="footer-tagline"
          className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground"
        >
          <span>LOC8</span>
          <span aria-hidden className="size-1 rounded-full bg-muted-foreground/60" />
          <span>Locate</span>
          <span aria-hidden className="size-1 rounded-full bg-muted-foreground/60" />
          <span>Room Finder</span>
        </p>
      </section>
    </div>
  );
}
