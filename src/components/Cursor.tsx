"use client";

import { useEffect, useRef } from "react";
import { clamp, isTouch } from "@/lib/utils";

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const TRAIL_LIFE_MS = 420;
const MAX_POINTS = 72;
const MIN_SAMPLE_DIST = 1.4;
const HEAD_SMOOTHING_HZ = 28;
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select, [contenteditable="true"]';

/**
 * Architectural crosshair cursor paired with a lightweight Canvas drafting trail.
 * Pure imperative rAF + DOM/Canvas rendering (zero React re-renders on pointer movement).
 */
export default function Cursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crosshairRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isTouch()) return;

    const canvas = canvasRef.current;
    const crosshair = crosshairRef.current;
    if (!canvas || !crosshair) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touchMQ = window.matchMedia("(hover: none), (pointer: coarse)");

    let disposed = false;
    let enabled = !motionMQ.matches && !touchMQ.matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    let visible = false;
    let overTextInput = false;
    let initialized = false;

    let pointerX = 0;
    let pointerY = 0;
    let headX = 0;
    let headY = 0;
    let isDarkTheme = document.documentElement.dataset.theme === "dark";
    let themeBlend = isDarkTheme ? 1 : 0; // 0 = light section (charcoal), 1 = dark section (warm white)

    const trail: TrailPoint[] = [];
    let rafId = 0;
    let lastFrameTime = performance.now();

    const syncCanvasSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const applyCrosshairTransform = (x: number, y: number) => {
      crosshair.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
    };

    const setCrosshairVisibility = (show: boolean) => {
      const shouldShow = enabled && show && !overTextInput;
      crosshair.classList.toggle("is-visible", shouldShow);
    };

    const clearTrail = () => {
      trail.length = 0;
      ctx.clearRect(0, 0, viewW, viewH);
    };

    const syncEnablement = () => {
      enabled = !motionMQ.matches && !touchMQ.matches;
      if (enabled) {
        document.documentElement.classList.add("has-cursor");
      } else {
        document.documentElement.classList.remove("has-cursor");
        visible = false;
        initialized = false;
        setCrosshairVisibility(false);
        clearTrail();
      }
    };

    const ensureLoop = () => {
      if (!rafId && !disposed && enabled) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || !enabled) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      // Smooth color blend on theme change (including Philosophy Invert colour toggle)
      const targetBlend = isDarkTheme ? 1 : 0;
      if (Math.abs(targetBlend - themeBlend) > 0.002) {
        const colorStep = 1 - Math.exp(-10 * dt);
        themeBlend += (targetBlend - themeBlend) * colorStep;
      } else {
        themeBlend = targetBlend;
      }

      let settling = false;

      if (visible && initialized) {
        const dx = pointerX - headX;
        const dy = pointerY - headY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.05) {
          const follow = 1 - Math.exp(-HEAD_SMOOTHING_HZ * dt);
          headX += dx * follow;
          headY += dy * follow;
          settling = dist > 0.25;

          const last = trail[trail.length - 1];
          if (!last || Math.hypot(headX - last.x, headY - last.y) >= MIN_SAMPLE_DIST) {
            trail.push({ x: headX, y: headY, t: now });
            if (trail.length > MAX_POINTS) {
              trail.splice(0, trail.length - MAX_POINTS);
            }
          }
        } else {
          headX = pointerX;
          headY = pointerY;
        }
      }

      // Prune expired points cleanly by age
      const cutoff = now - TRAIL_LIFE_MS;
      while (trail.length > 0 && trail[0].t < cutoff) {
        trail.shift();
      }

      ctx.clearRect(0, 0, viewW, viewH);

      if (trail.length >= 2) {
        // Core stroke color: charcoal (#141412) <-> warm off-white (#F2EEE5)
        const coreR = Math.round(20 + (242 - 20) * themeBlend);
        const coreG = Math.round(20 + (238 - 20) * themeBlend);
        const coreB = Math.round(18 + (229 - 18) * themeBlend);
        // Subtle contrasting outline: white (#FFFFFF) on light <-> near-black (#0A0A09) on dark
        const outR = Math.round(255 + (10 - 255) * themeBlend);
        const outG = Math.round(255 + (10 - 255) * themeBlend);
        const outB = Math.round(255 + (9 - 255) * themeBlend);
        const baseMaxAlpha = 0.62 + 0.1 * themeBlend;

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Smooth C1 midpoint quadratic spline segments; outline drawn first so core sits cleanly on top
        const count = trail.length;
        const strokePass = (isOutline: boolean) => {
          for (let i = 1; i < count; i += 1) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const p2 = i + 1 < count ? trail[i + 1] : p1;

            const mx0 = i === 1 ? p0.x : (p0.x + p1.x) * 0.5;
            const my0 = i === 1 ? p0.y : (p0.y + p1.y) * 0.5;
            const mx1 = i === count - 1 ? p1.x : (p1.x + p2.x) * 0.5;
            const my1 = i === count - 1 ? p1.y : (p1.y + p2.y) * 0.5;

            const progress = i / (count - 1);
            const ageAlpha = clamp(1 - (now - p1.t) / TRAIL_LIFE_MS, 0, 1);
            const coreAlpha = baseMaxAlpha * Math.pow(progress, 1.35) * ageAlpha;
            if (coreAlpha <= 0.008) continue;

            const coreWidth = 0.55 + 1.0 * Math.pow(progress, 0.8);
            const alpha = isOutline ? Math.min(0.68, coreAlpha * 0.78) : coreAlpha;

            ctx.strokeStyle = isOutline
              ? `rgba(${outR}, ${outG}, ${outB}, ${alpha.toFixed(3)})`
              : `rgba(${coreR}, ${coreG}, ${coreB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = isOutline ? coreWidth + 1.35 : coreWidth;
            ctx.beginPath();
            ctx.moveTo(mx0, my0);
            ctx.quadraticCurveTo(p1.x, p1.y, mx1, my1);
            ctx.stroke();
          }
        };

        strokePass(true);
        strokePass(false);
      }

      if (trail.length > 0 || settling || Math.abs(targetBlend - themeBlend) > 0.002) {
        ensureLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!enabled || e.pointerType === "touch") return;

      pointerX = e.clientX;
      pointerY = e.clientY;

      const target = e.target as Element | null;
      const nextText = Boolean(target?.closest?.(TEXT_INPUT_SELECTOR));
      if (nextText !== overTextInput) {
        overTextInput = nextText;
      }

      if (!initialized) {
        headX = pointerX;
        headY = pointerY;
        initialized = true;
        trail.length = 0;
        trail.push({ x: pointerX, y: pointerY, t: performance.now() });
      }

      visible = true;
      applyCrosshairTransform(pointerX, pointerY);
      setCrosshairVisibility(true);
      ensureLoop();
    };

    const onPointerOutWindow = (e: MouseEvent) => {
      if (e.relatedTarget !== null) return;
      visible = false;
      initialized = false;
      setCrosshairVisibility(false);
    };

    const onWindowBlur = () => {
      visible = false;
      initialized = false;
      setCrosshairVisibility(false);
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.dataset.theme === "dark";
      if (nextDark !== isDarkTheme) {
        isDarkTheme = nextDark;
        ensureLoop();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    syncCanvasSize();
    syncEnablement();

    window.addEventListener("resize", syncCanvasSize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseout", onPointerOutWindow, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    motionMQ.addEventListener("change", syncEnablement);
    touchMQ.addEventListener("change", syncEnablement);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-cursor");
      themeObserver.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseout", onPointerOutWindow);
      window.removeEventListener("blur", onWindowBlur);
      motionMQ.removeEventListener("change", syncEnablement);
      touchMQ.removeEventListener("change", syncEnablement);
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <canvas ref={canvasRef} className="cursor__canvas" />
      <div ref={crosshairRef} className="cursor__crosshair">
        <svg
          width="25"
          height="25"
          viewBox="0 0 25 25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle contrasting halo drawn behind the crosshair so strokes stay legible across mixed photos */}
          <g className="cursor__crosshair-outline" strokeWidth="1.6" strokeLinejoin="miter">
            <rect x="11.3" y="1.4" width="2.4" height="7.2" />
            <rect x="11.3" y="16.4" width="2.4" height="7.2" />
            <rect x="1.4" y="11.3" width="7.2" height="2.4" />
            <rect x="16.4" y="11.3" width="7.2" height="2.4" />
            <rect x="11.3" y="11.3" width="2.4" height="2.4" />
          </g>
          <g fill="currentColor">
            {/* Top stroke */}
            <rect x="11.3" y="1.4" width="2.4" height="7.2" />
            {/* Bottom stroke */}
            <rect x="11.3" y="16.4" width="2.4" height="7.2" />
            {/* Left stroke */}
            <rect x="1.4" y="11.3" width="7.2" height="2.4" />
            {/* Right stroke */}
            <rect x="16.4" y="11.3" width="7.2" height="2.4" />
            {/* Center architectural datum square */}
            <rect x="11.3" y="11.3" width="2.4" height="2.4" />
          </g>
        </svg>
      </div>
    </div>
  );
}
