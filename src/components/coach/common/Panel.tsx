import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
  delay?: number;
}

export function Panel({
  title,
  icon,
  actions,
  className,
  bodyClassName,
  children,
  delay = 0,
}: PanelProps) {
  return (
    <section
      className={cn("panel animate-rise-in flex min-w-0 flex-col", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      {(title || actions) && (
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border/70 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {icon && <span className="shrink-0 text-primary">{icon}</span>}
            <h2 className="truncate text-sm font-semibold tracking-tight">{title}</h2>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-4", bodyClassName)}>{children}</div>
    </section>
  );
}
