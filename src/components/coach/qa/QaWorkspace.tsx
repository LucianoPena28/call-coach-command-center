import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import {
  AudioLines,
  FileSearch,
  Headphones,
  PhoneCall,
  Search,
  ShieldCheck,
  Timer,
  AudioWaveform,
} from "lucide-react";
import { PageViewport } from "@/components/coach/common/ArrowNavigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, SkeletonBlock } from "@/components/coach/common/EmptyState";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { Panel } from "@/components/coach/common/Panel";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { RingGauge } from "@/components/coach/charts/charts";
import { TranscriptStream } from "@/components/coach/live/Transcript";
import { api, qk } from "@/lib/coach/api";
import { fmtTime } from "@/lib/coach/format";
import { useCoach } from "@/lib/coach/store";
import { cn } from "@/lib/utils";

export function QaWorkspace() {
  const { mode } = useCoach();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState(false);
  const callsQ = useQuery({ queryKey: qk.calls(search), queryFn: () => api.calls(search) });
  const detailQ = useQuery({
    queryKey: qk.call(selectedId ?? ""),
    queryFn: () => api.call(selectedId!),
    enabled: selectedId !== null,
  });

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setSelectedId(null);
  };

  const selectCall = (id: string) => {
    setSelectedId(id);
    setAudioError(false);
  };

  const detail = detailQ.data;
  const audioUrl = selectedId ? api.callAudioUrl(selectedId) : "";

  return (
    <div className="qa-workspace-grid grid items-start gap-4 lg:grid-cols-[minmax(280px,350px)_minmax(0,1fr)]">
      <Panel
        title="Interaction log"
        icon={<FileSearch className="size-4" />}
        actions={
          callsQ.data ? (
            <StatusPill tone="idle">
              {callsQ.data.length} {callsQ.data.length === 1 ? "call" : "calls"}
            </StatusPill>
          ) : undefined
        }
        bodyClassName="p-0"
        className="min-w-0 overflow-hidden"
      >
        <form
          data-tour="qa-search"
          onSubmit={submitSearch}
          className="flex gap-2 border-b border-border/70 p-3"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search Interaction ID…"
              aria-label="Search Interaction ID"
              className="bg-surface-1 pl-9"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="h-9">
            Search
          </Button>
        </form>
        <div className="p-3">
          {callsQ.isPending ? (
            <ListSkeleton rows={6} />
          ) : callsQ.isError ? (
            <RequestError label="the interaction log" onRetry={() => void callsQ.refetch()} />
          ) : callsQ.data.length === 0 ? (
            <EmptyState
              icon={<PhoneCall className="size-5" />}
              title={search ? "No matching interactions" : "No calls recorded"}
              hint={
                search
                  ? "Try a different Interaction ID or clear the search."
                  : "Completed calls will appear here for QA review."
              }
              action={
                search ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchInput("");
                      setSearch("");
                    }}
                  >
                    Clear search
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <PageViewport
              label="Interaction log"
              revision={search}
              className="h-[min(480px,32dvh)]"
            >
              <ul className="flex flex-col gap-2 pr-1">
                {callsQ.data.map((call, index) => {
                  const selected = call.interaction_id === selectedId;
                  return (
                    <li
                      key={call.interaction_id}
                      className="animate-rise-in"
                      style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
                    >
                      <Button
                        variant="ghost"
                        onClick={() => selectCall(call.interaction_id)}
                        aria-pressed={selected}
                        className={cn(
                          "group block h-auto w-full whitespace-normal rounded-lg border p-3 text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/40",
                          selected
                            ? "border-primary/50 bg-primary/10 shadow-[var(--shadow-glow)]"
                            : "border-border/70 bg-surface-1",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "grid size-8 shrink-0 place-items-center rounded-md",
                              selected
                                ? "bg-primary/20 text-primary"
                                : "bg-surface-2 text-muted-foreground group-hover:text-primary",
                            )}
                          >
                            <AudioLines className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className="block truncate font-mono text-xs font-medium"
                              title={call.interaction_id}
                            >
                              {call.interaction_id}
                            </span>
                            <span className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
                              <span className="tabular">{fmtTime(call.duration_sec)}</span>
                              <span>{call.filler_count} fillers</span>
                            </span>
                          </span>
                          <span
                            className={cn(
                              "tabular font-mono text-lg font-semibold",
                              call.qa_score >= 85
                                ? "text-success"
                                : call.qa_score >= 70
                                  ? "text-warning"
                                  : "text-destructive",
                            )}
                          >
                            {call.qa_score}
                          </span>
                        </div>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </PageViewport>
          )}
        </div>
      </Panel>

      <Panel
        title="Post-call QA review"
        icon={<ShieldCheck className="size-4" />}
        actions={
          detail ? <StatusPill tone="success">PII redacted by server</StatusPill> : undefined
        }
        bodyClassName="p-0"
        className="min-w-0 overflow-hidden"
        delay={70}
      >
        {!selectedId ? (
          <div className="p-4">
            <EmptyState
              icon={<FileSearch className="size-5" />}
              title="Select an interaction"
              hint="Inspect its QA scorecard, server-redacted transcript, and dual-channel recording."
              className="min-h-[420px]"
            />
          </div>
        ) : detailQ.isPending ? (
          <div className="space-y-4 p-4">
            <SkeletonBlock className="h-36" />
            <SkeletonBlock className="h-12" />
            <SkeletonBlock className="h-72" />
          </div>
        ) : detailQ.isError ? (
          <div className="p-4">
            <RequestError label="this interaction" onRetry={() => void detailQ.refetch()} />
          </div>
        ) : detail ? (
          <div key={detail.interaction_id} className="animate-view-in">
            <div className="grid gap-4 border-b border-border/70 p-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center">
              <div className="mx-auto">
                <RingGauge value={detail.qa_score} label="QA score" />
              </div>
              <div className="min-w-0">
                <div className="eyebrow mb-1">Interaction ID</div>
                <div className="break-all font-mono text-xs text-muted-foreground">
                  {detail.interaction_id}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-border/70 bg-surface-1 p-3">
                    <Timer className="mb-2 size-4 text-primary" />
                    <div className="tabular font-mono text-xl font-semibold">
                      {fmtTime(detail.duration_sec)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">Call duration</div>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-surface-1 p-3">
                    <AudioWaveform className="mb-2 size-4 text-primary" />
                    <div className="tabular font-mono text-xl font-semibold">
                      {detail.filler_count}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">Filler words</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-b border-border/70 p-4">
              <div className="mb-3 flex items-center gap-2">
                <Headphones className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Dual-channel recording</h3>
                <span className="ml-auto text-[11px] text-muted-foreground">Agent · Caller</span>
              </div>
              {audioUrl && !audioError ? (
                <audio
                  key={audioUrl}
                  controls
                  preload="metadata"
                  src={audioUrl}
                  onError={() => setAudioError(true)}
                  className="h-10 w-full"
                  aria-label="Dual-channel call recording"
                />
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-surface-1 px-3 py-2.5 text-xs text-muted-foreground">
                  {mode === "mock"
                    ? "Audio playback is available when connected to the backend; sample calls include transcript data only."
                    : "This recording couldn't be loaded. Try selecting the interaction again."}
                </div>
              )}
            </div>

            <div className="p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <AudioLines className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Redacted transcript</h3>
                <span className="ml-auto flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span>
                    <span className="text-agent">●</span> Agent
                  </span>
                  <span>
                    <span className="text-caller">●</span> Caller
                  </span>
                </span>
              </div>
              {detail.transcript.length ? (
                <TranscriptStream
                  entries={detail.transcript}
                  className="h-[min(52vh,540px)] rounded-lg border border-border/60 bg-surface-1/50 p-4"
                />
              ) : (
                <EmptyState
                  icon={<AudioLines className="size-5" />}
                  title="No transcript returned"
                  hint="This interaction has no transcript entries."
                />
              )}
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
