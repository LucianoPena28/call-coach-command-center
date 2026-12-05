import { Mic, MicOff, Hash, Gauge, MessageCircleWarning, Timer } from "lucide-react";
import { PACING_TARGET_SEC, PACING_WARN_SEC } from "@/lib/coach/config";
import { fmtTime, pacingLabel, pacingPct, pacingPhase } from "@/lib/coach/format";
import type { ActiveCall, LiveStats } from "@/lib/coach/types";
import { cn } from "@/lib/utils";
import { StatusPill } from "../common/StatusDot";
import { TalkListenBar } from "../charts/charts";

const phaseTone = {
  ready: "idle",
  engage: "primary",
  approaching: "warning",
  reached: "success",
} as const;

export function CallHeader({
  call,
  elapsed,
  stats,
}: {
  call: ActiveCall | null;
  elapsed: number;
  stats: LiveStats;
}) {
  const phase = pacingPhase(!!call, elapsed);
  const pct = pacingPct(elapsed);
  return (
    <section
      className={cn(
        "panel animate-rise-in relative overflow-hidden p-5",
        call && "shadow-[var(--shadow-glow)]",
      )}
    >
      <div className="grid gap-6 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:items-center">
        <div>
          <div className="eyebrow flex items-center gap-1.5">
            <Timer className="size-3.5" /> Call timer · 15:00 target
          </div>
          <div
            className={cn(
              "tabular mt-1 font-mono text-6xl font-semibold tracking-tight sm:text-7xl",
              phase === "reached"
                ? "text-success"
                : phase === "approaching"
                  ? "text-warning"
                  : call
                    ? "text-foreground"
                    : "text-muted-foreground",
            )}
          >
            {fmtTime(elapsed)}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>00:00</span>
            <span className="text-warning">12:00</span>
            <span>15:00</span>
          </div>
          <div className="relative h-3 overflow-hidden rounded-full bg-surface-3">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-500 ease-out",
                phase === "reached"
                  ? "bg-success"
                  : phase === "approaching"
                    ? "bg-linear-to-r from-primary to-warning"
                    : "bg-linear-to-r from-primary to-primary-glow",
              )}
              style={{ width: `${pct}%` }}
            />
            <span
              className="absolute top-0 h-full w-px bg-warning/80"
              style={{ left: `${(PACING_WARN_SEC / PACING_TARGET_SEC) * 100}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusPill tone={phaseTone[phase]} pulse={phase === "approaching"}>
              {pacingLabel[phase]}
            </StatusPill>
            <StatusPill tone={call ? (call.muted ? "warning" : "success") : "idle"} pulse={!!call}>
              {call ? (
                call.muted ? (
                  <>
                    <MicOff className="size-3" /> Muted · caller talking
                  </>
                ) : (
                  <>
                    <Mic className="size-3" /> Live
                  </>
                )
              ) : (
                "Standby"
              )}
            </StatusPill>
            {call && (
              <StatusPill tone="idle">
                <Hash className="size-3" />{" "}
                <span className="font-mono">{call.interaction_id.slice(0, 8)}</span>
              </StatusPill>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:w-[420px] xl:grid-cols-2">
          <Metric
            icon={<Gauge className="size-3.5" />}
            label="Words / min"
            value={stats.avg_wpm}
            warn={stats.avg_wpm > 165}
          />
          <Metric
            icon={<MessageCircleWarning className="size-3.5" />}
            label="Fillers"
            value={stats.filler_count}
            warn={stats.filler_count > 6}
          />
          <Metric
            icon={<MicOff className="size-3.5" />}
            label="Mute time"
            value={`${stats.mute_sec}s`}
          />
          <div className="rounded-lg border border-border bg-surface-1 p-2.5">
            <div className="eyebrow mb-2">Talk / listen</div>
            <TalkListenBar ratio={stats.talk_to_listen} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({
  icon,
  label,
  value,
  warn,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-1 p-2.5">
      <div className="eyebrow flex items-center gap-1.5">
        {icon}
        {label}
      </div>
      <div
        key={String(value)}
        className={cn(
          "tabular animate-view-in mt-1 font-mono text-xl font-semibold",
          warn && "text-warning",
        )}
      >
        {value}
      </div>
    </div>
  );
}
