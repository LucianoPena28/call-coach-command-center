import { Sparkles, Lightbulb } from "lucide-react";
import type { Coaching } from "@/lib/coach/types";

export function CoachingCard({
  coaching,
  nudges,
}: {
  coaching: Coaching | undefined;
  nudges: string[];
}) {
  return (
    <section className="animate-rise-in relative overflow-hidden rounded-xl border border-primary/30 bg-linear-to-br from-primary/15 via-surface-1 to-surface-1 p-5 shadow-[var(--shadow-glow)]">
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-primary/10 blur-2xl" />
      <div className="eyebrow flex items-center gap-1.5 text-primary">
        <Sparkles className="size-3.5" /> Live coaching
      </div>
      <div key={coaching?.focus_topic ?? "idle"} className="animate-view-in">
        <h3 className="mt-2 text-lg font-semibold tracking-tight">
          {coaching?.focus_topic ?? "Waiting for the call to start"}
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/85">
          {coaching?.suggestion ??
            "Open-ended prompts tailored to the conversation will appear here."}
        </p>
      </div>
      {nudges.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-t border-border/60 pt-3">
          {nudges.map((n, i) => (
            <li
              key={`${n}-${i}`}
              className="animate-rise-in flex items-start gap-2 text-xs text-muted-foreground"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-warning" /> {n}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
