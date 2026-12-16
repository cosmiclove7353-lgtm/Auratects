"use client";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { IS_PREVIEW } from "@/lib/asset";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navItems, chapters, site } from "@/data/site";
import { store, useStore } from "@/lib/store";
import { scrollTo } from "@/lib/scroll";
import { usePageTransition } from "./PageTransition";
import gsap from "gsap";
import { pad2 } from "@/lib/utils";
import ScribbleLoopNav from "./ui/ScribbleLoopNav";

export function useGo() {
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  return (id: string) => {
    store.set({ menuOpen: false });
    if (pathname === "/") {
      if (id === "intro") scrollTo(0);
      else scrollTo(`#${id}`);
    } else navigate(id === "intro" ? "/" : `/#${id}`);
  };
}

export default function Nav() {
  const chapter = useStore((s) => s.chapter);
  const menuOpen = useStore((s) => s.menuOpen);
  const logoDocked = useStore((s) => s.logoDocked);
  const pathname = usePathname();
  const go = useGo();
  const itemsRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const activeId = navItems.some((n) => n.id === chapter) ? chapter : null;
  const activeIndex = Math.max(0, navItems.findIndex((n) => n.id === activeId));
  const hoveredIndex = hoveredNav ? navItems.findIndex((n) => n.id === hoveredNav) : null;
  const showLogo = pathname !== "/" || logoDocked;

  useEffect(() => { setMounted(true); }, []);

  return (
    <header className="nav" data-mounted={mounted}>
      <Link
        href="/"
        prefetch={IS_PREVIEW ? false : undefined}
        className={`nav__logo${showLogo ? "" : " is-hidden"}`}
        aria-label={`${site.name} — home`}
        aria-hidden={!showLogo}
        tabIndex={showLogo ? 0 : -1}
        onClick={(e) => { e.preventDefault(); go("intro"); }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("brand/auratects-symbol-900.webp")} alt="" width={68} height={50} />
      </Link>
      <nav className="nav__items" ref={itemsRef} aria-label="Primary" onPointerLeave={() => setHoveredNav(null)}>
        <ScribbleLoopNav containerRef={itemsRef} active={activeIndex} hovered={hoveredIndex} />
        {navItems.map((n) => (
          <a
            key={n.id}
            href={n.id === "intro" ? "/" : `/#${n.id}`}
            data-nav={n.id}
            className="nav__item"
            aria-current={activeId === n.id ? "true" : undefined}
            onPointerEnter={() => setHoveredNav(n.id)}
            onFocus={() => setHoveredNav(n.id)}
            onBlur={() => setHoveredNav(null)}
            onClick={(e) => { e.preventDefault(); go(n.id); }}
          >
            <span className="nav__label">{n.label}</span>
          </a>
        ))}
      </nav>
      <button
        className="nav__menu"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={() => store.set({ menuOpen: !menuOpen })}
      >
        <span>{menuOpen ? "Close" : "Menu"}</span>
        <i data-open={menuOpen} />
      </button>
      <MobileMenu open={menuOpen} activeId={activeId} />
    </header>
  );
}

function MobileMenu({ open, activeId }: { open: boolean; activeId: string | null }) {
  const go = useGo();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (open) {
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" });
      gsap.fromTo(el.querySelectorAll(".mmenu__item"), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.05, delay: 0.25, ease: "power4.out" });
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && store.set({ menuOpen: false });
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    } else {
      gsap.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.5, ease: "power3.inOut", onComplete: () => { gsap.set(el, { visibility: "hidden" }); } });
    }
  }, [open]);
  return (
    <div id="mobile-menu" className="mmenu" ref={root} aria-hidden={!open}>
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <a
              href={`/#${c.id}`}
              tabIndex={open ? 0 : -1}
              aria-current={activeId === c.id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); go(c.id); }}
            >
              <span className="mmenu__item">
                <em>{pad2(i + 1)}</em>
                {c.label}
              </span>
            </a>
          </li>
        ))}
      </ol>
      <p className="mmenu__foot">{site.tagline}</p>
    </div>
  );
}
