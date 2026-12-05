import { Button } from "@/components/ui/button";
import { PageViewport } from "../common/ArrowNavigation";
import { Check } from "lucide-react";
import type { ChecklistItem } from "@/lib/coach/types";
import { cn } from "@/lib/utils";

export function EngagementChecklist({
  items,
  onToggle,
}: {
  items: ChecklistItem[];
  onToggle: (id: string, done: boolean) => void;
}) {
  const done = items.filter((i) => i.done).length;
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-500"
            style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }}
          />
        </div>
        <span className="tabular font-mono text-xs text-muted-foreground">
          {done}/{items.length}
        </span>
      </div>
      <PageViewport label="Engagement checklist" className="max-h-[min(360px,50dvh)]">
        <ul className="space-y-1">
          {items.map((c) => (
            <li key={c.id}>
              <Button
                variant="ghost"
                type="button"
                role="checkbox"
                aria-checked={c.done}
                onClick={() => onToggle(c.id, !c.done)}
                className={cn(
                  "group flex h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-lg border border-transparent px-2.5 py-2 text-left text-sm transition-colors hover:border-border hover:bg-surface-2",
                  c.done && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-md border transition-all duration-200",
                    c.done
                      ? "scale-100 border-success bg-success text-primary-foreground"
                      : "border-input group-hover:border-primary",
                  )}
                >
                  <Check
                    className={cn(
                      "size-3.5 transition-transform duration-200",
                      c.done ? "scale-100" : "scale-0",
                    )}
                    strokeWidth={3}
                  />
                </span>
                <span
                  className={cn(
                    "min-w-0 break-words transition-colors",
                    c.done && "line-through decoration-muted-foreground/50",
                  )}
                >
                  {c.label}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </PageViewport>
    </div>
  );
}
