import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "idle" | "primary";

const toneCls: Record<Tone, string> = {
  success: "bg-success text-success",
  warning: "bg-warning text-warning",
  danger: "bg-destructive text-destructive",
  idle: "bg-muted-foreground/60 text-muted-foreground",
  primary: "bg-primary text-primary",
};

export function StatusDot({
  tone,
  pulse = false,
  className,
}: {
  tone: Tone;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        toneCls[tone],
        pulse && "animate-pulse-ring",
        className,
      )}
    />
  );
}

export function StatusPill({
  tone,
  pulse,
  children,
  className,
}: {
  tone: Tone;
  pulse?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      <StatusDot tone={tone} {...(pulse !== undefined ? { pulse } : {})} />
      {children}
    </span>
  );
}
