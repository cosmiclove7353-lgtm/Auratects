"use client";
import type Lenis from "lenis";

let instance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (instance = l);
export const getLenis = () => instance;

/** Smoothly scroll to an element / selector / y position, with or without Lenis. */
export function scrollTo(target: string | number | HTMLElement, opts: { immediate?: boolean; offset?: number } = {}) {
  const lenis = instance;
  if (lenis) {
    lenis.resize(); // page height may have changed (route change, pins)
    if (typeof target !== "number") {
      const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      target = el.getBoundingClientRect().top + window.scrollY;
    }
    lenis.scrollTo(target, { immediate: opts.immediate, offset: opts.offset ?? 0, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  let y = 0;
  if (typeof target === "number") y = target;
  else {
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    y = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0);
  }
  window.scrollTo({ top: y, behavior: opts.immediate ? "auto" : "smooth" });
}
