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
import { ArrowRow } from "../common/ArrowNavigation";
import { TutorialDialog } from "./TutorialDialog";
import { InstallerDialog } from "./InstallerDialog";
import { CopilotDrawer } from "../live/CopilotDrawer";

const NAV = [
  { to: "/", label: "Agent Live", icon: Activity },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/qa", label: "QA Review", icon: ClipboardCheck },
  { to: "/admin", label: "Administration", icon: Settings2, admin: true },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { live, ui, setUi, mode } = useCoach();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const isAdmin = me.data?.role === "admin" || me.data?.role === "superuser";
  const nav = NAV.filter((n) => !("admin" in n) || isAdmin);
  const call = live.activeCall;
  return (
    <div className="min-h-screen">
      <header className="workspace-header sticky top-0 z-30 bg-background/90 px-3 pb-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3 sm:flex sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">
              <HeartPulse className="size-4" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold">Call Coach</div>
              <div className="truncate text-[10px] text-muted-foreground">HIPAA · QA workspace</div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs text-muted-foreground md:block">
              {me.data?.username ?? "—"}
            </span>
            {mode === "mock" && (
              <span className="hidden rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold text-warning sm:inline">
                SAMPLE DATA
              </span>
            )}
            <Button
              data-tour="companion"
              variant="ghost"
              onClick={() => !live.companionConnected && setUi({ installer: true })}
              className="h-auto rounded-full p-0"
              aria-label="Companion status"
            >
              <StatusPill
                tone={live.companionConnected ? "success" : "danger"}
                pulse={live.companionConnected}
              >
                <MonitorDown className="size-3.5 text-muted-foreground" />
                <span className="hidden sm:inline">Companion</span>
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
          </div>
        </div>
        <div className="floating-navigation mx-auto w-fit max-w-full rounded-lg border border-sidebar-border bg-sidebar/95 p-1.5">
          <ArrowRow label="workspace tabs">
            <nav aria-label="Workspace" className="flex w-max items-center gap-1">
              {nav.map((n) => {
                const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
                return (
                  <Button
                    key={n.to}
                    variant="ghost"
                    asChild
                    className={cn(
                      "relative h-9 shrink-0 gap-2 rounded-md px-3 text-xs text-muted-foreground transition-colors sm:text-sm",
                      active && "bg-sidebar-accent text-foreground shadow-[var(--shadow-panel)]",
                    )}
                  >
                    <Link to={n.to} aria-current={active ? "page" : undefined}>
                      <n.icon className={cn("size-4", active && "text-primary")} />
                      {n.label}
                      {n.to === "/" && call && (
                        <span className="size-1.5 rounded-full bg-success animate-pulse-ring" />
                      )}
                      <span
                        className={cn(
                          "absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary transition-opacity",
                          active ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </Link>
                  </Button>
                );
              })}
              <span className="mx-1 h-5 w-px bg-sidebar-border" />
              <Button
                variant="ghost"
                onClick={() => setUi({ tutorial: true })}
                className="h-9 shrink-0 gap-2 px-3 text-xs text-muted-foreground sm:text-sm"
              >
                <GraduationCap className="size-4" /> Tutorial
              </Button>
            </nav>
          </ArrowRow>
        </div>
      </header>
      <div
        className={cn(
          "workspace-layout min-w-0 pb-24",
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
      <TutorialDialog isAdmin={isAdmin} />
      <InstallerDialog />
    </div>
  );
}
