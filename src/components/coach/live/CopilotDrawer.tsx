import { useRef, useEffect, useState } from "react";
import {
  Bot,
  Send,
  Loader2,
  PanelRightOpen,
  PanelsTopLeft,
  Minus,
  MessageSquareText,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/coach/api";
import { useCoach } from "@/lib/coach/store";
import { toggleCopilotMode } from "@/lib/coach/workspace-ui";
import { Md } from "../common/Md";
import { ArrowRow, PageViewport } from "../common/ArrowNavigation";
import { cn } from "@/lib/utils";

const QUICK = [
  ["Medication question", "Suggest an empathetic open-ended question about medications."],
  ["Adherence barrier", "How should I explore transportation or cost adherence barriers?"],
  ["15m pacing", "Give me a transition prompt to keep the caller engaged toward 15 minutes."],
] as const;

export function CopilotDrawer() {
  const { ui, setUi, chat, setChat, live } = useCoach();
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const send = useMutation({
    mutationFn: (message: string) =>
      api.agentChat(
        message,
        live.activeCall
          ? {
              interaction_id: live.activeCall.interaction_id,
              coaching: live.activeCall.coaching,
              recent: live.activeCall.transcript.slice(-6),
            }
          : null,
      ),
    onSuccess: (r) => setChat((c) => [...c, { role: "assistant", text: r.reply }]),
    onError: () =>
      setChat((c) => [
        ...c,
        { role: "assistant", text: "Copilot is unavailable right now. Try again in a moment." },
      ]),
  });
  const submit = (msg: string) => {
    const m = msg.trim();
    if (!m || send.isPending) return;
    setChat((c) => [...c, { role: "user", text: m }]);
    setText("");
    send.mutate(m);
  };
  useEffect(() => {
    if (!ui.copilot || ui.tutorial) return;
    input.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUi({ copilot: false });
        requestAnimationFrame(() => launcher.current?.focus());
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [ui.copilot, ui.tutorial, setUi]);

  if (!ui.copilot)
    return (
      <Button
        ref={launcher}
        className="copilot-launcher gap-2 rounded-full shadow-[var(--shadow-float)]"
        aria-label="Open Copilot"
        aria-expanded={false}
        aria-controls="copilot-window"
        onClick={() => setUi({ copilot: true })}
      >
        <MessageSquareText className="size-4" /> Copilot
      </Button>
    );

  return (
    <aside
      id="copilot-window"
      role={ui.copilotMode === "popup" ? "dialog" : "complementary"}
      aria-label="AI Live Chat & Copilot"
      className={cn(
        "copilot-window animate-rise-in flex min-w-0 flex-col overflow-hidden border border-border bg-popover",
        ui.copilotMode === "docked" ? "copilot-docked" : "copilot-popup",
      )}
    >
      <div className="flex items-center gap-2 border-b border-border p-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
          <Bot className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">AI Live Chat & Copilot</h2>
          <p className="text-[11px] text-muted-foreground">
            {live.activeCall ? "Live call context" : "No active call"} ·{" "}
            {ui.copilotMode === "docked" ? "Docked" : "Pop-up"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          aria-label={ui.copilotMode === "popup" ? "Dock Copilot" : "Float Copilot"}
          title={ui.copilotMode === "popup" ? "Dock alongside workspace" : "Return to pop-up"}
          onClick={() => setUi({ copilotMode: toggleCopilotMode(ui.copilotMode) })}
        >
          {ui.copilotMode === "popup" ? <PanelRightOpen /> : <PanelsTopLeft />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          aria-label="Collapse Copilot"
          title="Collapse Copilot"
          onClick={() => {
            setUi({ copilot: false });
            requestAnimationFrame(() => launcher.current?.focus());
          }}
        >
          <Minus />
        </Button>
      </div>
      <PageViewport
        label="Copilot messages"
        follow
        revision={chat.length}
        className="min-h-0 flex-1 p-3"
        contentClassName="space-y-3"
      >
        <div
          role="log"
          aria-label="Copilot conversation"
          aria-live="polite"
          aria-relevant="additions"
          className="space-y-3"
        >
          {chat.length === 0 && (
            <div className="flex h-full min-h-24 flex-col items-center justify-center gap-2 text-center">
              <Bot className="size-7 text-primary" />
              <p className="text-sm font-medium">Ready when you are</p>
              <p className="text-xs text-muted-foreground">
                Phrasing ideas · Knowledge base · Pacing
              </p>
            </div>
          )}
          {chat.map((m, i) => (
            <div
              key={i}
              className={cn(
                "animate-rise-in max-w-[94%] break-words rounded-lg px-3 py-2.5 text-sm",
                m.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "border border-border bg-surface-2",
              )}
            >
              {m.role === "user" ? m.text : <Md text={m.text} />}
            </div>
          ))}
          {send.isPending && (
            <div role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" /> Thinking…
            </div>
          )}
        </div>
      </PageViewport>
      <div className="shrink-0 border-t border-border p-3">
        <ArrowRow label="Copilot prompts" className="mb-2">
          <div className="flex w-max gap-1">
            {QUICK.map(([label, prompt]) => (
              <Button
                key={label}
                variant="outline"
                size="sm"
                className="h-7 px-2 text-[11px]"
                onClick={() => submit(prompt)}
                disabled={send.isPending}
              >
                {label}
              </Button>
            ))}
          </div>
        </ArrowRow>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(text);
          }}
          className="flex gap-2"
        >
          <Input
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask Copilot…"
            aria-label="Message Copilot"
            className="h-10 min-w-0 flex-1 bg-surface-1"
          />
          <Button
            type="submit"
            size="icon"
            className="size-10 shrink-0"
            disabled={send.isPending || !text.trim()}
            aria-label="Send"
          >
            <Send />
          </Button>
        </form>
      </div>
    </aside>
  );
}
