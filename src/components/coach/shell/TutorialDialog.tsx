import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, GraduationCap, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCoach } from "@/lib/coach/store";
import {
  advanceWalkthrough,
  walkthroughPlacement,
  walkthroughSteps,
  type TargetRect,
} from "@/lib/coach/workspace-ui";

export function TutorialDialog({ isAdmin }: { isAdmin: boolean }) {
  const { ui } = useCoach();
  return ui.tutorial ? <Walkthrough isAdmin={isAdmin} /> : null;
}

function Walkthrough({ isAdmin }: { isAdmin: boolean }) {
  const { setUi } = useCoach();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const steps = walkthroughSteps(isAdmin);
  const [index, setIndex] = useState(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const panel = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<{
    target: TargetRect | null;
    width: number;
    left: number;
    top: number;
  } | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const positioned = geometry !== null;

  useEffect(() => {
    if (positioned) panel.current?.focus({ preventScroll: true });
  }, [positioned]);

  useEffect(() => {
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panelElement = panel.current;
    panelElement?.focus({ preventScroll: true });
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setUi({ tutorial: false });
      }
      if (event.key !== "Tab") return;
      const buttons = Array.from(
        panelElement?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
      );
      const first = buttons[0];
      const last = buttons.at(-1);
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panelElement)
      ) {
        event.preventDefault();
        last?.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !panelElement?.contains(document.activeElement))
      ) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("keydown", keyboard);
      previousFocus.current?.focus({ preventScroll: true });
    };
  }, [setUi]);

  useEffect(() => {
    if (!step) return;
    let cancelled = false;
    let frame = 0;
    let scrolled: Element | null = null;
    const measure = () => {
      if (cancelled) return;
      const target =
        pathname === step.route
          ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
          : null;
      const bounds = target?.getBoundingClientRect();
      const visible = bounds && bounds.width > 0 && bounds.height > 0;
      if (target && visible && scrolled !== target && target.closest("main")) {
        scrolled = target;
        target.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }
      const rect = target?.getBoundingClientRect();
      const headerHeight =
        document.querySelector(".workspace-header")?.getBoundingClientRect().bottom ?? 64;
      const top = Math.max(
        target?.closest(".workspace-header") ? 8 : headerHeight + 4,
        rect?.top ?? headerHeight + 4,
      );
      const bottom = Math.min(
        window.innerHeight - (window.innerWidth < 1024 ? 76 : 12),
        rect?.bottom ?? 64,
      );
      const clipped =
        visible && rect && bottom > top
          ? {
              left: Math.max(8, rect.left),
              top,
              width: Math.min(rect.width, window.innerWidth - Math.max(8, rect.left) - 8),
              height: bottom - top,
            }
          : null;
      const placement = walkthroughPlacement(
        clipped,
        { width: window.innerWidth, height: window.innerHeight },
        panel.current?.offsetHeight ?? 260,
      );
      setGeometry((old) =>
        JSON.stringify(old) === JSON.stringify({ target: clipped, ...placement })
          ? old
          : { target: clipped, ...placement },
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.querySelector("main") ?? document.body, {
      childList: true,
      subtree: true,
    });
    const resize = new ResizeObserver(schedule);
    if (panel.current) resize.observe(panel.current);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    if (pathname !== step.route) void navigate({ to: step.route }).then(schedule);
    schedule();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [step, pathname, navigate]);

  if (!step) return null;
  return createPortal(
    <div className="walkthrough-layer">
      <div className="walkthrough-blocker" aria-hidden="true" />
      {geometry?.target && (
        <div
          className="walkthrough-spotlight"
          aria-hidden="true"
          style={{
            left: geometry.target.left - 4,
            top: geometry.target.top - 4,
            width: geometry.target.width + 8,
            height: geometry.target.height + 8,
          }}
        />
      )}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        aria-describedby="walkthrough-description"
        tabIndex={-1}
        className="walkthrough-popover animate-view-in rounded-lg border border-border bg-popover p-4 text-foreground outline-none"
        style={
          geometry
            ? { width: geometry.width, left: geometry.left, top: geometry.top }
            : { visibility: "hidden" }
        }
      >
        <div className="mb-3 flex items-center gap-2">
          <GraduationCap className="size-5 text-primary" />
          <span className="flex-1 text-xs text-muted-foreground">
            Tutorial · {Math.min(index + 1, steps.length)} / {steps.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label="Restart tutorial"
            title="Restart tutorial"
            onClick={() => setIndex(0)}
          >
            <RotateCcw className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label="Exit tutorial"
            title="Exit tutorial"
            onClick={() => setUi({ tutorial: false })}
          >
            <X className="size-3.5" />
          </Button>
        </div>
        <div key={step.target} className="animate-view-in" aria-live="polite">
          <h2 id="walkthrough-title" className="text-base font-semibold">
            {step.title}
          </h2>
          <p
            id="walkthrough-description"
            className="mt-2 text-sm leading-relaxed text-muted-foreground"
          >
            {step.body}
          </p>
        </div>
        <div className="my-4 flex gap-1" aria-label="Tutorial progress">
          {steps.map((s, i) => (
            <span
              key={s.target}
              className={`h-1 flex-1 rounded-full ${i <= index ? "bg-primary" : "bg-surface-3"}`}
            />
          ))}
        </div>
        <div className="flex justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={index === 0}
            onClick={() => setIndex((i) => advanceWalkthrough(i, -1, steps.length))}
          >
            <ArrowLeft /> Back
          </Button>
          {index < steps.length - 1 ? (
            <Button
              size="sm"
              onClick={() => setIndex((i) => advanceWalkthrough(i, 1, steps.length))}
            >
              Next <ArrowRight />
            </Button>
          ) : (
            <Button size="sm" onClick={() => setUi({ tutorial: false })}>
              Finish
            </Button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
