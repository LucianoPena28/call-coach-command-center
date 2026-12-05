import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  PhoneCall,
  RefreshCw,
  SlidersHorizontal,
  TrendingUp,
  ListChecks,
  AudioWaveform,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowRow, PageViewport } from "@/components/coach/common/ArrowNavigation";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Panel } from "@/components/coach/common/Panel";
import { EmptyState, SkeletonBlock } from "@/components/coach/common/EmptyState";
import { Md } from "@/components/coach/common/Md";
import {
  BarRow,
  ColumnChart,
  RingGauge,
  TalkListenBar,
  TrendChart,
} from "@/components/coach/charts/charts";
import { api, qk, setMockEmptyDashboard } from "@/lib/coach/api";
import { PACING_TARGET_SEC } from "@/lib/coach/config";
import { fmtTime } from "@/lib/coach/format";
import { useCoach } from "@/lib/coach/store";
import type { DashboardLayout, DashboardMetrics, DashRange, WidgetId } from "@/lib/coach/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · HIPAA Call Coach" },
      {
        name: "description",
        content: "Call volume, pacing, QA trends and vocal delivery at a glance.",
      },
      { property: "og:title", content: "Dashboard · HIPAA Call Coach" },
      {
        property: "og:description",
        content: "Call volume, pacing, QA trends and vocal delivery at a glance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const RANGES: Array<[DashRange, string]> = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["all", "All calls"],
];
const WIDGETS: Record<WidgetId, { label: string; icon: typeof BarChart3; span: string }> = {
  summary_kpis: { label: "Summary KPIs", icon: PhoneCall, span: "md:col-span-12" },
  pacing_chart: { label: "15:00 pacing", icon: Clock, span: "md:col-span-7" },
  qa_trend: { label: "QA score trend", icon: TrendingUp, span: "md:col-span-5" },
  checklist_breakdown: { label: "Checklist completion", icon: ListChecks, span: "md:col-span-6" },
  vocal_delivery: { label: "Vocal delivery", icon: AudioWaveform, span: "md:col-span-6" },
  agentic_advisor: { label: "Operations advisor", icon: Sparkles, span: "md:col-span-12" },
};
const ALL_IDS = Object.keys(WIDGETS) as WidgetId[];

