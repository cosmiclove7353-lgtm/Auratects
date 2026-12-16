"use client";
import { asset, IS_PREVIEW, exportedFile } from "@/lib/asset";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { prefersReduced } from "@/lib/utils";

export type SheetExpand = {
  src: string;
  rect: { left: number; top: number; width: number; height: number };
};

type Ctx = { navigate: (href: string, expand?: SheetExpand) => void };
const TransitionCtx = createContext<Ctx>({ navigate: () => {} });
export const usePageTransition = () => useContext(TransitionCtx);

const COLS = 8;

/**
 * Architectural page transition:
 * - Default route changes use the 8-column architectural shutter.
 * - Clicking a project presentation sheet expands its architectural photograph smoothly
 *   from the sheet frame into the full-bleed hero of the project detail page.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const expandRoot = useRef<HTMLDivElement>(null);
  const expandMedia = useRef<HTMLDivElement>(null);
  const expandBackdrop = useRef<HTMLDivElement>(null);
  const expandShade = useRef<HTMLDivElement>(null);
  const [expandSrc, setExpandSrc] = useState<string>("");
  const mode = useRef<"shutter" | "expand">("shutter");
  const busy = useRef(false);
  const pending = useRef<string | null>(null);

  const reveal = useCallback(() => {
    if (mode.current === "expand") {
      const ex = expandRoot.current;
      if (!ex) {
        busy.current = false;
        return;
      }
      gsap.to(ex, {
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.out",
        onComplete: () => {
          busy.current = false;
          setExpandSrc("");
        },
      });
      return;
    }

    const el = root.current;
    if (!el) return;
    const cols = el.querySelectorAll(".pt__col");
    gsap.timeline({ onComplete: () => { busy.current = false; gsap.set(el, { visibility: "hidden" }); } })
      .to(el.querySelector(".pt__mark"), { autoAlpha: 0, duration: 0.25 })
      .to(cols, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.7, ease: "power3.inOut", stagger: 0.04 }, "<0.1");
  }, []);

  const navigate = useCallback(
    (href: string, expand?: SheetExpand) => {
      const target = href.split("#")[0] || "/";
      if (busy.current) return;
      const go = () => {
        if (!IS_PREVIEW) return router.push(href, { scroll: false });
        try { sessionStorage.setItem("aur-pt", "1"); } catch { /* ignore */ }
        window.location.assign(new URL(exportedFile(href), document.baseURI).href);
      };
      if (prefersReduced() || !root.current) return IS_PREVIEW ? go() : router.push(href);
      if (target === pathname && !href.includes("#")) return;

      busy.current = true;
      pending.current = target;

      if (expand && expandRoot.current && expandMedia.current && expandBackdrop.current && expandShade.current) {
        mode.current = "expand";
        setExpandSrc(expand.src);
        const ex = expandRoot.current;
        const box = expandMedia.current;
        const backdrop = expandBackdrop.current;
        const shade = expandShade.current;
        const { left, top, width, height } = expand.rect;

        gsap.set(ex, { autoAlpha: 1 });
        gsap.set(backdrop, { opacity: 0 });
        gsap.set(shade, { opacity: 0 });
        gsap.set(box, { left, top, width, height });

        gsap.timeline({ onComplete: go })
          .to(backdrop, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
          .to(box, {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
            duration: 0.7,
            ease: "expo.inOut",
          }, 0)
          .to(shade, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0.25);

        window.setTimeout(() => {
          if (busy.current && pending.current === pathname) reveal();
        }, 1800);
        return;
      }

      mode.current = "shutter";
      const cols = root.current.querySelectorAll(".pt__col");
      const tl = gsap.timeline({ onComplete: go });
      tl.set(root.current, { visibility: "visible" })
        .fromTo(cols, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.55, ease: "power3.inOut", stagger: 0.04 })
        .fromTo(root.current.querySelector(".pt__mark"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, "-=0.25");

      window.setTimeout(() => {
        if (busy.current && pending.current === pathname) reveal();
      }, 1600);
    },
    [router, pathname, reveal]
  );

  // Preview build: a hard navigation lands on a covered page, then opens it.
  useEffect(() => {
    let flagged = false;
    try { flagged = sessionStorage.getItem("aur-pt") === "1"; sessionStorage.removeItem("aur-pt"); } catch { /* ignore */ }
    if (!flagged || !root.current || prefersReduced()) return;
    mode.current = "shutter";
    busy.current = true;
    gsap.set(root.current, { visibility: "visible" });
    gsap.set(root.current.querySelectorAll(".pt__col"), { scaleY: 1 });
    gsap.set(root.current.querySelector(".pt__mark"), { autoAlpha: 1 });
    const id = window.setTimeout(reveal, 250);
    return () => window.clearTimeout(id);
  }, [reveal]);

  useEffect(() => {
    if (!busy.current) return;
    const id = window.setTimeout(reveal, mode.current === "expand" ? 120 : 180);
    return () => window.clearTimeout(id);
  }, [pathname, reveal]);

  return (
    <TransitionCtx.Provider value={{ navigate }}>
      {children}
      <div ref={root} className="pt" aria-hidden="true">
        {Array.from({ length: COLS }, (_, i) => (
          <div key={i} className="pt__col" />
        ))}
        <div className="pt__mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("brand/auratects-symbol-256.png")} alt="" width={96} height={71} />
          <span>Auratects</span>
        </div>
      </div>
      <div ref={expandRoot} className="pt-expand" aria-hidden="true">
        <div ref={expandBackdrop} className="pt-expand__backdrop" />
        <div ref={expandMedia} className="pt-expand__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {expandSrc && <img src={expandSrc} alt="" />}
          <div ref={expandShade} className="pt-expand__shade" />
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}
