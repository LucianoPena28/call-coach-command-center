import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { panelPageMetrics, panelPageOffset } from "@/lib/coach/pagination";

export function ArrowRow({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (el)
      setEdges({
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const mutation = new MutationObserver(() => {
      const active = el.querySelector<HTMLElement>('[aria-selected="true"], [aria-current="page"]');
      if (active) {
        const bounds = active.getBoundingClientRect();
        const parent = el.getBoundingClientRect();
        if (bounds.left < parent.left) el.scrollLeft -= parent.left - bounds.left + 8;
        if (bounds.right > parent.right) el.scrollLeft += bounds.right - parent.right + 8;
      }
      measure();
    });
    mutation.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-current"],
    });
    measure();
    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, [measure]);
  const move = (direction: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({
      left: direction * el.clientWidth * 0.75,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  const overflow = edges.left || edges.right;
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1",
        className,
      )}
    >
      {overflow ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          aria-label={`Previous ${label}`}
          title={`Previous ${label}`}
          disabled={!edges.left}
          onClick={() => move(-1)}
        >
          <ArrowLeft className="size-4" />
        </Button>
      ) : (
        <span />
      )}
      <div
        ref={ref}
        onScroll={measure}
        className="min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {overflow ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          aria-label={`Next ${label}`}
          title={`Next ${label}`}
          disabled={!edges.right}
          onClick={() => move(1)}
        >
          <ArrowRight className="size-4" />
        </Button>
      ) : (
        <span />
      )}
    </div>
  );
}

export function PageViewport({
  children,
  label,
  className,
  contentClassName,
  follow = false,
  revision,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  contentClassName?: string;
  follow?: boolean;
  revision?: string | number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const [metrics, setMetrics] = useState(() => panelPageMetrics(0, 1, 0));
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = panelPageMetrics(el.scrollHeight, el.clientHeight, el.scrollTop);
    atEnd.current = next.page === next.pages - 1;
    setMetrics(next);
  }, []);
  useEffect(() => {
    const el = ref.current;
    const child = content.current;
    if (!el || !child) return;
    const observer = new ResizeObserver(() => {
      if (follow && atEnd.current) el.scrollTop = el.scrollHeight;
      measure();
    });
    observer.observe(el);
    observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, [measure, follow]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (follow && atEnd.current) el.scrollTop = el.scrollHeight;
    else if (!follow) el.scrollTop = 0;
    measure();
  }, [revision, follow, measure]);
  const move = (page: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = panelPageOffset(
      page,
      panelPageMetrics(el.scrollHeight, el.clientHeight, el.scrollTop),
    );
    measure();
  };
  return (
    <div className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <div
        ref={ref}
        onScroll={measure}
        tabIndex={metrics.pages > 1 ? 0 : undefined}
        role="region"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(metrics.page + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        className="min-h-0 flex-1 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div ref={content} className={contentClassName}>
          {children}
        </div>
      </div>
      {metrics.pages > 1 && (
        <div className="mt-2 grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-border/70 pt-2">
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={metrics.page === 0}
            aria-label={`Previous ${label} page`}
            title={`Previous ${label} page`}
            onClick={() => move(metrics.page - 1)}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex min-w-0 items-center justify-center gap-2">
            <span className="tabular text-xs text-muted-foreground" aria-live="polite">
              {metrics.page + 1} / {metrics.pages}
            </span>
            {follow && metrics.page < metrics.pages - 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => move(metrics.pages - 1)}
              >
                <ChevronsRight className="size-3" /> Latest
              </Button>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={metrics.page === metrics.pages - 1}
            aria-label={`Next ${label} page`}
            title={`Next ${label} page`}
            onClick={() => move(metrics.page + 1)}
          >
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
