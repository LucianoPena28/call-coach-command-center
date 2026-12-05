/**
 * Integration switches. Set in your app's .env:
 *   VITE_COACH_DATA_MODE=live      -> real REST + /ws/ui (same origin by default)
 *   VITE_COACH_API_BASE=https://host  (optional, defaults to same origin)
 * Anything else runs on built-in sample data so the UI can be previewed standalone.
 */
export const DATA_MODE: "live" | "mock" =
  import.meta.env["VITE_COACH_DATA_MODE"] === "live" ? "live" : "mock";

export const API_BASE: string =
  (import.meta.env["VITE_COACH_API_BASE"] as string | undefined) ?? "";

export const PACING_TARGET_SEC = 900;
export const PACING_WARN_SEC = 720;

export function wsUrl(path: string): string {
  if (API_BASE) return API_BASE.replace(/^http/, "ws") + path;
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.host}${path}`;
}
