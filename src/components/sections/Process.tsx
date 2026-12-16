"use client";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { process as steps } from "@/data/content";
import Img from "@/components/ui/Img";
import GridCanvas from "@/components/GridCanvas";

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = q(".pr__pin")[0] as HTMLElement | undefined;
        const listCol = q(".pr__list-col")[0] as HTMLElement | undefined;
        const list = q(".pr__list")[0] as HTMLElement | undefined;
        const spineFill = q(".pr__spine i")[0] as HTMLElement | undefined;
        const items = q(".pr__step");
        const frames = q(".pr__frame");
        if (!pin || !listCol || !list || !items.length || !frames.length) return;

        let active = 0;

        gsap.set(frames, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(frames[0], { clipPath: "inset(0% 0% 0% 0%)", zIndex: 3 });
        gsap.set(q(".pr__blue path"), { strokeDasharray: 1 });
        items.forEach((el, k) => el.classList.toggle("is-active", k === 0));

        const getMaxScroll = () => Math.max(0, list.scrollHeight - listCol.clientHeight);
        gsap.set(list, { y: 0 });
        if (spineFill) gsap.set(spineFill, { scaleY: 0 });

        const activate = (i: number) => {
          if (i === active || i < 0 || i >= steps.length) return;
          const down = i > active;
          active = i;
          items.forEach((el, k) => el.classList.toggle("is-active", k === i));
          frames.forEach((f, k) => gsap.set(f, { zIndex: k === i ? 3 : 1 }));
          gsap.fromTo(
            frames[i],
            { clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "expo.inOut", overwrite: true }
          );
          gsap.fromTo(
            frames[i].querySelector("img"),
            { scale: 1.25 },
            { scale: 1.02, duration: 1.4, ease: "power3.out", overwrite: true }
          );
          gsap.fromTo(
            q(".pr__blue path"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.2, stagger: 0.05, ease: "power2.inOut", overwrite: true }
          );
        };

        const HOLD_START = 0.16;
        const HOLD_END = 0.94;
        const SPAN = HOLD_END - HOLD_START;

        ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 3.4)}`,
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const u = p <= HOLD_START ? 0 : p >= HOLD_END ? 1 : (p - HOLD_START) / SPAN;
            gsap.set(list, { y: -getMaxScroll() * u });
            if (spineFill) gsap.set(spineFill, { scaleY: u });

            const nextIdx = p <= HOLD_START ? 0 : p >= HOLD_END ? steps.length - 1 : Math.round(u * (steps.length - 1));
            activate(nextIdx);
          },
        });
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = q(".pr__pin")[0] as HTMLElement | undefined;
        const spineFill = q(".pr__spine i")[0] as HTMLElement | undefined;
        const items = q(".pr__step") as HTMLElement[];
        const frames = q(".pr__frame") as HTMLElement[];
        if (!pin || !items.length || !frames.length) return;

        let active = -1;
        const unfoldMasks = [
          "inset(0% 100% 0% 0%)",
          "inset(0% 50% 0% 50%)",
          "inset(0% 0% 0% 100%)",
          "inset(0% 0% 100% 0%)",
          "inset(0% 100% 0% 0%)",
          "inset(50% 0% 50% 0%)",
        ];

        gsap.set(frames, { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0, scale: 1, x: 0, zIndex: 1 });
        gsap.set(frames[0], { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, zIndex: 3 });
        gsap.set(items, { autoAlpha: 0, y: 14 });
        gsap.set(q(".pr__blue path"), { strokeDasharray: 1, strokeDashoffset: 0 });
        if (spineFill) gsap.set(spineFill, { scaleX: 0 });

        const activate = (i: number) => {
          if (i === active || i < 0 || i >= steps.length) return;
          const down = i > active;
          const prev = active;
          active = i;
          items.forEach((el, k) => el.classList.toggle("is-active", k === i));

          if (prev >= 0) {
            gsap.to(items[prev], { autoAlpha: 0, y: down ? -10 : 10, duration: 0.22, overwrite: true });
            frames.forEach((f, k) => {
              if (k === i) gsap.set(f, { zIndex: 4 });
              else if (k === prev) gsap.set(f, { zIndex: 2 });
              else gsap.set(f, { zIndex: 1, autoAlpha: 0 });
            });

            // Subtle stacked recession on previous stage while incoming stage unfolds on top
            gsap.to(frames[prev], {
              scale: 0.94,
              x: down ? -10 : 10,
              autoAlpha: 0.32,
              duration: 0.55,
              ease: "power2.out",
              overwrite: true,
            });
            gsap.to(frames[prev], { autoAlpha: 0, duration: 0.28, delay: 0.48, overwrite: false });

            const entryMask = down ? unfoldMasks[i % unfoldMasks.length] : unfoldMasks[(i + 2) % unfoldMasks.length];
            gsap.fromTo(
              frames[i],
              { clipPath: entryMask, autoAlpha: 1, scale: 1, x: down ? 12 : -12 },
              { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.82, ease: "power3.inOut", overwrite: true }
            );

            const innerImg = frames[i].querySelector("img");
            if (innerImg) {
              gsap.fromTo(
                innerImg,
                { scale: 1.05, xPercent: down ? 3 : -3 },
                { scale: 1, xPercent: 0, duration: 1.05, ease: "power2.out", overwrite: true }
              );
            }

            gsap.fromTo(
              q(".pr__blue path"),
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 0.9, stagger: 0.04, ease: "power2.inOut", overwrite: true }
            );
          }

          gsap.fromTo(
            items[i],
            { autoAlpha: 0, y: down ? 14 : -14 },
            { autoAlpha: 1, y: 0, duration: 0.38, delay: prev < 0 ? 0 : 0.08, overwrite: true }
          );
          gsap.fromTo(
            items[i].querySelectorAll(".pr__details-list li"),
            { autoAlpha: 0, x: -6 },
            { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.035, delay: prev < 0 ? 0.06 : 0.16, overwrite: true }
          );
        };

        activate(0);

        const HOLD_START = 0.08;
        const HOLD_END = 0.94;
        const SPAN = HOLD_END - HOLD_START;

        ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const u = p <= HOLD_START ? 0 : p >= HOLD_END ? 1 : (p - HOLD_START) / SPAN;
            if (spineFill) gsap.set(spineFill, { scaleX: u });
            const nextIdx = p <= HOLD_START ? 0 : p >= HOLD_END ? steps.length - 1 : Math.round(u * (steps.length - 1));
            activate(nextIdx);
          },
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="process" ref={root} className="pr" data-theme="light" data-chapter="process">
      <GridCanvas subtle />
      <div className="pr__pin">
        <div className="pr__body">
          {/* Left area — Fixed heading & main active-stage image */}
          <div className="pr__visual">
            <div className="pr__sticky">
              <header className="pr__head">
                <p className="mono">05 — Process</p>
                <h2>Six steps, <em>one</em> continuous line.</h2>
              </header>
              <div className="pr__frames-wrap">
                <div className="pr__frames">
                  {steps.map((s, i) => (
                    <div key={s.n} className="pr__frame" style={{ zIndex: i === 0 ? 3 : 1 }}>
                      <Img m={s.image} sizes="(max-width: 899px) 92vw, 44vw" />
                    </div>
                  ))}
                  <svg className="pr__blue" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength={1} d="M16 16 H384 V284 H16 Z" />
                    <path pathLength={1} d="M16 40 H60 M16 260 H60 M384 40 H340 M384 260 H340" />
                    <path pathLength={1} d="M200 0 V24 M200 276 V300 M0 150 H24 M376 150 H400" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="pr__spine" aria-hidden="true"><i /></div>

          {/* Right area — Process stages scrolling inside pinned viewport */}
          <div className="pr__list-col">
            <ol className="pr__list">
              {steps.map((s) => (
                <li key={s.n} className="pr__step">
                  <span className="pr__n mono">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p className="pr__lead">{s.text}</p>
                  <div className="pr__inline-img"><Img m={s.image} sizes="90vw" /></div>
                  <div className="pr__details">
                    <ul className="pr__details-list">
                      {s.details.map((d) => <li key={d}>{d}</li>)}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
