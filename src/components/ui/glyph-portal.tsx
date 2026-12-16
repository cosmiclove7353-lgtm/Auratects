"use client";

/*
 * Glyph Portal © 2026 Christian Katzmann. MIT.
 * Origin: UsefulPortal.astro on https://ktzm.dk → UsefulPortal.tsx → ClarityPortal.tsx.
 * A scroll-driven camera through live type.
 * Keep this notice with copies.
 */

import { useEffect, useId, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

export interface GlyphPortalProps {
  /** Project title rendered into the SVG portal mask (supports multi-word & multi-line wrapping). */
  title: string;
  /** Optional preferred glyph character inside the final word (fallback selects prominent solid glyph). */
  targetChar?: string;
  /** Selector (within this section) of the DOM hero title element for exact 1:1 initial size & line sync. */
  heroTitleSelector?: string;
  /** Selector of hero chrome bars (top nav link, metadata row) to fade cleanly on scroll start. */
  heroChromeSelector?: string;
  /** Selector of the hero background photograph element for subtle camera push while remaining visible. */
  heroBackdropSelector?: string;
  /** Scroll distance in `100svh` units while the stage stays pinned (default: 3.3). */
  scrollLength?: number;
  /** Opening full-bleed hero layer (architectural photo remains visible behind the zooming typography). */
  hero: ReactNode;
  /** Callback when the expanding white letter dominates the viewport ("light") or returns ("dark"). */
  onThemeChange?: (theme: "light" | "dark") => void;
  /** Callback fired once the expanding letter fills all four corners and reveals the overview behind it. */
  onEnterDestination?: () => void;
  /** Optional className applied to the outer scroll section. */
  className?: string;
  /** Additional attributes forwarded onto the outer `<section>` element. */
  sectionProps?: HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | undefined>;
}

const MAX_DISTANCE = 1e9;
const TARGET_PX = 360;
const SCALE_CAP = 5;
const SCALE_FLOOR = 1.6;
const SAFETY_MARGIN = 1.18;

interface GlyphTarget {
  x: number;
  y: number;
  r: number;
  startScale: number;
  endScale: number;
  startVx: number;
  startVy: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Rasterizes the SVG glyph `<text>` lines at matching glyph positions onto an offscreen canvas,
 * then computes the 2D Euclidean distance transform over the chosen glyph region (preferring the
 * prominent solid glyph in the final word) to return `{ x, y, r }` in SVG user coordinates.
 */
function findInteriorTarget(
  glyph: SVGTextElement,
  box: DOMRect,
  searchRect: { x0: number; y0: number; x1: number; y1: number },
): { x: number; y: number; r: number } | null {
  const scale = clamp(TARGET_PX / Math.max(box.width, box.height, 1), SCALE_FLOOR, SCALE_CAP);
  const w = Math.max(4, Math.ceil(box.width * scale) + 4);
  const h = Math.max(4, Math.ceil(box.height * scale) + 4);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const cs = getComputedStyle(glyph);
  ctx.fillStyle = "#000";
  ctx.textBaseline = "alphabetic";
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${100 * scale}px ${cs.fontFamily}`;

  const text = glyph.textContent ?? "";
  const totalChars = glyph.getNumberOfChars();
  let drewCharByChar = false;

  if (totalChars > 0) {
    try {
      for (let i = 0; i < totalChars; i += 1) {
        const ch = text[i];
        if (!ch || ch === "\n" || /\s/.test(ch)) continue;
        const pos = glyph.getStartPositionOfChar(i);
        ctx.fillText(ch, (pos.x - box.x) * scale + 2, (pos.y - box.y) * scale + 2);
        drewCharByChar = true;
      }
    } catch {
      drewCharByChar = false;
    }
  }

  if (!drewCharByChar) {
    const lineHeightRatio = 0.86;
    const rawLines = text.split("\n");
    rawLines.forEach((line, idx) => {
      ctx.fillText(line, -box.x * scale + 2, (-box.y + idx * 100 * lineHeightRatio) * scale + 2);
    });
  }

  const px = ctx.getImageData(0, 0, w, h).data;
  const n = w * h;
  const d = new Float32Array(n);
  for (let i = 0; i < n; i += 1) d[i] = px[i * 4 + 3] > 128 ? MAX_DISTANCE : 0;

  const size = Math.max(w, h);
  const v = new Int32Array(size);
  const z = new Float32Array(size + 1);
  const f = new Float32Array(size);

  const dt1d = (len: number, at: (k: number) => number, put: (k: number, val: number) => void) => {
    for (let k = 0; k < len; k += 1) f[k] = at(k);
    let m = 0;
    v[0] = 0;
    z[0] = -MAX_DISTANCE;
    z[1] = MAX_DISTANCE;
    for (let q = 1; q < len; q += 1) {
      let s = ((f[q] + q * q) - (f[v[m]] + v[m] * v[m])) / (2 * (q - v[m]));
      while (m > 0 && s <= z[m]) {
        m -= 1;
        s = ((f[q] + q * q) - (f[v[m]] + v[m] * v[m])) / (2 * (q - v[m]));
      }
      m += 1;
      v[m] = q;
      z[m] = s;
      z[m + 1] = MAX_DISTANCE;
    }
    m = 0;
    for (let q = 0; q < len; q += 1) {
      while (z[m + 1] < q) m += 1;
      const dx = q - v[m];
      put(q, dx * dx + f[v[m]]);
    }
  };

  for (let y = 0; y < h; y += 1) {
    const o = y * w;
    dt1d(w, (x) => d[o + x], (x, val) => { d[o + x] = val; });
  }
  for (let x = 0; x < w; x += 1) {
    dt1d(h, (y) => d[y * w + x], (y, val) => { d[y * w + x] = val; });
  }

  const colMin = clamp(Math.floor((searchRect.x0 - box.x) * scale + 2), 0, w - 1);
  const colMax = clamp(Math.ceil((searchRect.x1 - box.x) * scale + 2), 0, w - 1);
  const rowMin = clamp(Math.floor((searchRect.y0 - box.y) * scale + 2), 0, h - 1);
  const rowMax = clamp(Math.ceil((searchRect.y1 - box.y) * scale + 2), 0, h - 1);

  let bestIdx = -1;
  let bestVal = 0;
  for (let y = rowMin; y <= rowMax; y += 1) {
    const rowOff = y * w;
    for (let x = colMin; x <= colMax; x += 1) {
      const val = d[rowOff + x];
      if (val > bestVal) {
        bestVal = val;
        bestIdx = rowOff + x;
      }
    }
  }

  if (bestIdx < 0 || bestVal < 4) {
    for (let i = 0; i < n; i += 1) {
      if (d[i] > bestVal) {
        bestVal = d[i];
        bestIdx = i;
      }
    }
  }

  if (bestIdx < 0 || bestVal <= 0) return null;
  const cx = bestIdx % w;
  const cy = (bestIdx - cx) / w;
  return {
    x: (cx - 2) / scale + box.x,
    y: (cy - 2) / scale + box.y,
    r: Math.sqrt(bestVal) / scale,
  };
}

/** Reconstructs wrapped lines using canonical `title` words so SplitText DOM wrappers never strip word spaces. */
function mapLinesToOriginalWords(title: string, lineNodes: HTMLElement[]): string[] {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1 || lineNodes.length <= 1) return [title.trim()];

  let cursor = 0;
  const out: string[] = [];
  for (let i = 0; i < lineNodes.length; i += 1) {
    if (i === lineNodes.length - 1) {
      const rest = words.slice(cursor).join(" ");
      if (rest) out.push(rest);
      break;
    }
    const nonSpaceLen = (lineNodes[i].textContent || "").replace(/\s+/g, "").length;
    const lineWords: string[] = [];
    let acc = 0;
    while (cursor < words.length) {
      const w = words[cursor];
      if (lineWords.length === 0 || acc + w.length <= nonSpaceLen) {
        lineWords.push(w);
        acc += w.length;
        cursor += 1;
        if (acc >= nonSpaceLen) break;
      } else {
        break;
      }
    }
    if (lineWords.length > 0) out.push(lineWords.join(" "));
  }
  return out.length > 0 ? out : [title.trim()];
}

/** Wraps multi-word titles when a DOM SplitText line breakdown isn't already available. */
function wrapWordsCanvas(text: string, maxWidth: number, cs: CSSStyleDeclaration): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1 || maxWidth <= 0) return [text];
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return [text];
  probe.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  if ("letterSpacing" in probe) {
    (probe as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing || "0px";
  }
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (probe.measureText(candidate).width <= maxWidth + 2) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function GlyphPortal({
  title,
  targetChar,
  heroTitleSelector = ".pj__title",
  heroChromeSelector = "[data-gp-chrome]",
  heroBackdropSelector = ".pj__hero-media",
  scrollLength = 3.3,
  hero,
  onThemeChange,
  onEnterDestination,
  className,
  sectionProps,
}: GlyphPortalProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `gp-clip-${uid}`;

  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const clipRef = useRef<SVGClipPathElement>(null);
  const glyphRef = useRef<SVGTextElement>(null);

  const onThemeChangeRef = useRef(onThemeChange);
  const onEnterDestRef = useRef(onEnterDestination);
  useEffect(() => {
    onThemeChangeRef.current = onThemeChange;
    onEnterDestRef.current = onEnterDestination;
  }, [onThemeChange, onEnterDestination]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    const front = frontRef.current;
    const field = fieldRef.current;
    const svg = svgRef.current;
    const clip = clipRef.current;
    const glyph = glyphRef.current;
    if (!root || !pin || !front || !field || !svg || !clip || !glyph) return;

    const SVG_NS = "http://www.w3.org/2000/svg";
    let cancelled = false;
    let raf = 0;
    let active = true;
    let layout: GlyphTarget | null = null;
    let viewW = 1440;
    let viewH = 900;
    let lastLinesKey = "";
    let lastUnclipped = false;
    let lastTheme: "light" | "dark" | null = null;
    let destTriggered = false;

    const motionMQ = matchMedia("(prefers-reduced-motion: reduce)");

    const setTspans = (el: SVGTextElement, lines: string[], lineAdv: number) => {
      while (el.firstChild) el.removeChild(el.firstChild);
      lines.forEach((line, i) => {
        const tspan = document.createElementNS(SVG_NS, "tspan");
        tspan.setAttribute("x", "0");
        if (i > 0) tspan.setAttribute("dy", String(lineAdv));
        tspan.textContent = line;
        el.appendChild(tspan);
      });
    };

    const syncTypographyAndMeasure = () => {
      if (cancelled) return;
      const pinRect = pin.getBoundingClientRect();
      viewW = Math.max(1, pinRect.width);
      viewH = Math.max(1, pinRect.height);

      svg.setAttribute("viewBox", `0 0 ${viewW} ${viewH}`);

      const heroTitleEl = root.querySelector<HTMLElement>(heroTitleSelector);
      let startScale = Math.max(0.52, Math.min(1.9, (viewW * 0.1) / 100));
      let lines: string[] = [title];
      let lineAdv = 86;
      let startLeft = viewW * 0.08;
      let startBaselineY = viewH * 0.72;
      let fontStyle = "normal";
      let fontWeight = "500";
      let fontFamily = "sans-serif";
      let letterSpacingSvg = "-7px";
      let wordSpacingSvg = "0px";
      let fontKerning = "auto";
      let fontVariantLigatures = "normal";
      let textRendering = "optimizeLegibility";

      if (heroTitleEl) {
        const cs = getComputedStyle(heroTitleEl);
        const fontPx = parseFloat(cs.fontSize) || 100;
        const lineHeightPx = parseFloat(cs.lineHeight) || fontPx * 0.86;
        startScale = fontPx / 100;
        lineAdv = (lineHeightPx / fontPx) * 100;
        fontStyle = cs.fontStyle || "normal";
        fontWeight = cs.fontWeight || "500";
        fontFamily = cs.fontFamily || "sans-serif";

        const lsPx = cs.letterSpacing && cs.letterSpacing !== "normal" ? parseFloat(cs.letterSpacing) : -0.07 * fontPx;
        const wsPx = cs.wordSpacing && cs.wordSpacing !== "normal" ? parseFloat(cs.wordSpacing) : 0;
        letterSpacingSvg = `${((Number.isFinite(lsPx) ? lsPx : -0.07 * fontPx) / fontPx * 100).toFixed(4)}px`;
        wordSpacingSvg = `${((Number.isFinite(wsPx) ? wsPx : 0) / fontPx * 100).toFixed(4)}px`;
        fontKerning = cs.fontKerning || "auto";
        fontVariantLigatures = cs.fontVariantLigatures || "normal";
        textRendering = cs.textRendering || "optimizeLegibility";

        const lineNodes = Array.from(heroTitleEl.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement && ((c.textContent || "").trim().length > 0),
        );
        if (lineNodes.length > 0) {
          lines = mapLinesToOriginalWords(title, lineNodes);
        } else {
          lines = wrapWordsCanvas(title, heroTitleEl.clientWidth, cs);
        }

        const titleRect = heroTitleEl.getBoundingClientRect();
        startLeft = titleRect.left - pinRect.left;

        const probe = document.createElement("canvas").getContext("2d");
        let ascent = fontPx * 0.78;
        if (probe) {
          probe.font = `${fontStyle} ${fontWeight} ${fontPx}px ${fontFamily}`;
          const m = probe.measureText("Hg");
          if (m.fontBoundingBoxAscent) {
            ascent = m.fontBoundingBoxAscent;
          } else if (m.actualBoundingBoxAscent) {
            ascent = m.actualBoundingBoxAscent;
          }
        }
        const halfLeading = (lineHeightPx - fontPx) / 2;
        startBaselineY = titleRect.top - pinRect.top + halfLeading + ascent + fontPx * 0.095;
      }

      const key = `${lines.join("|")}::${lineAdv.toFixed(2)}::${fontFamily}::${fontWeight}::${letterSpacingSvg}::${wordSpacingSvg}`;
      glyph.style.fontStyle = fontStyle;
      glyph.style.fontWeight = fontWeight;
      glyph.style.fontFamily = fontFamily;
      glyph.style.letterSpacing = letterSpacingSvg;
      glyph.style.wordSpacing = wordSpacingSvg;
      glyph.style.fontKerning = fontKerning;
      glyph.style.fontVariantLigatures = fontVariantLigatures;
      glyph.style.textRendering = textRendering;
      glyph.style.whiteSpace = "pre";
      if (key !== lastLinesKey) {
        setTspans(glyph, lines, lineAdv);
        lastLinesKey = key;
      }

      clip.removeAttribute("transform");
      glyph.removeAttribute("transform");

      const bbox = glyph.getBBox();
      if (bbox.width <= 0 || bbox.height <= 0) return;

      const prevLinesLen = lines.slice(0, -1).join("").length;
      const lastLineText = lines[lines.length - 1] ?? "";
      const lastWordMatch = /\S+$/.exec(lastLineText.trimEnd());
      const lastWordStart = prevLinesLen + (lastWordMatch ? lastWordMatch.index : 0);
      const joined = glyph.textContent ?? "";
      const lastWordEnd = Math.max(lastWordStart, joined.length - 1);

      let chosenStart = lastWordStart;
      let chosenEnd = lastWordEnd;
      if (targetChar && targetChar.length > 0) {
        const idxInLast = joined.slice(lastWordStart).indexOf(targetChar);
        if (idxInLast >= 0) {
          chosenStart = lastWordStart + idxInLast;
          chosenEnd = chosenStart;
        }
      } else {
        const firstLastChar = joined[lastWordStart];
        if (firstLastChar && /[A-Z]/.test(firstLastChar)) {
          chosenStart = lastWordStart;
          chosenEnd = lastWordStart;
        }
      }

      let searchRect = { x0: bbox.x, y0: bbox.y, x1: bbox.x + bbox.width, y1: bbox.y + bbox.height };
      try {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        const count = glyph.getNumberOfChars();
        for (let i = chosenStart; i <= Math.min(chosenEnd, count - 1); i += 1) {
          const ch = joined[i];
          if (!ch || /\s/.test(ch)) continue;
          const r = glyph.getExtentOfChar(i);
          if (r.width > 0 && r.height > 0) {
            minX = Math.min(minX, r.x);
            minY = Math.min(minY, r.y);
            maxX = Math.max(maxX, r.x + r.width);
            maxY = Math.max(maxY, r.y + r.height);
          }
        }
        if (Number.isFinite(minX) && maxX > minX && maxY > minY) {
          searchRect = { x0: minX, y0: minY, x1: maxX, y1: maxY };
        }
      } catch {
        // Fallback to full bbox search
      }

      const target = findInteriorTarget(glyph, bbox, searchRect);
      if (!target) return;

      const endScale = (Math.hypot(viewW, viewH) / 2 / target.r) * SAFETY_MARGIN;
      const startVx = startLeft + target.x * startScale;
      const startVy = startBaselineY + target.y * startScale;

      layout = {
        x: target.x,
        y: target.y,
        r: target.r,
        startScale,
        endScale,
        startVx,
        startVy,
      };
    };

    const draw = () => {
      raf = 0;
      if (!layout) return;

      const heroTitleEl = root.querySelector<HTMLElement>(heroTitleSelector);
      const chromeEls = Array.from(root.querySelectorAll<HTMLElement>(heroChromeSelector));
      const backdropEl = root.querySelector<HTMLElement>(heroBackdropSelector);

      if (motionMQ.matches) {
        pin.style.position = "relative";
        pin.style.height = "100svh";
        pin.style.opacity = "1";
        pin.style.pointerEvents = "auto";
        if (heroTitleEl) heroTitleEl.style.opacity = "1";
        chromeEls.forEach((el) => {
          el.style.opacity = "1";
          el.style.pointerEvents = "auto";
        });
        if (backdropEl) backdropEl.style.transform = "";
        field.style.opacity = "0";
        field.style.clipPath = "none";
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const total = root.offsetHeight - viewH;
      const p = total > 0 ? clamp(-rootRect.top / total, 0, 1) : 0;

      // Keep hero photo stationary and visible behind the enlarging solid letters
      if (backdropEl) {
        backdropEl.style.transform = `scale(${(1 + 0.04 * smooth(0.05, 0.9, p)).toFixed(4)})`;
      }

      // Fade hero top/bottom metadata chrome across 0..12%
      const chromeFade = 1 - smooth(0.01, 0.12, p);
      chromeEls.forEach((el) => {
        el.style.opacity = chromeFade.toFixed(4);
        el.style.pointerEvents = chromeFade > 0.08 ? "auto" : "none";
      });

      const applyClipXform = (vx: number, vy: number, scale: number, rollDeg: number) => {
        const rad = (rollDeg * Math.PI) / 180;
        const dx = vx / scale;
        const dy = vy / scale;
        clip.setAttribute("transform", `scale(${scale.toFixed(5)}) rotate(${rollDeg.toFixed(3)})`);
        const gx = Math.cos(rad) * dx + Math.sin(rad) * dy - layout!.x;
        const gy = -Math.sin(rad) * dx + Math.cos(rad) * dy - layout!.y;
        glyph.setAttribute("transform", `translate(${gx.toFixed(3)} ${gy.toFixed(3)})`);
      };

      // Stage 0–4%: Exact original DOM SplitText hero title
      if (p <= 0.002) {
        pin.style.opacity = "1";
        pin.style.pointerEvents = "auto";
        if (heroTitleEl) heroTitleEl.style.opacity = "1";
        field.style.opacity = "0";
        if (lastUnclipped) {
          field.style.clipPath = `url(#${clipId})`;
          lastUnclipped = false;
        }
        applyClipXform(layout.startVx, layout.startVy, layout.startScale, 0);
        if (lastTheme !== "dark") {
          lastTheme = "dark";
          onThemeChangeRef.current?.("dark");
        }
        return;
      }

      // Seamless handoff into solid SVG clipped typography
      if (heroTitleEl) {
        heroTitleEl.style.opacity = "0";
      }
      field.style.opacity = "1";

      // Solid white (#f3f2ee) blends subtly into Overview pale ivory (#f6f4ef) late in the zoom
      const colorMix = smooth(0.5, 0.9, p);
      const r = Math.round(243 + (246 - 243) * colorMix);
      const gr = Math.round(242 + (244 - 242) * colorMix);
      const b = Math.round(238 + (239 - 238) * colorMix);
      field.style.backgroundColor = `rgb(${r}, ${gr}, ${b})`;

      // Switch page chrome theme cleanly once enlarged letter dominates viewport
      const nextTheme: "light" | "dark" = p >= 0.78 ? "light" : "dark";
      if (nextTheme !== lastTheme) {
        lastTheme = nextTheme;
        onThemeChangeRef.current?.(nextTheme);
      }

      // Zoom progression matching 10–35% enlarge, 35–65% enter, 65–85% fill, 85–95% complete (t = 1 at p = 0.90)
      const t = clamp((p - 0.04) / 0.86, 0, 1);

      if (t >= 1) {
        if (!lastUnclipped) {
          field.style.clipPath = "none";
          lastUnclipped = true;
        }
        // Only reveal Overview strictly AFTER letter fills all 4 corners (p = 0.91..0.95)
        const pinFade = 1 - smooth(0.91, 0.95, p);
        pin.style.opacity = pinFade.toFixed(4);
        pin.style.pointerEvents = pinFade > 0.15 ? "auto" : "none";

        if (p >= 0.95 && !destTriggered) {
          destTriggered = true;
          onEnterDestRef.current?.();
        }
        return;
      }

      pin.style.opacity = "1";
      pin.style.pointerEvents = "auto";

      if (lastUnclipped) {
        field.style.clipPath = `url(#${clipId})`;
        lastUnclipped = false;
      } else if (!field.style.clipPath || field.style.clipPath === "none") {
        field.style.clipPath = `url(#${clipId})`;
      }

      // Smooth power progression: 10–35% enlarges title, 35–65% approaches letter, 65–85% monumental stroke, 85–95% full 4-corner coverage
      const eased = Math.pow(t, 1.85);
      const sc = Math.exp(
        Math.log(layout.startScale) +
          (Math.log(layout.endScale) - Math.log(layout.startScale)) * eased,
      );
      const centerU = smooth(0.18, 0.72, t);
      const vx = layout.startVx + (viewW * 0.5 - layout.startVx) * centerU;
      const vy = layout.startVy + (viewH * 0.5 - layout.startVy) * centerU;
      const rot = -4 * smooth(0.06, 0.5, t) * (1 - smooth(0.62, 0.92, t));

      applyClipXform(vx, vy, sc, rot);
    };

    const queueDraw = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const startSync = () => {
      syncTypographyAndMeasure();
      draw();
    };

    document.fonts.ready.then(() => {
      if (!cancelled) startSync();
    });
    const tSplitSync = window.setTimeout(startSync, 180);
    const tLateSync = window.setTimeout(startSync, 500);

    const onScroll = () => {
      if (active) queueDraw();
    };

    const ro = new ResizeObserver(() => {
      syncTypographyAndMeasure();
      queueDraw();
    });
    ro.observe(pin);

    const io = new IntersectionObserver(
      (entries) => {
        active = entries[0]?.isIntersecting ?? false;
        if (active) queueDraw();
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(root);

    const onMotionChange = () => queueDraw();
    motionMQ.addEventListener("change", onMotionChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncTypographyAndMeasure, { passive: true });

    startSync();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(tSplitSync);
      window.clearTimeout(tLateSync);
      ro.disconnect();
      io.disconnect();
      motionMQ.removeEventListener("change", onMotionChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncTypographyAndMeasure);
    };
  }, [title, targetChar, heroTitleSelector, heroChromeSelector, heroBackdropSelector, clipId]);

  useEffect(() => {
    const field = fieldRef.current;
    if (field) {
      field.style.clipPath = `url(#${clipId})`;
    }
  }, [clipId]);

  return (
    <section
      ref={rootRef}
      {...sectionProps}
      className={["gp-stage", className].filter(Boolean).join(" ")}
      style={{ height: `${scrollLength * 100}svh` }}
    >
      {/* Hero theme sentinel ending before Overview enters at 210svh */}
      <div className="pj__theme-hero-sentinel" data-theme="dark" data-chapter="works" aria-hidden="true" />

      <div ref={pinRef} className="gp-pin">
        <div ref={frontRef} className="gp-front">
          {hero}
        </div>

        <div ref={fieldRef} className="gp-field" style={{ clipPath: `url(#${clipId})` }} aria-hidden="true" />

        <svg ref={svgRef} className="gp-clip-svg" aria-hidden="true" focusable="false">
          <defs>
            <clipPath ref={clipRef} id={clipId} clipPathUnits="userSpaceOnUse">
              <text ref={glyphRef} x={0} y={0} fontSize={100}>
                {title}
              </text>
            </clipPath>
          </defs>
        </svg>
      </div>
    </section>
  );
}
