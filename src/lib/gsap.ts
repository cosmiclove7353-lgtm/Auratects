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
  // Mobile keyboards and browser chrome resize the visual viewport without a
  // layout change. Refreshing a preceding pinned section for those events can
  // restore its scroll position over the active Contact form.
  ScrollTrigger.config({ ignoreMobileResize: window.matchMedia("(max-width: 767px)").matches });
}

export { gsap, ScrollTrigger, Flip, SplitText, useGSAP };

/** Media query used everywhere to gate motion. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const REDUCED = "(prefers-reduced-motion: reduce)";
