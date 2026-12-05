import { PACING_TARGET_SEC, PACING_WARN_SEC } from "./config";

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export type PacingPhase = "ready" | "engage" | "approaching" | "reached";

export function pacingPhase(inCall: boolean, elapsed: number): PacingPhase {
  if (!inCall) return "ready";
  if (elapsed >= PACING_TARGET_SEC) return "reached";
  if (elapsed >= PACING_WARN_SEC) return "approaching";
  return "engage";
}

export const pacingLabel: Record<PacingPhase, string> = {
  ready: "Ready",
  engage: "Engage & explore",
  approaching: "Approaching 15:00",
  reached: "15:00 target reached",
};

export function pacingPct(elapsed: number): number {
  return Math.min(100, Math.max(0, (elapsed / PACING_TARGET_SEC) * 100));
}

export function fmtBytes(n?: number): string {
  if (!n) return "—";
  return n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`;
}
