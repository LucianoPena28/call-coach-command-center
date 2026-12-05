import { createFileRoute } from "@tanstack/react-router";
import { ListChecks, AudioLines, Play, Square, Plug, Bot } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/coach/common/Panel";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { CallHeader } from "@/components/coach/live/CallHeader";
import { TranscriptStream, Waveform } from "@/components/coach/live/Transcript";
import { CoachingCard } from "@/components/coach/live/CoachingCard";
import { EngagementChecklist } from "@/components/coach/live/Checklist";
import { api } from "@/lib/coach/api";
import { fmtTime } from "@/lib/coach/format";
import { useCoach, useElapsed } from "@/lib/coach/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Agent Live · HIPAA Call Coach" },
      {
        name: "description",
        content: "Live call timer, transcript, coaching prompts and engagement checklist.",
      },
      { property: "og:title", content: "Agent Live · HIPAA Call Coach" },
      {
        property: "og:description",
        content: "Live call timer, transcript, coaching prompts and engagement checklist.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LiveView,
});

function LiveView() {
  const { live, dispatch, mode, simulateCall, endSimulatedCall, toggleCompanion, setUi } =
    useCoach();
  const call = live.activeCall;
  const elapsed = useElapsed(call?.started_at);

  const toggleItem = (id: string, done: boolean) => {
    if (!call) return;
    // Optimistic: reflect immediately, server echoes CHECKLIST over /ws/ui.
    dispatch({
      type: "CHECKLIST",
      checklist: call.checklist.map((c) => (c.id === id ? { ...c, done } : c)),
    });
    api.setChecklistItem(id, done).catch(() => toast.error("Couldn't save checklist change"));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Agent Live</h1>
          <p className="text-sm text-muted-foreground">Real-time coaching for the active call.</p>
        </div>
        {mode === "mock" && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={toggleCompanion}>
              <Plug /> {live.companionConnected ? "Disconnect" : "Connect"} companion
            </Button>
            {call ? (
              <Button variant="destructive" size="sm" onClick={endSimulatedCall}>
                <Square /> End test call
              </Button>
            ) : (
              <Button size="sm" onClick={simulateCall}>
                <Play /> Simulate test call
              </Button>
            )}
          </div>
        )}
      </div>

      {!live.companionConnected && (
        <div className="animate-rise-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm">
          <span>The desktop companion isn't connected, so no call audio is streaming.</span>
          <Button size="sm" variant="outline" onClick={() => setUi({ installer: true })}>
            Set up companion
          </Button>
        </div>
      )}

      {live.lastCallEnd && !call && (
        <div className="animate-rise-in flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm">
          <span className="font-medium">Call ended</span>
          <span className="text-muted-foreground">
            QA score{" "}
            <b className="tabular font-mono text-foreground">{live.lastCallEnd.qa_score}</b>
          </span>
          <span className="text-muted-foreground">
            Duration{" "}
            <b className="tabular font-mono text-foreground">
              {fmtTime(live.lastCallEnd.duration_sec)}
            </b>
          </span>
        </div>
      )}

      <div data-tour="pacing">
        <CallHeader call={call} elapsed={elapsed} stats={live.stats} />
      </div>

      <div
        data-tour="live-workspace"
        className="live-workspace-grid grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]"
      >
        <Panel
          title="Live transcript"
          icon={<AudioLines className="size-4" />}
          actions={
            <>
              <Waveform active={!!call} />
              <span className="ml-2 hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
                <span>
                  <span className="text-agent">●</span> Agent
                </span>
                <span>
                  <span className="text-caller">●</span> Caller
                </span>
              </span>
            </>
          }
          bodyClassName="p-0"
          delay={60}
        >
          {call?.transcript.length ? (
            <TranscriptStream entries={call.transcript} live className="h-[min(56vh,560px)] p-4" />
          ) : (
            <div className="h-[min(56vh,560px)] p-4">
              <EmptyState
                icon={<AudioLines className="size-5" />}
                title={call ? "Listening…" : "No active call"}
                hint={
                  call
                    ? "The transcript appears as each speaker talks."
                    : "Say your opening trigger phrase or start a test call to begin streaming."
                }
              />
            </div>
          )}
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <CoachingCard coaching={call?.coaching} nudges={live.nudges} />
          <Panel title="Engagement checklist" icon={<ListChecks className="size-4" />} delay={120}>
            {call ? (
              <EngagementChecklist items={call.checklist} onToggle={toggleItem} />
            ) : (
              <EmptyState
                icon={<ListChecks className="size-5" />}
                title="Checklist activates on call start"
              />
            )}
          </Panel>
          <button
            onClick={() => setUi({ copilot: true })}
            className="panel animate-rise-in group flex items-center gap-3 p-4 text-left transition-colors hover:border-primary/40"
            style={{ animationDelay: "180ms" }}
          >
            <span className="grid size-10 place-items-center rounded-lg bg-primary/15 text-primary transition-transform group-hover:scale-105">
              <Bot className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Ask Copilot</span>
              <span className="block truncate text-xs text-muted-foreground">
                Phrasing ideas, KB lookups, pacing transitions
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
