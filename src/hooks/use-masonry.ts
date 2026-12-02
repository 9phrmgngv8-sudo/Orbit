import { useCallback, useRef } from "react";

/** Callback ref that packs grid items tightly: each item spans as many 1px rows as its content needs. */
export function useMasonry() {
  const cleanup = useRef<(() => void) | null>(null);
  return useCallback((grid: HTMLElement | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!grid || typeof ResizeObserver === "undefined") return;
    const layout = () => {
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      for (const item of Array.from(grid.children) as HTMLElement[]) {
        let h = 0;
        for (const child of Array.from(item.children)) h += child.getBoundingClientRect().height;
        item.style.gridRowEnd = `span ${Math.max(1, Math.ceil(h + gap))}`;
      }
      // Until this runs (server-rendered HTML, slow hydration) the grid uses normal rows so cards never stack on top of each other.
      grid.dataset["masonryReady"] = "true";
    };
    const ro = new ResizeObserver(layout);
    const observeAll = () => {
      ro.disconnect();
      for (const item of Array.from(grid.children)) for (const c of Array.from(item.children)) ro.observe(c);
      layout();
    };
    const mo = new MutationObserver(observeAll);
    mo.observe(grid, { childList: true, subtree: true });
    observeAll();
    cleanup.current = () => { ro.disconnect(); mo.disconnect(); };
  }, []);
}
