import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bot, CheckCircle2, FlaskConical, LoaderCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import { providerIconSrc } from "@/lib/coach/admin-utils";
import type { Provider, ProviderTestResult } from "@/lib/coach/types";
import { cn } from "@/lib/utils";

export function ProvidersAdmin() {
  const qc = useQueryClient();
  const providersQ = useQuery({ queryKey: qk.admin("providers"), queryFn: api.providers });
  const auditQ = useQuery({ queryKey: qk.admin("audit"), queryFn: api.audit });
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, ProviderTestResult>>({});

  const test = async (provider: Provider) => {
    setPendingId(provider.id);
    try {
      const result = await api.testProvider(provider.id);
      setResults((current) => ({ ...current, [provider.id]: result }));
      toast.success(`${provider.name} sandbox test completed`);
      void qc.invalidateQueries({ queryKey: qk.admin("audit") });
    } catch {
      toast.error(`${provider.name} sandbox test failed`);
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {providersQ.isPending ? (
        <Panel title="AI providers" icon={<Bot className="size-4" />}>
          <ListSkeleton rows={3} />
        </Panel>
      ) : providersQ.isError ? (
        <Panel title="AI providers" icon={<Bot className="size-4" />}>
          <RequestError label="AI providers" onRetry={() => void providersQ.refetch()} />
        </Panel>
      ) : providersQ.data.length === 0 ? (
        <EmptyState icon={<Bot className="size-5" />} title="No providers configured" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {providersQ.data.map((provider, index) => {
            const result = results[provider.id];
            return (
              <section
                key={provider.id}
                className="panel animate-rise-in flex min-w-0 flex-col p-4"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <div className="flex items-start gap-3">
                  <ProviderMark provider={provider} />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold">{provider.name}</h2>
                    <div
                      className="mt-1 truncate font-mono text-[11px] text-muted-foreground"
                      title={provider.model}
                    >
                      {provider.model}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <StatusPill tone={provider.is_local ? "success" : "primary"}>
                    {provider.is_local ? "Local" : "Sandboxed"}
                  </StatusPill>
                  <span className="font-mono text-[10px] text-muted-foreground">{provider.id}</span>
                </div>
                {result && (
                  <div className="animate-view-in mt-3 rounded-lg border border-success/25 bg-success/10 p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-success">
                      <CheckCircle2 className="size-3.5" /> {result.status ?? "Completed"}
                    </div>
                    {result.reply && (
                      <p className="mt-1.5 leading-relaxed text-muted-foreground">{result.reply}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-muted-foreground">
                      {typeof result.redacted_count === "number" && (
                        <span>{result.redacted_count} redacted</span>
                      )}
                      {typeof result.latency_ms === "number" && <span>{result.latency_ms} ms</span>}
                    </div>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  disabled={pendingId !== null}
                  onClick={() => void test(provider)}
                >
                  {pendingId === provider.id ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <FlaskConical />
                  )}{" "}
                  {pendingId === provider.id ? "Testing…" : "Test sandbox call"}
                </Button>
              </section>
            );
          })}
        </div>
      )}

      <Panel
        title="Immutable sandbox & AI audit"
        icon={<ShieldCheck className="size-4" />}
        bodyClassName="p-0"
        delay={80}
      >
        {auditQ.isPending ? (
          <div className="p-4">
            <ListSkeleton />
          </div>
        ) : auditQ.isError ? (
          <div className="p-4">
            <RequestError label="the AI audit" onRetry={() => void auditQ.refetch()} />
          </div>
        ) : auditQ.data.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No AI audit events" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border/70 bg-surface-1/60 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Provider</th>
                  <th className="px-4 py-3 font-medium">Task</th>
                  <th className="px-4 py-3 font-medium">Host</th>
                  <th className="px-4 py-3 font-medium">Redacted PII</th>
                  <th className="px-4 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {auditQ.data.slice(0, 12).map((entry, index) => (
                  <tr
                    key={`${entry.provider_id}-${entry.task_type}-${index}`}
                    className="transition-colors hover:bg-surface-1/70"
                  >
                    <td className="px-4 py-3 font-mono font-medium">{entry.provider_id}</td>
                    <td className="px-4 py-3">{entry.task_type}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      {entry.target_host}
                    </td>
                    <td className="tabular px-4 py-3 font-mono">{entry.redacted_count}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusPill tone={entry.status === "ok" ? "success" : "danger"}>
                        {entry.status}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function ProviderMark({ provider }: { provider: Provider }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface-2 text-sm font-semibold">
        {provider.name.slice(0, 2).toUpperCase()}
      </span>
    );
  return (
    <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-border/70 bg-foreground/90 p-2">
      <img
        src={providerIconSrc(provider.icon, provider.id)}
        alt=""
        onError={() => setFailed(true)}
        className={cn("size-full object-contain", provider.id === "anthropic" && "invert")}
      />
    </span>
  );
}
