"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText, useGSAP);
  gsap.defaults({ ease: "power3.out" });
  // Mobile keyboards shrink innerHeight by >25%, bypassing GSAP's ignoreMobileResize
  // threshold and triggering a ScrollTrigger.refresh() that collapses preceding pin spacers.
  // On touch devices, disable automatic resize refreshes and let SmoothScroll refresh only
  // on genuine width or orientation changes.
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 1024px)").matches;
  ScrollTrigger.config({
    ignoreMobileResize: true,
    ...(isTouch ? { autoRefreshEvents: "visibilitychange,DOMContentLoaded,load" } : {}),
  });
}

export { gsap, ScrollTrigger, Flip, SplitText, useGSAP };

/** Media query used everywhere to gate motion. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const REDUCED = "(prefers-reduced-motion: reduce)";
