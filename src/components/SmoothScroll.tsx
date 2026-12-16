"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis, getLenis, scrollTo } from "@/lib/scroll";
import { prefersReduced } from "@/lib/utils";

/** Lenis smooth scrolling wired into GSAP's ticker so ScrollTrigger stays in perfect sync. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    // Native scrolling is more reliable for touch + ScrollTrigger pinning. Lenis
    // remains enabled for fine-pointer desktop devices where its interpolation is useful.
    const touch = window.matchMedia("(hover: none), (pointer: coarse)");
    const mobile = window.matchMedia("(max-width: 767px)");
    if (prefersReduced() || touch.matches) {
      // Do not refresh pinned ScrollTriggers when the mobile keyboard or browser
      // chrome changes the visual viewport. An orientation change is a genuine
      // layout change and remains safe to refresh after it has settled.
      const onOrientationChange = () => window.setTimeout(refresh, 80);
      if (mobile.matches) {
        window.addEventListener("orientationchange", onOrientationChange);
      } else {
        // Preserve the existing tablet refresh behavior.
        window.visualViewport?.addEventListener("resize", onOrientationChange);
        window.addEventListener("orientationchange", onOrientationChange);
      }
      return () => {
        window.removeEventListener("load", refresh);
        if (mobile.matches) {
          window.removeEventListener("orientationchange", onOrientationChange);
        } else {
          window.visualViewport?.removeEventListener("resize", onOrientationChange);
          window.removeEventListener("orientationchange", onOrientationChange);
        }
      };
    }

    const lenis = new Lenis({ lerp: 0.095, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.2 });
    setLenis(lenis);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Reset scroll on route change (and honour #hash targets).
  useEffect(() => {
    const hash = window.location.hash;
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      getLenis()?.resize();
      if (hash && hash.length > 1) {
        const el = document.querySelector(hash);
        if (el) scrollTo(el as HTMLElement, { immediate: true });
      }
    }, 200);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
