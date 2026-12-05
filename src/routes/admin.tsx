import { createFileRoute } from "@tanstack/react-router";
import { AdminWorkspace } from "@/components/coach/admin/AdminWorkspace";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration · HIPAA Call Coach" },
      {
        name: "description",
        content:
          "Manage users, security posture, AI providers, automations, call triggers, knowledge prompts, and system health.",
      },
      { property: "og:title", content: "Administration · HIPAA Call Coach" },
      {
        property: "og:description",
        content:
          "Manage users, security posture, AI providers, automations, call triggers, knowledge prompts, and system health.",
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
        <h1 className="text-xl font-semibold tracking-tight">Administration</h1>
        <p className="text-sm text-muted-foreground">
          Workspace access, AI guardrails, calibration, and system health.
        </p>
      </div>
      <AdminWorkspace />
    </div>
  );
}
