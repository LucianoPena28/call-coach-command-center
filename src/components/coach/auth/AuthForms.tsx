import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Fingerprint,
  KeyRound,
  Loader2,
  LogIn,
  ArrowRight,
  Download,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setMockAuthStage } from "@/lib/coach/api";
import { DATA_MODE } from "@/lib/coach/config";
import { authErrorMessage, loginStage } from "@/lib/coach/auth-ui";
import { performSecurityKey } from "@/lib/coach/webauthn";
import type { AuthStage, RecoveryResponse, TotpSetup } from "@/lib/coach/types";
import { useSession } from "./SessionProvider";

const STAGES: Record<AuthStage, { title: string; description: string }> = {
  login: { title: "Sign in", description: "Your clinical operations workspace." },
  pw_change: {
    title: "Set your new password",
    description: "Update your temporary password before continuing.",
  },
  mfa_enroll: {
    title: "Enroll your security factors",
    description: "Complete the factors required by your organization.",
  },
  mfa_verify: {
    title: "Verify it’s you",
    description: "Use an enrolled security key, authenticator, or recovery code.",
  },
  ready: { title: "Welcome back", description: "Your workspace is ready." },
};
export function AuthForms() {
  const { session, setStage, refresh } = useSession();
  const navigate = useNavigate();
  const stage = session?.stage === "ready" ? "login" : (session?.stage ?? "login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<AuthStage>("ready");
  const [method, setMethod] = useState<"totp" | "recovery">("totp");
  const [totp, setTotp] = useState<TotpSetup | null>(null);
  const [recovery, setRecovery] = useState<RecoveryResponse | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const complete = async () => {
    const next = await refresh();
    if (next.stage === "ready") await navigate({ to: "/", replace: true });
  };
  const run = async (operation: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await operation();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "");
    if (stage === "pw_change" && read("new_password") !== read("confirm_password")) {
      setError("New passwords do not match.");
      return;
    }
    const fields =
      stage === "login"
        ? [read("username"), read("password")]
        : stage === "pw_change"
          ? [read("current_password"), read("new_password")]
          : [read("code")];
    form.reset();
    void run(async () => {
      if (stage === "login") {
        if (DATA_MODE === "mock") setMockAuthStage(preview);
        const response = await api.login(fields[0] ?? "", fields[1] ?? "");
        const next = loginStage(response);
        setStage(next);
        if (next === "ready") await complete();
      } else if (stage === "pw_change") {
        const response = await api.changePassword(fields[0] ?? "", fields[1] ?? "");
        setStage(response.next);
        if (response.next === "ready") await complete();
      } else {
        await api.verifyMfa(method, fields[0] ?? "");
        await complete();
      }
      fields.fill("");
    }).finally(() => fields.fill(""));
  };
  const key = () =>
    void run(async () => {
      if (DATA_MODE === "mock") {
        setError(
          "Physical security keys require the connected sign-in service. No preview key is generated.",
        );
        return;
      }
      await performSecurityKey(stage === "mfa_enroll");
      await complete();
    });
  const info = STAGES[stage];
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs text-primary">
          <ShieldCheck className="size-4" /> HIPAA Call Coach & QA
        </div>
        <h1 className="text-3xl font-semibold">{info.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{info.description}</p>
      </div>
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      {stage !== "mfa_enroll" && (
        <form key={stage} onSubmit={submit} className="space-y-4">
          {stage === "login" ? (
            <>
              <Field
                name="username"
                label="Username"
                autoComplete="username"
                hint="Use the username provided by your organization."
              />
              <Field
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                hint="Your password is sent only to the sign-in service, never saved here."
              />
            </>
          ) : stage === "pw_change" ? (
            <>
              <Field
                name="current_password"
                label="Current / temporary password"
                type="password"
                autoComplete="current-password"
                hint="Enter the password used for this sign-in."
              />
              <Field
                name="new_password"
                label="New password"
                type="password"
                autoComplete="new-password"
                hint="Your organization's service validates password requirements."
              />
              <Field
                name="confirm_password"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                hint="Re-enter the new password."
              />
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={key}
                data-hint="Verify with an enrolled physical security key."
              >
                <Fingerprint /> Use security key
              </Button>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1">
                {(["totp", "recovery"] as const).map((m) => (
                  <Button
                    type="button"
                    variant={method === m ? "secondary" : "ghost"}
                    key={m}
                    onClick={() => setMethod(m)}
                    aria-pressed={method === m}
                  >
                    {m === "totp" ? "Authenticator" : "Recovery code"}
                  </Button>
                ))}
              </div>
              <Field
                name="code"
                label={method === "totp" ? "6-digit verification code" : "Recovery code"}
                autoComplete="one-time-code"
                hint="Enter your enrolled factor code. It is not stored."
                {...(method === "totp"
                  ? { pattern: "[0-9]{6}", inputMode: "numeric" as const, maxLength: 6 }
                  : {})}
              />
            </>
          )}
          {stage === "login" && DATA_MODE === "mock" && (
            <div className="space-y-1">
              <Label htmlFor="preview-stage" className="text-xs text-muted-foreground">
                Sample sign-in outcome
              </Label>
              <select
                id="preview-stage"
                title="Preview a server-directed account stage; no real authentication occurs."
                value={preview}
                onChange={(e) => {
                  const next = e.target.value;
                  if (
                    next === "ready" ||
                    next === "pw_change" ||
                    next === "mfa_enroll" ||
                    next === "mfa_verify"
                  )
                    setPreview(next);
                }}
                className="h-9 w-full rounded-lg border border-input bg-surface-1 px-3 text-xs"
              >
                <option value="ready">Workspace</option>
                <option value="pw_change">Password change</option>
                <option value="mfa_enroll">MFA enrollment</option>
                <option value="mfa_verify">MFA verification</option>
              </select>
              <p className="text-[11px] text-muted-foreground">
                Sample mode · No credentials are validated.
              </p>
            </div>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={busy}
            data-hint={
              stage === "login"
                ? "Submit your account details to sign in."
                : "Continue the account verification requested by the service."
            }
          >
            {busy ? (
              <Loader2 className="animate-spin" />
            ) : stage === "login" ? (
              <LogIn />
            ) : (
              <ArrowRight />
            )}
            {busy
              ? "Please wait…"
              : stage === "login"
                ? "Sign in"
                : stage === "pw_change"
                  ? "Update password"
                  : "Verify & continue"}
          </Button>
        </form>
      )}
      {stage === "mfa_enroll" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <KeyRound className="size-4" />
            {session?.mfa?.enrolled_count ?? session?.mfa?.methods.length ?? 0} factors enrolled ·{" "}
            {session?.mfa?.min_required ?? "2+"} required
          </div>
          <Button variant="outline" className="w-full" disabled={busy} onClick={key}>
            <Fingerprint /> Enroll physical security key
          </Button>
          <Button
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (DATA_MODE === "mock") {
                  setError(
                    "Authenticator setup requires the connected service; no secret or QR code is generated in preview.",
                  );
                  return;
                }
                setTotp(await api.setupTotp());
              })
            }
          >
            <Smartphone /> Set up authenticator
          </Button>
          {totp && (
            <div data-no-hints className="space-y-3 border-y border-border py-3">
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(totp.qr_svg)}`}
                alt="Authenticator enrollment QR code returned by your service"
                className="mx-auto size-36"
              />
              <p className="break-all text-xs text-muted-foreground">
                Manual setup: <code>{totp.secret}</code>
              </p>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const code = String(new FormData(form).get("code") ?? "");
                  form.reset();
                  void run(async () => {
                    await api.confirmTotp(totp.secret, code);
                    setTotp(null);
                    await complete();
                  });
                }}
              >
                <Input
                  name="code"
                  aria-label="Authenticator enrollment code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                  placeholder="6-digit code"
                />
                <Button disabled={busy} type="submit">
                  Confirm
                </Button>
              </form>
            </div>
          )}
          <Button
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (DATA_MODE === "mock") {
                  setError(
                    "Recovery codes are issued only by your sign-in service. No sample codes are generated.",
                  );
                  return;
                }
                setRecovery(await api.generateRecovery());
                setDownloaded(false);
              })
            }
          >
            <KeyRound /> Get recovery codes
          </Button>
          {recovery && (
            <div data-no-hints className="space-y-3 border-y border-border py-3">
              <pre className="whitespace-pre-wrap text-sm">{recovery.codes.join("\n")}</pre>
              <Button
                variant="outline"
                onClick={() => {
                  const url = URL.createObjectURL(
                    new Blob([recovery.codes.join("\n")], { type: "text/plain" }),
                  );
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "call-coach-backup-codes.txt";
                  a.click();
                  URL.revokeObjectURL(url);
                  setDownloaded(true);
                }}
              >
                <Download /> Download codes
              </Button>
              <Button
                disabled={!downloaded || busy}
                className="w-full"
                onClick={() =>
                  void run(async () => {
                    await api.acknowledgeRecovery();
                    setRecovery(null);
                    await complete();
                  })
                }
              >
                I saved my recovery codes
              </Button>
            </div>
          )}
          <Button className="w-full" disabled={busy} onClick={() => void run(complete)}>
            Check enrollment status <ArrowRight />
          </Button>
          {DATA_MODE === "mock" && (
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                setMockAuthStage("mfa_verify");
                setStage("mfa_verify");
                setError("");
              }}
            >
              Preview verification screen <ArrowRight />
            </Button>
          )}
        </div>
      )}
      {stage !== "login" && (
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => {
            setStage("login");
            setTotp(null);
            setRecovery(null);
            setError("");
          }}
        >
          Back to sign in
        </Button>
      )}
    </div>
  );
}
function Field({
  label,
  hint,
  ...props
}: {
  name: string;
  label: string;
  hint: string;
  type?: string;
  autoComplete?: string;
  pattern?: string;
  inputMode?: "numeric";
  maxLength?: number;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={`auth-${props.name}`}>{label}</Label>
      <Input
        {...props}
        id={`auth-${props.name}`}
        required
        data-hint={hint}
        className="h-11 bg-surface-1"
      />
    </div>
  );
}
