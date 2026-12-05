import { useQuery } from "@tanstack/react-query";
import { Fingerprint, KeyRound, LockKeyhole, ShieldCheck, Smartphone } from "lucide-react";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";

export function SecurityAdmin() {
  const meQ = useQuery({ queryKey: ["me"], queryFn: api.me });
  const mfaQ = useQuery({ queryKey: qk.admin("mfa"), queryFn: api.mfaStatus });
  const networkQ = useQuery({ queryKey: qk.admin("network"), queryFn: api.network });

  if (mfaQ.isPending)
    return (
      <Panel title="Security & MFA" icon={<ShieldCheck className="size-4" />}>
        <ListSkeleton rows={3} />
      </Panel>
    );
  if (mfaQ.isError)
    return (
      <Panel title="Security & MFA" icon={<ShieldCheck className="size-4" />}>
        <RequestError label="security status" onRetry={() => void mfaQ.refetch()} />
      </Panel>
    );

  const methods = mfaQ.data.methods;
  const compliant = mfaQ.data.compliant ?? methods.length >= 2;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Panel
          className="md:col-span-2"
          title="Enforced multi-factor security"
          icon={<ShieldCheck className="size-4" />}
          actions={
            <StatusPill tone={compliant ? "success" : "warning"}>
              {compliant ? "2+ factor compliant" : "Action required"}
            </StatusPill>
          }
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
              <LockKeyhole className="size-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{meQ.data?.username ?? "Current user"}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Physical security keys, authenticator apps, and recovery methods are reported by the
                backend.
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full origin-left animate-grow-x rounded-full bg-primary"
                  style={{ width: `${Math.min(100, methods.length * 50)}%` }}
                />
              </div>
              <div className="mt-1.5 text-[11px] text-muted-foreground">
                {methods.length} of 2 required factors enrolled
              </div>
            </div>
          </div>
        </Panel>
        <Panel title="WebAuthn relying party" icon={<Fingerprint className="size-4" />} delay={50}>
          <div className="flex h-full min-h-24 flex-col justify-center">
            <div className="break-all font-mono text-sm">
              {networkQ.data?.webauthn_apex_rp_id ?? "—"}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Apex RP ID used for physical security keys.
            </p>
          </div>
        </Panel>
      </div>

      <Panel title="Enrolled methods" icon={<KeyRound className="size-4" />} delay={80}>
        {methods.length === 0 ? (
          <EmptyState
            icon={<KeyRound className="size-5" />}
            title="No MFA methods enrolled"
            hint="Complete your organization's onboarding process before using the workspace."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {methods.map((method, index) => {
              const Icon =
                method.method_type === "webauthn"
                  ? Fingerprint
                  : method.method_type === "totp"
                    ? Smartphone
                    : KeyRound;
              return (
                <div
                  key={`${method.method_type}-${method.label}`}
                  className="animate-rise-in flex items-center gap-3 rounded-lg border border-border/70 bg-surface-1 p-4"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{method.label}</div>
                    <div className="mt-0.5 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                      {method.method_type}
                    </div>
                  </div>
                  <StatusPill tone="success" className="ml-auto">
                    Active
                  </StatusPill>
                </div>
              );
            })}
          </div>
        )}
        {mfaQ.data.must_change_password && (
          <div className="mt-4 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
            A password change is required at the next authentication step.
          </div>
        )}
      </Panel>
    </div>
  );
}
