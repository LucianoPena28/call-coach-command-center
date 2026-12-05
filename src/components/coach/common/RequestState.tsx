import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, SkeletonBlock } from "./EmptyState";

export function RequestError({
  onRetry,
  label = "this view",
}: {
  onRetry: () => void;
  label?: string;
}) {
  return (
    <EmptyState
      icon={<AlertCircle className="size-5" />}
      title={`Couldn't load ${label}`}
      hint="Check the companion or network connection, then try again."
      action={
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      }
    />
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonBlock key={i} className="h-14" />
      ))}
    </div>
  );
}
