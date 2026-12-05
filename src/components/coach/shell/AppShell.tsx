import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  GraduationCap,
  LayoutDashboard,
  ClipboardCheck,
  Settings2,
  HeartPulse,
  MonitorDown,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/coach/api";
import { useCoach } from "@/lib/coach/store";
import { cn } from "@/lib/utils";
import { StatusPill } from "../common/StatusDot";
import { TutorialDialog } from "./TutorialDialog";
import { InstallerDialog } from "./InstallerDialog";
import { CopilotDrawer } from "../live/CopilotDrawer";

const NAV = [
  { to: "/", label: "Agent Live", short: "Live", icon: Activity },
  { to: "/dashboard", label: "Dashboard", short: "Dash", icon: LayoutDashboard },
  { to: "/qa", label: "QA Review", short: "QA", icon: ClipboardCheck },
  { to: "/admin", label: "Administration", short: "Admin", icon: Settings2, admin: true },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { live, ui, setUi, mode } = useCoach();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const isAdmin = me.data?.role === "admin" || me.data?.role === "superuser";
  const nav = NAV.filter((n) => !("admin" in n) || isAdmin);
  const call = live.activeCall;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
      {/* Side rail (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col px-3 py-4 lg:flex">
        <div className="flex items-center gap-2.5 px-2 py-3">
          <div className="grid size-9 place-items-center rounded-lg bg-linear-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">
            <HeartPulse className="size-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Call Coach</div>
            <div className="text-[11px] text-muted-foreground">HIPAA · QA workspace</div>
          </div>
        </div>
        <nav
          aria-label="Workspace"
          className="floating-navigation my-auto flex flex-col gap-1 rounded-lg border border-sidebar-border bg-sidebar/95 p-2"
        >
          {nav.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  active &&
                    "bg-sidebar-accent text-sidebar-foreground shadow-[var(--shadow-panel)]",
                )}
              >
                <span
                  className={cn(
                    "absolute left-0 h-5 w-0.5 rounded-full bg-primary transition-all duration-300",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <n.icon
                  className={cn(
                    "size-4 transition-colors",
                    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                {n.label}
                {n.to === "/" && call && (
                  <span className="ml-auto size-2 rounded-full bg-success text-success animate-pulse-ring" />
                )}
              </Link>
            );
          })}
          <div className="my-1 border-t border-sidebar-border" />
          <Button
            variant="ghost"
            onClick={() => setUi({ tutorial: true })}
            className="justify-start gap-3 px-3 text-sm text-muted-foreground"
          >
            <GraduationCap className="size-4" /> Tutorial
          </Button>
        </nav>
        <div className="space-y-2 p-1">
          <div className="rounded-lg border border-sidebar-border bg-surface-1 p-3 text-xs">
            <div className="text-muted-foreground">Signed in as</div>
            <div className="truncate font-medium">{me.data?.username ?? "—"}</div>
            {mode === "mock" && (
              <div className="mt-2 inline-block rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                SAMPLE DATA
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col pb-32 lg:pb-24">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-2 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-primary to-primary-glow text-primary-foreground">
                <HeartPulse className="size-4" />
              </div>
              <span className="text-sm font-semibold">Call Coach</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button
                data-tour="companion"
                variant="ghost"
                onClick={() => !live.companionConnected && setUi({ installer: true })}
                className="h-auto rounded-full p-0 transition-transform hover:scale-[1.02]"
                aria-label="Companion status"
              >
                <StatusPill
                  tone={live.companionConnected ? "success" : "danger"}
                  pulse={live.companionConnected}
                >
                  <MonitorDown className="size-3.5 text-muted-foreground" />
                  <span className="hidden sm:inline">Companion</span>{" "}
                  {live.companionConnected ? "connected" : "offline"}
                </StatusPill>
              </Button>
              <StatusPill
                tone={call ? (call.muted ? "warning" : "success") : "idle"}
                pulse={!!call}
                className="hidden sm:inline-flex"
              >
                {call ? (call.muted ? "Caller speaking" : "In call") : "Standby"}
              </StatusPill>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setUi({ tutorial: true })}
                className="size-8 rounded-full border border-border bg-surface-2 lg:hidden"
                aria-label="Tutorial"
              >
                <GraduationCap className="size-4" />
              </Button>
            </div>
          </div>
        </header>

        <div
          className={cn(
            "workspace-layout min-w-0 flex-1",
            ui.copilot && ui.copilotMode === "docked" && "workspace-docked",
          )}
        >
          <main
            key={pathname}
            className="animate-view-in mx-auto w-full min-w-0 max-w-[1600px] px-4 py-5 sm:px-6"
          >
            {children}
          </main>
          <CopilotDrawer />
        </div>
      </div>

      {/* Bottom nav (mobile / tablet) */}
      <nav
        aria-label="Mobile workspace"
        className="fixed inset-x-0 bottom-0 z-40 grid border-t border-border bg-sidebar/95 backdrop-blur-md lg:hidden"
        style={{
          gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))`,
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {nav.map((n) => {
          const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors",
                active && "text-primary",
              )}
            >
              <n.icon className="size-5" />
              {n.short}
            </Link>
          );
        })}
      </nav>

      <TutorialDialog isAdmin={isAdmin} />
      <InstallerDialog />
    </div>
  );
}
