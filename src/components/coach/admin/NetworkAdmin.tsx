import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Database, KeyRound, Network, RefreshCw, Server } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import { auditValue } from "@/lib/coach/admin-utils";

export function NetworkAdmin() {
  const networkQ = useQuery({ queryKey: qk.admin("network"), queryFn: api.network });
  const dbQ = useQuery({ queryKey: qk.admin("database"), queryFn: api.database });
  const tokensQ = useQuery({ queryKey: qk.admin("tokens"), queryFn: api.tokens });

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel
          title="Network endpoints"
          icon={<Network className="size-4" />}
          actions={
            networkQ.data?.version ? (
              <StatusPill tone="primary">v{networkQ.data.version}</StatusPill>
            ) : undefined
          }
        >
          {networkQ.isPending ? (
            <ListSkeleton rows={4} />
          ) : networkQ.isError ? (
            <RequestError label="network information" onRetry={() => void networkQ.refetch()} />
          ) : (
            <dl className="space-y-2">
              <EndpointRow label="LAN endpoint" value={networkQ.data.lan_endpoint} />
              <EndpointRow label="Agent UI" value={networkQ.data.tailscale_call_url} />
              <EndpointRow label="QA UI" value={networkQ.data.tailscale_qa_url} />
              <EndpointRow label="WebAuthn RP ID" value={networkQ.data.webauthn_apex_rp_id} />
            </dl>
          )}
        </Panel>

        <Panel
          title="Database health"
          icon={<Database className="size-4" />}
          actions={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Refresh database health"
              onClick={() => void dbQ.refetch()}
            >
              <RefreshCw className={dbQ.isFetching ? "animate-spin" : undefined} />
            </Button>
          }
          delay={60}
        >
          {dbQ.isPending ? (
            <ListSkeleton rows={4} />
          ) : dbQ.isError ? (
            <RequestError label="database health" onRetry={() => void dbQ.refetch()} />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(dbQ.data.tables).map(([table, count]) => (
                  <div key={table} className="rounded-lg border border-border/70 bg-surface-1 p-3">
                    <div className="truncate text-[11px] text-muted-foreground" title={table}>
                      {table}
                    </div>
                    <div className="tabular mt-1 font-mono text-xl font-semibold">
                      {count.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
              {Object.keys(dbQ.data.tables).length === 0 && (
                <EmptyState
                  icon={<Database className="size-5" />}
                  title="No table counts returned"
                />
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-surface-1 p-3">
                  <div className="eyebrow">KB FTS5 entries</div>
                  <div className="tabular mt-1 font-mono text-lg">{dbQ.data.kb_fts_count ?? 0}</div>
                </div>
                <div className="rounded-lg bg-surface-1 p-3">
                  <div className="eyebrow">Migrations applied</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {dbQ.data.migrations.length ? (
                      dbQ.data.migrations.map((migration, index) => (
                        <span
                          key={index}
                          className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px]"
                        >
                          {auditValue(migration)}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">None returned</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Scoped /api/v1 tokens"
        icon={<KeyRound className="size-4" />}
        actions={<StatusPill tone="idle">Metadata only</StatusPill>}
        bodyClassName="p-0"
        delay={90}
      >
        {tokensQ.isPending ? (
          <div className="p-4">
            <ListSkeleton rows={2} />
          </div>
        ) : tokensQ.isError ? (
          <div className="p-4">
            <RequestError label="API tokens" onRetry={() => void tokensQ.refetch()} />
          </div>
        ) : tokensQ.data.length === 0 ? (
          <div className="p-4">
            <EmptyState icon={<KeyRound className="size-5" />} title="No scoped tokens returned" />
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {tokensQ.data.map((token) => (
              <div
                key={token.name}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-muted-foreground">
                    <Server className="size-4" />
                  </span>
                  <span className="truncate text-sm font-medium">{token.name}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:ml-auto">
                  {token.scopes
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((scope) => (
                      <span
                        key={scope}
                        className="rounded-md border border-border bg-surface-1 px-2 py-1 font-mono text-[10px] text-muted-foreground"
                      >
                        {scope}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="border-t border-border/70 bg-surface-1/50 px-4 py-2.5 text-[11px] text-muted-foreground">
          Token values and companion credentials are never displayed or generated in this workspace.
        </div>
      </Panel>
    </div>
  );
}

function EndpointRow({ label, value }: { label: string; value: string | undefined }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy endpoint");
    }
  };
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-surface-1 px-3 py-2.5">
      <dt className="w-28 shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 truncate font-mono text-xs" title={value}>
        {value ?? "—"}
      </dd>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        disabled={!value}
        onClick={() => void copy()}
        aria-label={`Copy ${label}`}
      >
        {copied ? <Check className="text-success" /> : <Copy />}
      </Button>
    </div>
  );
}
