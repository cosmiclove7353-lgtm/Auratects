"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText, useGSAP);
  gsap.defaults({ ease: "power3.out" });
  // Mobile browser chrome and orientation changes alter the usable viewport.
  // Ignoring those resizes leaves pinned scenes with stale desktop-sized spacers.
  ScrollTrigger.config({ ignoreMobileResize: false });
}

export { gsap, ScrollTrigger, Flip, SplitText, useGSAP };

/** Media query used everywhere to gate motion. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const REDUCED = "(prefers-reduced-motion: reduce)";
