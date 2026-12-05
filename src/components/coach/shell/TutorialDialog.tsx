import { useState } from "react";
import {
  ShieldCheck,
  MonitorDown,
  Activity,
  ClipboardCheck,
  ArrowLeft,
  ArrowRight,
  Check,
  LayoutDashboard,
  Settings2,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCoach } from "@/lib/coach/store";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: ShieldCheck,
    title: "Security & 2+ factor MFA",
    body: "Use your provisioned account and complete the backend-managed enrollment with at least two factors — a physical security key plus an authenticator app or recovery codes.",
  },
  {
    icon: MonitorDown,
    title: "Windows Companion setup",
    body: "Open the companion setup window from the top bar, install the desktop companion, and follow your organization's pairing process. Both audio channels must show activity.",
  },
  {
    icon: Activity,
    title: "Agent Live & 15-minute pacing",
    body: "Say an opening trigger phrase or run a test call. Follow the dual-speaker transcript, coaching prompts, vocal cues, checklist, and the 12:00 pacing warning.",
  },
  {
    icon: LayoutDashboard,
    title: "Operations dashboard",
    body: "Switch between today, 7 days, 30 days, and all calls. Use Customize to reorder or hide widgets, preview zero-call states, and save your layout.",
  },
  {
    icon: ClipboardCheck,
    title: "Post-call QA review",
    body: "Search by Interaction ID, then review the QA scorecard, server-redacted transcript, and dual-channel recording. Transcript redaction is never changed in the browser.",
  },
  {
    icon: Settings2,
    title: "Administration & guardrails",
    body: "Admins can review users and MFA, test AI providers, control guarded automations, edit triggers and knowledge prompts, and inspect database, network, and audit status.",
  },
];

export function TutorialDialog() {
  const { ui, setUi } = useCoach();
  const [step, setStep] = useState(0);
  const s = STEPS[step] ?? STEPS[0]!;
  return (
    <Dialog
      open={ui.tutorial}
      onOpenChange={(o) => {
        setUi({ tutorial: o });
        if (!o) setStep(0);
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-xl gap-0 overflow-y-auto border-border bg-popover p-0">
        <div className="grid sm:grid-cols-[180px_minmax(0,1fr)]">
          <ol className="hidden flex-col gap-1 border-r border-border bg-surface-1 p-4 sm:flex">
            {STEPS.map((x, i) => (
              <li key={x.title}>
                <button
                  onClick={() => setStep(i)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                    i === step
                      ? "bg-surface-3 text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full border text-[10px]",
                      i < step
                        ? "border-success bg-success/20 text-success"
                        : i === step
                          ? "border-primary text-primary"
                          : "border-border",
                    )}
                  >
                    {i < step ? <Check className="size-3" /> : i + 1}
                  </span>
                  <span className="line-clamp-2">{x.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="p-5 sm:p-6">
            <ol className="mb-5 flex items-center gap-1.5 sm:hidden" aria-label="Tutorial progress">
              {STEPS.map((x, i) => (
                <li key={x.title}>
                  <button
                    aria-label={`Go to step ${i + 1}`}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => setStep(i)}
                    className={cn(
                      "block h-1.5 rounded-full transition-[width,background-color]",
                      i === step
                        ? "w-6 bg-primary"
                        : i < step
                          ? "w-3 bg-success"
                          : "w-3 bg-surface-3",
                    )}
                  />
                </li>
              ))}
            </ol>
            <div key={step} className="animate-view-in">
              <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                <s.icon className="size-5" />
              </div>
              <div className="eyebrow mb-1">
                Step {step + 1} of {STEPS.length}
              </div>
              <DialogTitle className="text-lg">{s.title}</DialogTitle>
              <DialogDescription className="mt-2 leading-relaxed">{s.body}</DialogDescription>
            </div>
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full bg-primary transition-[width] duration-500"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
            <div className="mt-5 flex justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep((v) => v - 1)}
                disabled={step === 0}
              >
                <ArrowLeft /> Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button size="sm" onClick={() => setStep((v) => v + 1)}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button size="sm" onClick={() => setUi({ tutorial: false })}>
                  Finish
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
