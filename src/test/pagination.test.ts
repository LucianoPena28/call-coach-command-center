import { describe, expect, it } from "vitest";
import { panelPageMetrics, panelPageOffset } from "@/lib/coach/pagination";
describe("arrow-operated panel pages", () => {
  it("provides one page for content that fits", () => {
    expect(panelPageMetrics(200, 400, 0).pages).toBe(1);
  });
  it("covers long content with overlapping viewport pages", () => {
    const metrics = panelPageMetrics(1000, 400, 0);
    expect(metrics.pages).toBe(3);
    expect(panelPageOffset(1, metrics)).toBe(368);
    expect(panelPageOffset(2, metrics)).toBe(600);
  });
  it("clamps previous and next at content boundaries", () => {
    const metrics = panelPageMetrics(1000, 400, 600);
    expect(metrics.page).toBe(2);
    expect(panelPageOffset(-1, metrics)).toBe(0);
    expect(panelPageOffset(99, metrics)).toBe(600);
  });
  it("recomputes pages when the device viewport becomes shorter", () => {
    expect(panelPageMetrics(1000, 240, 0).pages).toBe(5);
    expect(panelPageMetrics(1000, 600, 0).pages).toBe(2);
  });
});
