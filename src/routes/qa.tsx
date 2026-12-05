import { createFileRoute } from "@tanstack/react-router";
import { QaWorkspace } from "@/components/coach/qa/QaWorkspace";

export const Route = createFileRoute("/qa")({
  head: () => ({
    meta: [
      { title: "QA Review · HIPAA Call Coach" },
      {
        name: "description",
        content:
          "Search completed calls, review QA scorecards, server-redacted transcripts, and dual-channel recordings.",
      },
      { property: "og:title", content: "QA Review · HIPAA Call Coach" },
      {
        property: "og:description",
        content:
          "Search completed calls, review QA scorecards, server-redacted transcripts, and dual-channel recordings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">QA Review</h1>
        <p className="text-sm text-muted-foreground">
          Review call quality, redacted conversations, and recordings.
        </p>
      </div>
      <QaWorkspace />
    </div>
  );
}
