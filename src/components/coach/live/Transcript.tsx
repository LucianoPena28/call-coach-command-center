import { useEffect, useRef } from "react";
import { fmtTime } from "@/lib/coach/format";
import type { TranscriptEntry } from "@/lib/coach/types";
import { cn } from "@/lib/utils";

export function TranscriptStream({
  entries,
  live = false,
  className,
}: {
  entries: TranscriptEntry[];
  live?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({
        top: live ? el.scrollHeight : 0,
        behavior: live && !reduceMotion ? "smooth" : "auto",
      });
    }
  }, [entries.length, live]);
  return (
    <div
      ref={ref}
      className={cn("flex flex-col gap-3 overflow-y-auto pr-1", className)}
      aria-live={live ? "polite" : undefined}
    >
      {entries.map((t, i) => {
        const agent = t.channel === 0;
        return (
          <div
            key={`${t.ts}-${i}`}
            className={cn(
              "animate-rise-in flex max-w-[88%] gap-2.5",
              agent ? "flex-row-reverse self-end" : "self-start",
            )}
          >
            <div
              className={cn(
                "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                agent ? "bg-agent/20 text-agent" : "bg-caller/20 text-caller",
              )}
            >
              {agent ? "AG" : "CL"}
            </div>
            <div
              className={cn(
                "min-w-0 rounded-2xl border px-3.5 py-2.5 text-sm leading-relaxed",
                agent
                  ? "rounded-tr-sm border-agent/25 bg-agent/10"
                  : "rounded-tl-sm border-caller/25 bg-caller/10",
              )}
            >
              <div
                className={cn(
                  "mb-0.5 flex gap-2 text-[11px] text-muted-foreground",
                  agent && "justify-end",
                )}
              >
                <span className="font-medium">{t.speaker}</span>
                <span className="tabular font-mono">{fmtTime(t.ts)}</span>
              </div>
              {t.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Waveform({ active }: { active: boolean }) {
  return (
    <span className="flex h-4 items-center gap-0.5" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={cn(
            "w-0.5 rounded-full bg-primary",
            active ? "animate-wave h-4" : "h-1 opacity-40",
          )}
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </span>
  );
}
