"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP, MOTION, ScrollTrigger } from "@/lib/gsap";
import { useStore } from "@/lib/store";
import { philosophy as ph } from "@/data/content";
import Img from "@/components/ui/Img";
import PhilosophyTesseract, { type TesseractProgress } from "./PhilosophyTesseract";

export default function Philosophy() {
  const root = useRef<HTMLElement>(null);
  const invert = useStore((s) => s.invert);
  const progressRef = useRef<TesseractProgress>({ progress: 0, pointerX: 0, pointerY: 0 });
  const [inView, setInView] = useState(true);
  const [fallback, setFallback] = useState(false);

  const handleFallbackChange = useCallback((isFallback: boolean) => {
    setFallback(isFallback);
  }, []);

  // Pause WebGL rendering outside viewport for idle GPU efficiency
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "250px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Subtle architectural pointer parallax
  useEffect(() => {
    const el = root.current;
    if (!el || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = -(e.clientY / window.innerHeight - 0.5) * 2;
      progressRef.current.pointerX = x;
      progressRef.current.pointerY = y;
    };
    const onLeave = () => {
      progressRef.current.pointerX = 0;
      progressRef.current.pointerY = 0;
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const stage = q(".ph__stage")[0] as HTMLElement | undefined;
      if (!stage) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const intro = q(".ph__intro")[0];
        const statement = q(".ph__statement")[0];
        const chapter = q(".ph__chapter")[0];
        const portal = q(".ph__portal")[0];
        const portalImg = q(".ph__portal-img")[0];

        // Gentle initial entrance for Stage 01 statement (replays when revisiting section)
        if (statement) {
          const stmtAnim = gsap.fromTo(
            statement.children,
            { yPercent: 28, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.1, ease: "power3.out", paused: true }
          );
          ScrollTrigger.create({
            trigger: stage,
            start: "top 82%",
            end: "bottom 14%",
            onEnter: () => stmtAnim.restart(),
            onEnterBack: () => stmtAnim.restart(),
          });
          ScrollTrigger.create({
            trigger: stage,
            start: "top bottom",
            end: "bottom top",
            onLeave: () => stmtAnim.pause(0),
            onLeaveBack: () => stmtAnim.pause(0),
          });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (window.innerWidth <= 767 ? 3.5 : 4.6))}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progressRef.current.progress = self.progress;
            },
          },
        });

        // Anchor 0..1 normalized timeline keyframes across all 6 stages
        tl.to({}, { duration: 1, ease: "none" }, 0);

        // Stage 01 -> 02: calm centered statement recedes cleanly into 3D space
        if (intro) {
          tl.to(
            intro,
            {
              scale: 0.74,
              opacity: 0,
              yPercent: -2,
              duration: 0.115,
              ease: "power2.inOut",
            },
            0.035
          );
        }
        if (chapter) {
          tl.to(
            chapter,
            { opacity: 0.48, duration: 0.12, ease: "none" },
            0.08
          ).to(
            chapter,
            { opacity: 0, duration: 0.06, ease: "none" },
            0.91
          );
        }

        // Stage 06: full-resolution interior photograph expands seamlessly from the aligned central opening
        if (portal && portalImg) {
          tl.fromTo(
            portal,
            { opacity: 0, clipPath: "inset(14% 20% 14% 20%)" },
            { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.075, ease: "power2.inOut" },
            0.915
          ).fromTo(
            portalImg,
            { scale: 0.92 },
            { scale: 1.02, duration: 0.085, ease: "power2.out" },
            0.915
          );
        }
      });
    },
    { scope: root }
  );

  return (
    <section
      id="philosophy"
      ref={root}
      className={`ph ${invert ? "is-inverted" : ""}`}
      data-theme="light"
      data-chapter="philosophy"
    >
      <div className="ph__stage">
        {!fallback && (
          <PhilosophyTesseract
            stateRef={progressRef}
            active={inView}
            inverted={invert}
            onFallbackChange={handleFallbackChange}
          />
        )}

        <p className="ph__chapter mono">02 — Philosophy</p>

        {/* Stage 01 & 02 Foreground Statement */}
        <div className={`ph__intro ${fallback ? "is-fallback" : ""}`}>
          <h2 className="ph__statement">
            {ph.statement.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
        </div>

        {/* Stage 06 Interior Portal Full-Resolution Reveal */}
        <div className={`ph__portal ${fallback ? "is-fallback" : ""}`} aria-hidden={!fallback}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/philosophy-interior.jpg"
            alt="Sunlit travertine and dark walnut living space revealed inside the architectural frame"
            className="ph__portal-img"
            loading="eager"
            decoding="async"
          />
          <div className="ph__portal-vignette" />
        </div>

        {/* Clean Reduced-Motion / WebGL-Unavailable Fallback Principles */}
        {fallback && (
          <div className="ph__fallback-grid" aria-label="Studio philosophy principles">
            {ph.principles.map((p, i) => (
              <article key={p.key} className="ph__fallback-card">
                <div className="ph__fallback-media">
                  <Img m={p.image} sizes="(max-width: 767px) 92vw, 30vw" />
                </div>
                <p className="mono ph__fallback-kicker">
                  0{i + 1} — {p.title}
                </p>
                <p className="ph__fallback-line">{p.line}</p>
                <p className="ph__fallback-body">{p.text}</p>
              </article>
            ))}
          </div>
        )}

        <ul className="sr-only">
          {ph.principles.map((p) => (
            <li key={p.key}>
              {p.title}: {p.line} — {p.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
