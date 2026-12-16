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
    const touch = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 1024px)");
    if (prefersReduced() || touch.matches) {
      // Configure ScrollTrigger after its core initializes so GSAP's own resize
      // listener (and 25% ignoreMobileResize threshold) cannot fire on keyboard open.
      ScrollTrigger.config({
        ignoreMobileResize: true,
        autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
      });
      // Do not refresh pinned ScrollTriggers when the mobile keyboard or browser
      // chrome changes only viewport height. Only refresh on genuine layout-width
      // changes or orientation changes, and never while typing in Contact.
      let lastWidth = window.innerWidth;
      let timer = 0;
      const scheduleRefresh = (forceWidth = false) => {
        if (document.activeElement?.closest("#contact")) return;
        if (!forceWidth && window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        window.clearTimeout(timer);
        timer = window.setTimeout(refresh, 120);
      };
      const onResize = () => scheduleRefresh(false);
      const onOrientationChange = () => scheduleRefresh(true);
      window.addEventListener("resize", onResize);
      window.addEventListener("orientationchange", onOrientationChange);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("load", refresh);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onOrientationChange);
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
