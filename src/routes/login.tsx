import { createFileRoute, Link } from "@tanstack/react-router";
import { HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthForms } from "@/components/coach/auth/AuthForms";
import { PreviewCarousel } from "@/components/coach/auth/PreviewCarousel";
import { SignInGuide } from "@/components/coach/auth/SignInGuide";
import { useSession } from "@/components/coach/auth/SessionProvider";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · HIPAA Call Coach & QA" },
      {
        name: "description",
        content:
          "Sign in to your Call Coach clinical workspace, complete account verification, and preview the operational views.",
      },
      { property: "og:title", content: "Sign in · HIPAA Call Coach & QA" },
      {
        property: "og:description",
        content: "Account access and sample previews for the HIPAA Call Coach & QA workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
function LoginPage() {
  const { session } = useSession();
  return (
    <div className="min-h-screen">
      <header className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-5 sm:px-8">
        <Link
          to="/"
          className="brand-link flex min-w-0 items-center gap-2.5"
          aria-label="Call Coach home"
          data-hint="Return to the Call Coach home workspace."
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <HeartPulse className="size-5" />
          </span>
          <span className="truncate text-sm font-semibold">Call Coach</span>
        </Link>
        {session?.user && (
          <Button variant="outline" size="sm" asChild>
            <Link to="/">Open workspace</Link>
          </Button>
        )}
      </header>
      <main className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-12 pt-5 sm:px-8 lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)] lg:gap-16 lg:pt-10">
        <div className="min-w-0 space-y-8">
          <AuthForms />
          <SignInGuide />
        </div>
        <div className="min-w-0 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <PreviewCarousel />
        </div>
      </main>
    </div>
  );
}
