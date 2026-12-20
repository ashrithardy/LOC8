import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "next-themes";
import { MapPin, QrCode, Search, ShieldCheck, Sun, Moon, Home, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

const DESKTOP_NAV = [
  { to: "/search", label: "Search", icon: Search },
  { to: "/qr", label: "QR Signage", icon: QrCode },
  { to: "/admin", label: "Admin", icon: ShieldCheck },
];

const MOBILE_NAV = [
  { to: "/", label: "Home", icon: Home, testid: "nav-home" },
  { to: "/search", label: "Explore", icon: Compass, testid: "nav-search" },
  { to: "/qr", label: "QR Code", icon: QrCode, testid: "nav-qr" },
  { to: "/admin", label: "Admin", icon: ShieldCheck, testid: "nav-admin" },
];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex size-10 items-center justify-center rounded-full border bg-card text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      {isDark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

export default function AppShell() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <NavLink to="/" data-testid="brand-link" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <MapPin className="size-[18px]" />
            </span>
            <span className="font-heading text-xl font-bold tracking-tight">LOC8</span>
            <span className="hidden rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-widest text-muted-foreground sm:inline">
              GLEC
            </span>
          </NavLink>

          <nav className="flex items-center gap-1" data-testid="desktop-nav">
            {DESKTOP_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                data-testid={`nav-${to.slice(1)}`}
                className={({ isActive }) =>
                  cn(
                    "hidden rounded-full px-3.5 py-2 text-sm font-medium transition-colors md:inline-flex md:items-center md:gap-1.5",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )
                }
              >
                <Icon className="size-4" />
                {label}
              </NavLink>
            ))}
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      <nav
        data-testid="mobile-bottom-bar"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
      >
        {MOBILE_NAV.map(({ to, label, icon: Icon, testid }) => (
          <NavLink
            key={to}
            to={to}
            data-testid={testid}
            className={({ isActive }) =>
              cn(
                "flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground",
              )
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
