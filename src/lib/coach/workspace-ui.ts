export type CopilotMode = "popup" | "docked";
export const toggleCopilotMode = (mode: CopilotMode): CopilotMode =>
  mode === "popup" ? "docked" : "popup";

const WALKTHROUGH = [
  {
    route: "/",
    target: "navigation",
    title: "Your workspace navigation",
    body: "Move between Agent Live, Dashboard, QA Review, and Administration from the floating tabs. Use the arrows when the row is wider than the screen.",
  },
  {
    route: "/",
    target: "companion",
    title: "Companion connection",
    body: "Check the desktop companion connection before a call. When offline, open setup from this status indicator.",
  },
  {
    route: "/",
    target: "pacing",
    title: "Live call pacing",
    body: "Track elapsed time against the 15:00 target. The pacing warning begins at 12:00; delivery metrics update as the call progresses.",
  },
  {
    route: "/",
    target: "live-workspace",
    title: "Transcript & coaching",
    body: "Follow both speakers, active coaching prompts, and the engagement checklist. Copilot is available from the floating button.",
  },
  {
    route: "/dashboard",
    target: "dashboard-controls",
    title: "Operations dashboard",
    body: "Choose a reporting period and customize the widget layout. Saved layouts use the existing dashboard adapter.",
  },
  {
    route: "/qa",
    target: "qa-search",
    title: "Post-call QA review",
    body: "Search an Interaction ID and select a call to see its scorecard, backend-redacted transcript, and recording when available.",
  },
  {
    route: "/admin",
    target: "admin-tabs",
    title: "Administration",
    body: "Review users, MFA, AI providers, automations, triggers, knowledge, and network status. Access follows the account role.",
  },
] as const;

export function walkthroughSteps(isAdmin: boolean) {
  return WALKTHROUGH.filter((step) => isAdmin || step.route !== "/admin");
}

export function advanceWalkthrough(index: number, direction: -1 | 1, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), index + direction));
}

export interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
export function walkthroughPlacement(
  target: TargetRect | null,
  viewport: { width: number; height: number },
  panelHeight: number,
) {
  const width = Math.min(352, viewport.width - 24);
  const bottom = viewport.height - (viewport.width < 1024 ? 84 : 16);
  const below = target ? target.top + target.height + 16 : 16;
  const above = target ? target.top - panelHeight - 16 : 16;
  return {
    width,
    left: Math.max(
      12,
      Math.min(target?.left ?? (viewport.width - width) / 2, viewport.width - width - 12),
    ),
    top: Math.max(
      12,
      below + panelHeight <= bottom ? below : above >= 12 ? above : bottom - panelHeight,
    ),
  };
}
