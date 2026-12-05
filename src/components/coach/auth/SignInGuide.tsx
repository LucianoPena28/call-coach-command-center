import { useState } from "react";
import { Bot, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "../common/Panel";
const QUESTIONS = [
  [
    "What is QA Review?",
    "QA Review brings together completed calls, QA scorecards, server-redacted transcripts, and recordings when your organization makes them available.",
  ],
  [
    "I'm locked out",
    "Contact your organization's account administrator. They can check your account status and help with access. Do not share your password, recovery codes, or patient information here.",
  ],
  [
    "How do I sign in?",
    "Use the account provided by your organization. After your password, the service may ask you to set a new password or confirm an enrolled security key, authenticator, or recovery code.",
  ],
  [
    "What is Agent Live?",
    "Agent Live displays call pacing, a dual-speaker transcript, coaching prompts, and an engagement checklist while the companion is connected.",
  ],
] as const;
export function SignInGuide() {
  const [answer, setAnswer] = useState<string>(
    "Choose a question about the workspace or account access.",
  );
  return (
    <Panel title="AI sign-in guide" icon={<Bot className="size-4" />} bodyClassName="space-y-3 p-4">
      <div className="flex gap-2 text-xs text-muted-foreground">
        <MessageSquareText className="mt-0.5 size-4 shrink-0" />
        <p>
          Product guidance only. No patient information, passwords, verification codes, or recovery
          codes.
        </p>
      </div>
      <div
        role="log"
        aria-live="polite"
        aria-label="Sign-in guide replies"
        className="min-h-20 rounded-lg border border-border bg-surface-2 p-3 text-sm leading-relaxed"
      >
        {answer}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {QUESTIONS.map(([question, reply]) => (
          <Button
            variant="outline"
            size="sm"
            key={question}
            className="h-auto min-h-8 whitespace-normal px-2 py-1 text-xs"
            onClick={() => setAnswer(reply)}
            data-hint={`Get product guidance: ${question}`}
          >
            {question}
          </Button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">Preview answers · No free-text submission</p>
    </Panel>
  );
}
