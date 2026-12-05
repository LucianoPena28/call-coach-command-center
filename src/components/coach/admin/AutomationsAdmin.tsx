import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bot, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Md } from "@/components/coach/common/Md";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import type { Automation } from "@/lib/coach/types";

export function AutomationsAdmin() {
  const qc = useQueryClient();
  const agenticQ = useQuery({ queryKey: qk.agentic, queryFn: api.agenticReview });
  const [confirmation, setConfirmation] = useState<{
    automation: Automation;
    enabled: boolean;
  } | null>(null);
  const toggle = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      api.toggleAutomation(id, enabled),
    onSuccess: (_, { enabled }) => {
      toast.success(`Automation ${enabled ? "enabled" : "disabled"}`);
      setConfirmation(null);
      void qc.invalidateQueries({ queryKey: qk.agentic });
    },
    onError: () => toast.error("Couldn't update automation"),
  });

  const requestToggle = (automation: Automation, enabled: boolean) => {
    if (automation.require_confirm) setConfirmation({ automation, enabled });
    else toggle.mutate({ id: automation.id, enabled });
  };

  if (agenticQ.isPending)
    return (
      <Panel title="Automations & Agentic AI" icon={<Bot className="size-4" />}>
        <ListSkeleton />
      </Panel>
    );
  if (agenticQ.isError)
    return (
      <Panel title="Automations & Agentic AI" icon={<Bot className="size-4" />}>
        <RequestError label="agentic operations" onRetry={() => void agenticQ.refetch()} />
      </Panel>
    );

  const { recommendation, automations } = agenticQ.data;
  return (
    <div className="space-y-4">
      <Panel
        title="Agentic AI operations review"
        icon={<Sparkles className="size-4" />}
        actions={<StatusPill tone="primary">Advisor</StatusPill>}
      >
        {recommendation ? (
          <Md text={recommendation} />
        ) : (
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title="No operations recommendation"
            hint="Recommendations appear after enough call data is available."
          />
        )}
      </Panel>
      <Panel
        title="Automation guardrails"
        icon={<Bot className="size-4" />}
        bodyClassName="p-0"
        delay={60}
      >
        {automations.length === 0 ? (
          <div className="p-4">
            <EmptyState icon={<Bot className="size-5" />} title="No automations configured" />
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {automations.map((automation, index) => (
              <div
                key={automation.id}
                className="animate-rise-in flex items-start gap-3 p-4 transition-colors hover:bg-surface-1/60"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{automation.name}</h3>
                    {automation.require_confirm && (
                      <StatusPill tone="warning">
                        <ShieldCheck className="size-3" /> Confirmation required
                      </StatusPill>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {automation.description}
                  </p>
                  <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {automation.id}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {automation.enabled ? "Enabled" : "Disabled"}
                  </span>
                  <Switch
                    checked={automation.enabled}
                    disabled={toggle.isPending}
                    onCheckedChange={(enabled) => requestToggle(automation, enabled)}
                    aria-label={`${automation.enabled ? "Disable" : "Enable"} ${automation.name}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <AlertDialog
        open={confirmation !== null}
        onOpenChange={(open) => {
          if (!open && !toggle.isPending) setConfirmation(null);
        }}
      >
        <AlertDialogContent className="border-border bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmation?.enabled ? "Enable" : "Disable"} this guarded automation?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmation?.automation.name}: {confirmation?.automation.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={toggle.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={toggle.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (confirmation)
                  toggle.mutate({ id: confirmation.automation.id, enabled: confirmation.enabled });
              }}
            >
              {toggle.isPending ? "Saving…" : "Confirm change"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
