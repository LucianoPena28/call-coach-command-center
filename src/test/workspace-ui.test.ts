import { describe, expect, it } from "vitest";
import {
  advanceWalkthrough,
  toggleCopilotMode,
  walkthroughPlacement,
  walkthroughSteps,
} from "@/lib/coach/workspace-ui";

describe("workspace interaction rules", () => {
  it("toggles popup and side-docked Copilot modes", () => {
    expect(toggleCopilotMode("popup")).toBe("docked");
    expect(toggleCopilotMode("docked")).toBe("popup");
  });
  it("walks through Live, Dashboard, QA, then Admin for administrators", () => {
    expect([...new Set(walkthroughSteps(true).map((s) => s.route))]).toEqual([
      "/",
      "/dashboard",
      "/qa",
      "/admin",
    ]);
  });
  it("skips Administration for non-admin roles", () => {
    expect(walkthroughSteps(false).map((s) => s.route)).toEqual([
      "/",
      "/",
      "/",
      "/",
      "/dashboard",
      "/qa",
    ]);
  });
  it("bounds Back and Next at the first and last steps", () => {
    expect(advanceWalkthrough(0, -1, 6)).toBe(0);
    expect(advanceWalkthrough(5, 1, 6)).toBe(5);
    expect(advanceWalkthrough(2, 1, 6)).toBe(3);
    expect(advanceWalkthrough(2, -1, 6)).toBe(1);
  });
  it("keeps mobile walkthrough controls above the bottom navigation", () => {
    const p = walkthroughPlacement(
      { left: 300, top: 600, width: 80, height: 70 },
      { width: 393, height: 764 },
      240,
    );
    expect(p.left + p.width).toBeLessThanOrEqual(381);
    expect(p.top + 240).toBeLessThanOrEqual(680);
    expect(p.top).toBeGreaterThanOrEqual(12);
  });
  it("places a popover below a target when space is available", () => {
    expect(
      walkthroughPlacement(
        { left: 240, top: 80, width: 200, height: 50 },
        { width: 1280, height: 832 },
        240,
      ),
    ).toEqual({ left: 240, top: 146, width: 352 });
  });
});
