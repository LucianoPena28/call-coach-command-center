/** Pages overlap by a line so viewport boundaries do not hide text. */
export function panelPageMetrics(scrollHeight: number, viewportHeight: number, scrollTop: number) {
  const stride = Math.max(1, viewportHeight - 32);
  const maximum = Math.max(0, scrollHeight - viewportHeight);
  const pages = Math.max(1, Math.ceil(maximum / stride) + 1);
  const page =
    scrollTop >= maximum - 1 ? pages - 1 : Math.min(pages - 1, Math.round(scrollTop / stride));
  return { stride, maximum, pages, page };
}
export function panelPageOffset(page: number, metrics: ReturnType<typeof panelPageMetrics>) {
  return Math.min(metrics.maximum, Math.max(0, Math.min(metrics.pages - 1, page)) * metrics.stride);
}
