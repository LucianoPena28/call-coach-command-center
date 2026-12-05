import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  GraduationCap,
  LayoutDashboard,
  ClipboardCheck,
  Settings2,
  HeartPulse,
  MonitorDown,
  LogOut,
  LogIn,
  Loader2,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "../auth/SessionProvider";
import { toast } from "sonner";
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
  const { session, signOut } = useSession();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const me = session?.user;
  const isAdmin = me?.role === "admin" || me?.role === "superuser";
  const nav = NAV.filter((n) => !("admin" in n) || isAdmin);
  const call = live.activeCall;
  return (
    <div className="min-h-screen">
      <header className="workspace-header sticky top-0 z-30 bg-background/90 px-3 backdrop-blur-md sm:px-6">
        <div className="header-line mx-auto grid w-full max-w-[1600px] items-center gap-2 py-3">
          <Link
            to="/"
            aria-label="Call Coach home"
            data-hint="Return to your Agent Live home workspace."
            className="brand-link flex min-w-0 items-center gap-2.5"
          >
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">
              <HeartPulse className="size-4" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold">Call Coach</div>
              <div className="truncate text-[10px] text-muted-foreground">HIPAA · QA workspace</div>
            </div>
          </Link>
          <div className="header-account flex min-w-0 items-center justify-end gap-2">
            {me && (
              <span
                className="min-w-0 text-right leading-tight"
                data-hint={`Signed in as ${me.username}, ${me.role}`}
              >
                <span className="block max-w-24 truncate text-xs font-medium">{me.username}</span>
                <span className="block text-[10px] capitalize text-muted-foreground">
                  {me.role}
                </span>
              </span>
            )}
            {me ? (
              <Button
                variant="outline"
                size="sm"
                disabled={loggingOut}
                title="Sign out and return to the login screen."
                onClick={async () => {
                  setLoggingOut(true);
                  try {
                    await signOut();
                    await navigate({ to: "/login", replace: true });
                  } catch {
                    toast.error("Couldn't sign out. Please try again.");
                    setLoggingOut(false);
                  }
                }}
              >
                {loggingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
                <span className="hidden md:inline">Logout</span>
                <span className="sr-only md:hidden">Logout</span>
              </Button>
            ) : (
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">
                  <LogIn /> Login
                </Link>
              </Button>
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
                <span className="hidden 2xl:inline">Companion</span>
                <span className="hidden xl:inline">
                  {live.companionConnected ? "connected" : "offline"}
                </span>
              </StatusPill>
            </Button>
          </div>
          <div
            data-tour="navigation"
            className="floating-navigation mx-auto w-full max-w-[640px] rounded-lg border border-sidebar-border bg-sidebar/95 p-1.5"
          >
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
                      <Link
                        to={n.to}
                        title={`Open ${n.label}`}
                        aria-current={active ? "page" : undefined}
                      >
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
                  title="Start the guided workspace walkthrough."
                  onClick={() => setUi({ tutorial: true })}
                  className="h-9 shrink-0 gap-2 px-3 text-xs text-muted-foreground sm:text-sm"
                >
                  <GraduationCap className="size-4" /> Tutorial
                </Button>
              </nav>
            </ArrowRow>
          </div>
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
