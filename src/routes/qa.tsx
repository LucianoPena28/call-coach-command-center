import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/coach/common/EmptyState";

export const Route = createFileRoute("/qa")({
  head: () => ({
    meta: [
      { title: "QA Review · HIPAA Call Coach" },
      { name: "description", content: "QA Review workspace." },
      { property: "og:title", content: "QA Review · HIPAA Call Coach" },
      { property: "og:description", content: "QA Review workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">QA Review</h1>
      <EmptyState title="Redesign in progress" hint="This view hasn't been redesigned yet." className="min-h-64" />
    </div>
  );
}
