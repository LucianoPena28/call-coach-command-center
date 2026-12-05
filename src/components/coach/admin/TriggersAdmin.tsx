import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AudioLines, MessageSquareText, PhoneOff, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import { parsePhrases } from "@/lib/coach/admin-utils";
import type { Triggers } from "@/lib/coach/types";

export function TriggersAdmin() {
  const qc = useQueryClient();
  const triggersQ = useQuery({ queryKey: qk.admin("triggers"), queryFn: api.triggers });
  const [draft, setDraft] = useState<Triggers | null>(null);
  const [openingText, setOpeningText] = useState("");
  const [closingText, setClosingText] = useState("");
  useEffect(() => {
    if (!triggersQ.data) return;
    setDraft(triggersQ.data);
    setOpeningText(triggersQ.data.opening_phrases.join("\n"));
    setClosingText(triggersQ.data.closing_phrases.join("\n"));
  }, [triggersQ.data]);

  const save = useMutation({
    mutationFn: api.saveTriggers,
    onSuccess: () => {
      toast.success("Call triggers saved");
      void qc.invalidateQueries({ queryKey: qk.admin("triggers") });
    },
    onError: () => toast.error("Couldn't save call triggers"),
  });

  if (triggersQ.isError)
    return (
      <Panel title="Call Triggers & Checklists" icon={<AudioLines className="size-4" />}>
        <RequestError label="call triggers" onRetry={() => void triggersQ.refetch()} />
      </Panel>
    );
  if (triggersQ.isPending || !draft)
    return (
      <Panel title="Call Triggers & Checklists" icon={<AudioLines className="size-4" />}>
        <ListSkeleton rows={3} />
      </Panel>
    );

  const saveDraft = () =>
    save.mutate({
      ...draft,
      opening_phrases: parsePhrases(openingText),
      closing_phrases: parsePhrases(closingText),
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-surface-1 px-4 py-3">
        <div>
          <div className="text-sm font-medium">Spoken call boundaries</div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            One phrase per line. Matching starts or ends the active coaching session.
          </p>
        </div>
        <Button size="sm" disabled={save.isPending} onClick={saveDraft}>
          <Save /> {save.isPending ? "Saving…" : "Save triggers"}
        </Button>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Opening phrases"
          icon={<MessageSquareText className="size-4" />}
          actions={
            <StatusPill tone="success">{parsePhrases(openingText).length} phrases</StatusPill>
          }
        >
          <label htmlFor="opening-phrases" className="eyebrow">
            Start listening when the agent says
          </label>
          <Textarea
            id="opening-phrases"
            value={openingText}
            onChange={(event) => setOpeningText(event.target.value)}
            className="mt-2 min-h-44 resize-y bg-surface-1 font-mono text-xs leading-relaxed"
            placeholder="thank you for calling"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Use exact, naturally spoken openings. Blank lines are ignored.
          </p>
        </Panel>
        <Panel
          title="Closing phrases"
          icon={<PhoneOff className="size-4" />}
          actions={
            <StatusPill tone="warning">{parsePhrases(closingText).length} phrases</StatusPill>
          }
          delay={60}
        >
          <label htmlFor="closing-phrases" className="eyebrow">
            End the session when the agent says
          </label>
          <Textarea
            id="closing-phrases"
            value={closingText}
            onChange={(event) => setClosingText(event.target.value)}
            className="mt-2 min-h-44 resize-y bg-surface-1 font-mono text-xs leading-relaxed"
            placeholder="have a great day"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Closing triggers stop live capture and hand the call to QA.
          </p>
        </Panel>
      </div>
    </div>
  );
}
