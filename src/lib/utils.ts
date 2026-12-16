export const pad2 = (n: number) => String(n).padStart(2, "0");
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const isTouch = () => typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;
export const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scale an element's font-size so its text fills its parent width exactly. */
export function fitText(el: HTMLElement, max = 1000) {
  const parent = el.parentElement;
  if (!parent) return;
  el.style.fontSize = "100px";
  const w = el.scrollWidth;
  const target = parent.clientWidth;
  if (!w) return;
  el.style.fontSize = Math.min(max, (100 * target) / w) + "px";
}
