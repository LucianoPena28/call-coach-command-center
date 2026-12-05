import { cn } from "@/lib/utils";

/** Smooth area/line trend with animated draw. values: 0..max */
export function TrendChart({
  values,
  labels,
  max = 100,
  height = 160,
}: {
  values: number[];
  labels?: string[];
  max?: number;
  height?: number;
}) {
  const w = 600,
    h = height,
    pad = 12;
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - (Math.min(v, max) / max) * (h - pad * 2);
    return [x, y] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const first = pts[0],
    last = pts[pts.length - 1];
  const area = first && last ? `${d} L${last[0]},${h} L${first[0]},${h} Z` : "";
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Trend chart"
    >
      <defs>
        <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={0}
          x2={w}
          y1={h * g}
          y2={h * g}
          stroke="var(--border)"
          strokeDasharray="3 5"
        />
      ))}
      <path d={area} fill="url(#trendFill)" className="animate-view-in" />
      <path
        d={d}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw"
        style={{ ["--len" as string]: 1400 }}
      />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={4}
            fill="var(--background)"
            stroke="var(--primary)"
            strokeWidth={2}
          />
          <title>{`${labels?.[i] ?? ""} ${values[i] ?? ""}`}</title>
        </g>
      ))}
    </svg>
  );
}

export function BarRow({
  label,
  value,
  pct,
  tone = "primary",
  delay = 0,
  marker,
}: {
  label: string;
  value: string;
  pct: number;
  tone?: "primary" | "success" | "warning" | "caller";
  delay?: number;
  marker?: number;
}) {
  const fill = {
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    caller: "bg-caller",
  }[tone];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
      <span className="truncate text-xs text-muted-foreground">{label}</span>
      <span className="tabular font-mono text-xs">{value}</span>
      <div className="relative col-span-2 h-2 overflow-hidden rounded-full bg-surface-3">
        <div
          className={cn("animate-grow-x h-full rounded-full", fill)}
          style={{ width: `${Math.min(100, pct)}%`, animationDelay: `${delay}ms` }}
        />
        {marker !== undefined && (
          <span
            className="absolute top-0 h-full w-px bg-foreground/60"
            style={{ left: `${marker}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function RingGauge({
  value,
  max = 100,
  size = 120,
  label,
  sub,
}: {
  value: number | null;
  max?: number;
  size?: number;
  label: string;
  sub?: string;
}) {
  const r = 42,
    c = 2 * Math.PI * r;
  const pct = value === null ? 0 : Math.min(1, value / max);
  const tone =
    value === null
      ? "var(--muted-foreground)"
      : pct >= 0.85
        ? "var(--success)"
        : pct >= 0.7
          ? "var(--warning)"
          : "var(--destructive)";
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx={50} cy={50} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={8} />
        <circle
          cx={50}
          cy={50}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 900ms var(--ease-out)" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="tabular font-mono text-2xl font-semibold">{value ?? "—"}</div>
        <div className="eyebrow">{label}</div>
        {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
      </div>
    </div>
  );
}

/** Horizontal split bar: agent vs caller talk share. */
export function TalkListenBar({ ratio }: { ratio: number }) {
  const a = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-3">
        <div
          className="h-full bg-agent transition-[width] duration-500"
          style={{ width: `${a}%` }}
        />
        <div
          className="h-full bg-caller transition-[width] duration-500"
          style={{ width: `${100 - a}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
        <span>
          <span className="text-agent">●</span> Agent {a}%
        </span>
        <span>
          Caller {100 - a}% <span className="text-caller">●</span>
        </span>
      </div>
    </div>
  );
}

export function ColumnChart({
  values,
  labels,
  max,
  target,
}: {
  values: number[];
  labels: string[];
  max: number;
  target?: number;
}) {
  return (
    <div className="relative">
      {target !== undefined && (
        <div
          className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-warning/70"
          style={{ bottom: `${(target / max) * 100}%`, marginBottom: 20 }}
        >
          <span className="absolute -top-4 right-0 text-[10px] text-warning">15:00</span>
        </div>
      )}
      <div className="flex h-40 items-end gap-2">
        {values.map((v, i) => (
          <div
            key={i}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
          >
            <div
              className={cn(
                "animate-grow-y w-full max-w-9 rounded-t-md",
                target !== undefined && v >= target
                  ? "bg-linear-to-t from-primary to-primary-glow"
                  : "bg-surface-3",
              )}
              style={{
                height: `calc(${Math.min(100, (v / max) * 100)}% - 20px)`,
                animationDelay: `${i * 50}ms`,
              }}
              title={`${labels[i] ?? ""}`}
            />
            <span className="h-4 truncate text-[10px] text-muted-foreground">{labels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
