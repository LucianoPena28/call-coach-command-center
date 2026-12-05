import { useEffect, useState } from "react";
/** Non-sensitive control labels only; never inspect a field value. */
export function ControlHints() {
  const [hint, setHint] = useState<{ text: string; left: number; top: number } | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (event: Event) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(
              "button, a, input, select, textarea, [role='tab'], [role='checkbox']",
            )
          : null;
      clearTimeout(timer);
      if (!target || target.closest("[data-no-hints]")) {
        setHint(null);
        return;
      }
      const text =
        target.dataset["hint"] ||
        target.getAttribute("title") ||
        target.getAttribute("aria-label") ||
        target.getAttribute("placeholder") ||
        (target.tagName === "INPUT"
          ? target instanceof HTMLInputElement
            ? target.labels?.[0]?.textContent
            : null
          : target.textContent);
      if (!text?.trim()) {
        setHint(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      timer = setTimeout(
        () =>
          setHint({
            text: text.trim().slice(0, 180),
            left: Math.max(12, Math.min(rect.left, window.innerWidth - 252)),
            top:
              rect.bottom + 46 < window.innerHeight ? rect.bottom + 8 : Math.max(12, rect.top - 50),
          }),
        600,
      );
    };
    const hide = () => {
      clearTimeout(timer);
      setHint(null);
    };
    document.addEventListener("pointerover", show);
    document.addEventListener("focusin", show);
    document.addEventListener("pointerout", hide);
    document.addEventListener("focusout", hide);
    document.addEventListener("scroll", hide, true);
    document.addEventListener("keydown", hide);
    return () => {
      hide();
      document.removeEventListener("pointerover", show);
      document.removeEventListener("focusin", show);
      document.removeEventListener("pointerout", hide);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("scroll", hide, true);
      document.removeEventListener("keydown", hide);
    };
  }, []);
  return hint ? (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[100] max-w-60 rounded-md border border-border bg-popover px-3 py-2 text-xs text-foreground shadow-[var(--shadow-float)]"
      style={{ left: hint.left, top: hint.top }}
    >
      {hint.text}
    </div>
  ) : null;
}