function Dashboard() {
  const qc = useQueryClient();
  const { mode } = useCoach();
  const layoutQ = useQuery({ queryKey: qk.layout, queryFn: api.dashboardLayout });
  const [layout, setLayout] = useState<DashboardLayout | null>(null);
  const [demoEmpty, setDemoEmpty] = useState(false);
  useEffect(() => {
    if (layoutQ.data && !layout) setLayout(layoutQ.data);
  }, [layoutQ.data, layout]);
  const range = layout?.range ?? "all";
  const metricsQ = useQuery({
    queryKey: [...qk.metrics(range), demoEmpty],
    queryFn: () => api.dashboardMetrics(range),
    enabled: !!layout,
  });
  const agenticQ = useQuery({ queryKey: qk.agentic, queryFn: api.agenticReview });
  const save = useMutation({
    mutationFn: api.saveDashboardLayout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.layout });
      toast.success("Layout saved");
    },
    onError: () => toast.error("Couldn't save layout"),
  });

  const setRange = (r: DashRange) => layout && setLayout({ ...layout, range: r });
  const toggle = (id: WidgetId, on: boolean) =>
    layout &&
    setLayout({
      ...layout,
      widgets: on ? [...layout.widgets, id] : layout.widgets.filter((w) => w !== id),
    });
  const move = (id: WidgetId, dir: -1 | 1) => {
    if (!layout) return;
    const w = [...layout.widgets];
    const i = w.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= w.length) return;
    [w[i], w[j]] = [w[j]!, w[i]!];
    setLayout({ ...layout, widgets: w });
  };

  const m = metricsQ.data;
  const loading = !layout || metricsQ.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Operations dashboard</h1>
          <p className="text-sm text-muted-foreground">Coaching outcomes across your team.</p>
        </div>
        <div data-tour="dashboard-controls" className="flex flex-wrap items-center gap-2">
          <ArrowRow label="reporting periods" className="max-w-full">
            <div
              role="tablist"
              className="relative flex rounded-lg border border-border bg-surface-1 p-0.5"
            >
              {RANGES.map(([k, l]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={range === k}
                  onClick={() => setRange(k)}
                  className={cn(
                    "relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    range === k
                      ? "bg-surface-3 text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </ArrowRow>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal /> Customize
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 border-border bg-popover p-0">
              <div className="border-b border-border p-3">
                <div className="text-sm font-semibold">Widgets</div>
                <div className="text-xs text-muted-foreground">Toggle and reorder, then save.</div>
              </div>
              <PageViewport label="Dashboard widgets" className="max-h-[min(320px,40dvh)] p-2">
                <ul className="space-y-0.5">
                  {[
                    ...(layout?.widgets ?? []),
                    ...ALL_IDS.filter((x) => !layout?.widgets.includes(x)),
                  ].map((id) => {
                    const on = !!layout?.widgets.includes(id);
                    const W = WIDGETS[id];
                    return (
                      <li
                        key={id}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-surface-2"
                      >
                        <W.icon className="size-4 text-muted-foreground" />
                        <span className={cn("flex-1 text-sm", !on && "text-muted-foreground")}>
                          {W.label}
                        </span>
                        {on && (
                          <>
                            <button
                              aria-label={`Move ${W.label} up`}
                              onClick={() => move(id, -1)}
                              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                            >
                              <ChevronUp className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${W.label} down`}
                              onClick={() => move(id, 1)}
                              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                            >
                              <ChevronDown className="size-4" />
                            </button>
                          </>
                        )}
                        <Switch
                          checked={on}
                          onCheckedChange={(v) => toggle(id, v)}
                          aria-label={W.label}
                        />
                      </li>
                    );
                  })}
                </ul>
              </PageViewport>
              {mode === "mock" && (
                <label className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                  Preview empty state{" "}
                  <Switch
                    checked={demoEmpty}
                    onCheckedChange={(v) => {
                      setMockEmptyDashboard(v);
                      setDemoEmpty(v);
                    }}
                  />
                </label>
              )}
              <div className="border-t border-border p-3">
                <Button
                  size="sm"
                  className="w-full"
                  disabled={!layout || save.isPending}
                  onClick={() => layout && save.mutate(layout)}
                >
                  Save layout
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Refresh"
            onClick={() => {
              qc.invalidateQueries({ queryKey: ["dashboard", "metrics"] });
              qc.invalidateQueries({ queryKey: qk.agentic });
            }}
          >
            <RefreshCw className={cn(metricsQ.isFetching && "animate-spin")} />
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-12">
          <SkeletonBlock className="h-28 md:col-span-12" />
          <SkeletonBlock className="h-64 md:col-span-7" />
          <SkeletonBlock className="h-64 md:col-span-5" />
        </div>
      ) : layout.widgets.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="size-5" />}
          title="No widgets selected"
          hint="Use Customize to add widgets to your dashboard."
          className="min-h-64"
        />
      ) : (
        <div key={range} className="grid gap-4 md:grid-cols-12">
          {layout.widgets.map((id, i) => (
            <div key={id} className={cn("min-w-0", WIDGETS[id].span)}>
              <Widget id={id} m={m!} advisor={agenticQ.data?.recommendation} delay={i * 50} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Widget({
  id,
  m,
  advisor,
  delay,
}: {
  id: WidgetId;
  m: DashboardMetrics;
  advisor: string | undefined;
  delay: number;
}) {
  const W = WIDGETS[id];
  const empty = m.total_calls === 0;
  const noCalls = (
    <EmptyState
      icon={<PhoneCall className="size-5" />}
      title="No calls yet"
      hint="Data appears after your first live or test call."
    />
  );

  if (id === "summary_kpis") {
    const kpis = [
      {
        label: "Calls",
        value: String(m.total_calls),
        sub: empty ? "Awaiting first call" : `${m.target_reached_count} reached 15:00`,
        icon: PhoneCall,
      },
      {
        label: "Avg duration",
        value: fmtTime(m.avg_duration_sec),
        sub: "Target 15:00",
        icon: Clock,
      },
      {
        label: "Avg QA score",
        value: m.avg_qa_score === null ? "—" : String(m.avg_qa_score),
        sub: "out of 100",
        icon: BarChart3,
      },
      {
        label: "Target hit rate",
        value: empty ? "—" : `${Math.round((m.target_reached_count / m.total_calls) * 100)}%`,
        sub: "calls ≥ 15:00",
        icon: Target,
      },
    ];
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, i) => (
          <div
            key={k.label}
            className="panel animate-rise-in p-4"
            style={{ animationDelay: `${delay + i * 40}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow">{k.label}</span>
              <k.icon className="size-4 text-primary/70" />
            </div>
            <div className="tabular mt-2 font-mono text-3xl font-semibold">{k.value}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{k.sub}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Panel title={W.label} icon={<W.icon className="size-4" />} delay={delay} className="h-full">
      {id === "pacing_chart" &&
        (empty ? (
          noCalls
        ) : (
          <ColumnChart
            values={m.series.map((s) => s.duration_sec)}
            labels={m.series.map((s) => s.id.slice(-4))}
            max={Math.max(PACING_TARGET_SEC * 1.2, ...m.series.map((s) => s.duration_sec))}
            target={PACING_TARGET_SEC}
          />
        ))}
      {id === "qa_trend" &&
        (empty ? (
          noCalls
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <RingGauge value={m.avg_qa_score} label="avg QA" />
            <div className="min-w-0 flex-1">
              <TrendChart
                values={m.series.map((s) => s.qa_score)}
                labels={m.series.map((s) => s.id)}
              />
            </div>
          </div>
        ))}
      {id === "checklist_breakdown" &&
        (m.checklist_completion.length === 0 ? (
          <EmptyState
            icon={<ListChecks className="size-5" />}
            title="No checklist completions yet"
          />
        ) : (
          <div className="space-y-3.5">
            {m.checklist_completion.map((c, i) => (
              <BarRow
                key={c.label}
                label={c.label}
                value={`${c.pct}%`}
                pct={c.pct}
                tone={c.pct >= 85 ? "success" : c.pct >= 70 ? "primary" : "warning"}
                delay={i * 60}
              />
            ))}
          </div>
        ))}
      {id === "vocal_delivery" &&
        (empty ? (
          noCalls
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-surface-1 p-3">
                <div className="eyebrow">Avg WPM</div>
                <div className="tabular mt-1 font-mono text-2xl font-semibold">{m.avg_wpm}</div>
                <div className="text-[11px] text-muted-foreground">Ideal 130–160</div>
              </div>
              <div className="rounded-lg border border-border bg-surface-1 p-3">
                <div className="eyebrow">Fillers / call</div>
                <div className="tabular mt-1 font-mono text-2xl font-semibold">{m.avg_fillers}</div>
                <div className="text-[11px] text-muted-foreground">Lower is better</div>
              </div>
            </div>
            <BarRow
              label="Speaking pace (vs. 200 WPM)"
              value={`${m.avg_wpm}`}
              pct={(m.avg_wpm / 200) * 100}
              marker={80}
            />
            <div>
              <div className="eyebrow mb-2">Talk-to-listen</div>
              <TalkListenBar ratio={m.avg_talk_listen} />
            </div>
          </div>
        ))}
      {id === "agentic_advisor" &&
        (advisor ? (
          <Md text={advisor} />
        ) : (
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title="No recommendations yet"
            hint="The advisor reviews trends once calls are recorded."
          />
        ))}
    </Panel>
  );
}
