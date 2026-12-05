import { useRef, useEffect, useState } from "react";
import { Bot, Send, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/coach/api";
import { useCoach } from "@/lib/coach/store";
import { Md } from "../common/Md";
import { cn } from "@/lib/utils";

const QUICK = [
  ["Medication question", "Suggest an empathetic open-ended question about medications."],
  ["Adherence barrier", "How should I explore transportation or cost adherence barriers?"],
  ["15m pacing", "Give me a transition prompt to keep the caller engaged toward 15 minutes."],
] as const;

export function CopilotDrawer() {
  const { ui, setUi, chat, setChat, live } = useCoach();
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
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
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [chat.length, send.isPending]);

  return (
    <Sheet open={ui.copilot} onOpenChange={(o) => setUi({ copilot: o })}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-border bg-popover p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border p-4">
          <SheetTitle className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-md bg-primary/15 text-primary">
              <Bot className="size-4" />
            </span>{" "}
            AI Live Chat & Copilot
          </SheetTitle>
          <SheetDescription>
            Phrasing ideas and knowledge-base lookups.{" "}
            {live.activeCall ? "Using live call context." : "No active call."}
          </SheetDescription>
        </SheetHeader>
        <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto p-4">
          {chat.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              Ask for a question to try, a transition, or a KB prompt. Quick prompts below.
            </div>
          )}
          {chat.map((m, i) => (
            <div
              key={i}
              className={cn(
                "animate-rise-in max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm",
                m.role === "user"
                  ? "ml-auto rounded-br-sm bg-primary text-primary-foreground"
                  : "rounded-bl-sm border border-border bg-surface-2",
              )}
            >
              {m.role === "user" ? m.text : <Md text={m.text} />}
            </div>
          ))}
          {send.isPending && (
            <div className="flex w-fit items-center gap-2 rounded-2xl border border-border bg-surface-2 px-3.5 py-2.5 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" /> Thinking…
            </div>
          )}
        </div>
        <div className="border-t border-border p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {QUICK.map(([label, prompt]) => (
              <button
                key={label}
                onClick={() => submit(prompt)}
                disabled={send.isPending}
                className="rounded-full border border-border bg-surface-1 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
              >
                {label}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(text);
            }}
            className="flex gap-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask Copilot…"
              aria-label="Message Copilot"
              className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-surface-1 px-3 text-sm outline-hidden transition-colors focus:border-primary"
            />
            <Button
              type="submit"
              size="icon"
              className="size-10"
              disabled={send.isPending || !text.trim()}
              aria-label="Send"
            >
              <Send />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
