import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { KeyRound, RotateCcw, ShieldCheck, UserRound, Users } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import { auditValue } from "@/lib/coach/admin-utils";

export function UsersAdmin() {
  const qc = useQueryClient();
  const usersQ = useQuery({ queryKey: qk.admin("users"), queryFn: api.adminUsers });
  const auditQ = useQuery({ queryKey: qk.admin("user-audit"), queryFn: api.userAudit });
  const [resetUser, setResetUser] = useState<string | null>(null);
  const reset = useMutation({
    mutationFn: api.resetUserMfa,
    onSuccess: (_, username) => {
      toast.success(`MFA reset requested for ${username}`);
      setResetUser(null);
      void qc.invalidateQueries({ queryKey: qk.admin("users") });
      void qc.invalidateQueries({ queryKey: qk.admin("user-audit") });
    },
    onError: () => toast.error("Couldn't reset MFA"),
  });

  return (
    <div className="space-y-4">
      <Panel
        title="Provisioned users"
        icon={<Users className="size-4" />}
        actions={<StatusPill tone="idle">Directory</StatusPill>}
        bodyClassName="p-0"
      >
        {usersQ.isPending ? (
          <div className="p-4">
            <ListSkeleton />
          </div>
        ) : usersQ.isError ? (
          <div className="p-4">
            <RequestError label="users" onRetry={() => void usersQ.refetch()} />
          </div>
        ) : usersQ.data.length === 0 ? (
          <div className="p-4">
            <EmptyState icon={<Users className="size-5" />} title="No provisioned users" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border/70 bg-surface-1/60 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Username</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">MFA enrollment</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {usersQ.data.map((user) => (
                  <tr key={user.username} className="transition-colors hover:bg-surface-1/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 place-items-center rounded-md bg-surface-2 text-muted-foreground">
                          <UserRound className="size-4" />
                        </span>
                        <span className="font-medium">{user.username}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-xs">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill tone={user.mfa_count >= 2 ? "success" : "warning"}>
                        <KeyRound className="size-3.5" /> {user.mfa_count}{" "}
                        {user.mfa_count === 1 ? "factor" : "factors"}
                      </StatusPill>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={reset.isPending}
                        onClick={() => setResetUser(user.username)}
                      >
                        <RotateCcw /> Reset MFA
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel
        title="User activity audit"
        icon={<ShieldCheck className="size-4" />}
        bodyClassName="p-0"
        delay={60}
      >
        {auditQ.isPending ? (
          <div className="p-4">
            <ListSkeleton rows={3} />
          </div>
        ) : auditQ.isError ? (
          <div className="p-4">
            <RequestError label="user activity" onRetry={() => void auditQ.refetch()} />
          </div>
        ) : auditQ.data.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No user activity returned" />
          </div>
        ) : (
          <div className="grid gap-3 p-4 md:grid-cols-2">
            {auditQ.data.map((entry, index) => (
              <div
                key={index}
                className="animate-rise-in rounded-lg border border-border/70 bg-surface-1 p-3"
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <dl className="grid grid-cols-[minmax(90px,0.6fr)_minmax(0,1fr)] gap-x-3 gap-y-2 text-xs">
                  {Object.entries(entry).map(([key, value]) => (
                    <div key={key} className="col-span-2 grid grid-cols-subgrid">
                      <dt className="text-muted-foreground">{key.replaceAll("_", " ")}</dt>
                      <dd className="min-w-0 break-words font-mono">{auditValue(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <AlertDialog
        open={resetUser !== null}
        onOpenChange={(open) => {
          if (!open && !reset.isPending) setResetUser(null);
        }}
      >
        <AlertDialogContent className="border-border bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset MFA for {resetUser}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the user's enrolled factors. They must complete enrollment again before
              accessing the workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={reset.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={reset.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (resetUser) reset.mutate(resetUser);
              }}
            >
              {reset.isPending ? "Resetting…" : "Reset MFA"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
