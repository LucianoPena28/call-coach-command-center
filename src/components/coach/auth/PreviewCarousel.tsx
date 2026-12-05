import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Activity,
  LayoutDashboard,
  ClipboardCheck,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { carouselIndex } from "@/lib/coach/auth-ui";
import live from "@/assets/previews/live.asset.json";
import dashboard from "@/assets/previews/dashboard.asset.json";
import qa from "@/assets/previews/qa.asset.json";
import admin from "@/assets/previews/admin.asset.json";
const SLIDES = [
  {
    title: "Agent Live",
    caption: "Call pacing, coaching, and both sides of the conversation.",
    image: live.url,
    icon: Activity,
  },
  {
    title: "Operations dashboard",
    caption: "Call volume, QA outcomes, and team delivery at a glance.",
    image: dashboard.url,
    icon: LayoutDashboard,
  },
  {
    title: "QA Review",
    caption: "Interaction search, scorecards, and server-redacted transcripts.",
    image: qa.url,
    icon: ClipboardCheck,
  },
  {
    title: "Administration",
    caption: "Accounts, providers, knowledge, and operational settings.",
    image: admin.url,
    icon: Settings2,
  },
] as const;
export function PreviewCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (paused || engaged || reduced) return;
    const timer = setInterval(() => setIndex((i) => carouselIndex(i, 1, SLIDES.length)), 6500);
    return () => clearInterval(timer);
  }, [paused, engaged, reduced]);
  const slide = SLIDES[index];
  if (!slide) return null;
  return (
    <section
      aria-label="Sample workspace previews"
      aria-roledescription="carousel"
      tabIndex={0}
      className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          setIndex((i) => carouselIndex(i, e.key === "ArrowLeft" ? -1 : 1, SLIDES.length));
          setPaused(true);
        }
      }}
    >
      <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-primary" /> Sample workspace{" "}
        <span className="ml-auto font-mono">0{index + 1} / 04</span>
      </div>
      <div
        key={index}
        className="animate-view-in"
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of 4: ${slide.title}`}
      >
        <div className="overflow-hidden rounded-lg border border-border bg-surface-1 shadow-[var(--shadow-float)]">
          <img
            src={slide.image}
            alt={`Sample ${slide.title} screen with illustrative data`}
            className="aspect-[1280/832] w-full object-contain"
          />
        </div>
        <div className="mt-5 flex items-start gap-3">
          <slide.icon className="mt-1 size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <h2 className="text-xl font-semibold">{slide.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{slide.caption}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous preview"
          title="Previous workspace preview"
          onClick={() => {
            setIndex((i) => carouselIndex(i, -1, SLIDES.length));
            setPaused(true);
          }}
        >
          <ArrowLeft />
        </Button>
        <div className="flex justify-center gap-2">
          {SLIDES.map((s, i) => (
            <Button
              key={s.title}
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={`Preview ${s.title}`}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setPaused(true);
              }}
            >
              <span
                className={`size-2 rounded-full ${i === index ? "bg-primary" : "bg-surface-3"}`}
              />
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          disabled={reduced}
          aria-label={paused ? "Play previews" : "Pause previews"}
          title={
            reduced
              ? "Autoplay disabled for reduced motion"
              : paused
                ? "Play previews"
                : "Pause previews"
          }
          onClick={() => setPaused((v) => !v)}
        >
          {paused || reduced ? <Play /> : <Pause />}
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next preview"
          title="Next workspace preview"
          onClick={() => {
            setIndex((i) => carouselIndex(i, 1, SLIDES.length));
            setPaused(true);
          }}
        >
          <ArrowRight />
        </Button>
      </div>
    </section>
  );
}
