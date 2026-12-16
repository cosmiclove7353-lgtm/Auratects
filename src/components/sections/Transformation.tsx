"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { transformation as t } from "@/data/content";
import Img from "@/components/ui/Img";
import GridCanvas from "@/components/GridCanvas";
import { pad2 } from "@/lib/utils";

/**
 * Scroll-scrubbed architectural transformation & interior walkthrough:
 * construction lines → pencil sketch → photorealistic B&W → gradual colour →
 * full-screen exterior expansion → doorway approach → 5-room interior walkthrough.
 */
export default function Transformation() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      const selectElement = (selector: string): HTMLElement | null => {
        const element = q(selector)[0];
        return element instanceof HTMLElement ? element : null;
      };
      const selectElements = (selector: string): HTMLElement[] =>
        q(selector).filter((element): element is HTMLElement => element instanceof HTMLElement);

      mm.add("(max-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = selectElement(".tf__pin");
        const frame = selectElement(".tf__frame");
        const portal = selectElement(".tf__portal");
        const photo = selectElement(".tf__photo");
        const layers = q(".tf__layer");
        const caps = selectElements(".tf__cap");
        const items = q(".tf__list li");
        const counter = selectElement(".tf__count b");
        const inhabit = selectElement(".tf__inhabit");
        const inhabitViewport = selectElement(".tf__inhabit-viewport");
        const inhabitRail = selectElement(".tf__inhabit-rail");
        const inhabitTiles = selectElements(".tf__inhabit-tile");
        if (!pin || !frame || !portal || !photo || !inhabit || !inhabitViewport || !inhabitRail || caps.length < t.stages.length) return;

        let active = -1;
        const setActive = (index: number) => {
          if (active === index) return;
          const previous = active;
          active = index;
          pin.dataset.activeStage = String(index);
          items.forEach((item, i) => item.classList.toggle("is-active", i === index));
          items.forEach((item, i) => {
            const visibleStart = index >= 3 ? 3 : index;
            const rel = i - visibleStart;
            gsap.to(item, {
              xPercent: rel * 108,
              autoAlpha: rel >= 0 && rel < 3 ? 1 : 0,
              duration: previous < 0 ? 0 : 0.34,
              ease: "power3.inOut",
              overwrite: true,
            });
          });
          if (counter) counter.textContent = pad2(index + 1);
          const currentCap = caps[index];
          if (!currentCap) return;
          const previousCap = previous >= 0 ? caps[previous] : null;
          if (previousCap) gsap.to(previousCap, { autoAlpha: 0, duration: 0.16, overwrite: true });
          if (index < 5) {
            gsap.fromTo(currentCap, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.28, overwrite: true });
          } else {
            gsap.to(currentCap, { autoAlpha: 0, duration: 0.16, overwrite: true });
          }
        };

        const horizontalTravel = () => Math.max(0, inhabitRail.scrollWidth - inhabitViewport.clientWidth);

        gsap.set(frame, { clearProps: "x,y,scale,rotation", autoAlpha: 1 });
        gsap.set(portal, { scale: 1, transformOrigin: "34% 66%" });
        gsap.set(layers, { autoAlpha: 0 });
        gsap.set(q(".tf__lines"), { autoAlpha: 1, clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(q(".tf__sketch"), { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(photo, { autoAlpha: 0, "--sat": 0 });
        gsap.set(caps, { autoAlpha: 0 });
        gsap.set(inhabit, { autoAlpha: 0 });
        gsap.set(inhabitRail, { x: 0 });
        gsap.set(q(".tf__frame-svg rect, .tf__frame-svg line"), { strokeDasharray: 1, strokeDashoffset: 1 });
        setActive(0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${Math.max(Math.round(window.innerHeight * 4.8), Math.round(horizontalTravel() * 1.5 + window.innerHeight * 2.4))}`,
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const progress = self.progress;
              const stage = progress < 0.10 ? 0 : progress < 0.21 ? 1 : progress < 0.31 ? 2 : progress < 0.41 ? 3 : progress < 0.50 ? 4 : 5;
              setActive(stage);
              gsap.set(q(".tf__ruler i"), { scaleX: Math.min(1, progress) });
            },
          },
        });

        tl.to(q(".tf__frame-svg rect, .tf__frame-svg line"), { strokeDashoffset: 0, duration: 0.55, stagger: 0.03 }, 0)
          .to(q(".tf__lines"), { clipPath: "inset(0 0 0 0)", duration: 0.8 }, 0)
          .to(q(".tf__sketch"), { clipPath: "inset(0 0 0 0)", duration: 0.9 }, 1)
          .fromTo(q(".tf__scan"), { left: "0%", autoAlpha: 1 }, { left: "100%", duration: 0.9 }, 1)
          .to(photo, { autoAlpha: 1, duration: 0.65 }, 2)
          .to(q(".tf__lines, .tf__sketch, .tf__form"), { autoAlpha: 0, duration: 0.45 }, 2.15)
          .to(photo, { "--sat": 1, duration: 0.9 }, 2.8)
          .to(q(".tf__frame-svg, .tf__dimlabel"), { autoAlpha: 0, duration: 0.4 }, 3)
          .to(frame, { scale: 1.03, duration: 0.45 }, 3.45)
          .to(caps, { autoAlpha: 0, duration: 0.3 }, 3.7)
          .to(frame, {
            x: () => {
              const width = frame.offsetWidth || 1;
              return pin.clientWidth / 2 - (frame.offsetLeft + width / 2);
            },
            y: () => {
              const height = frame.offsetHeight || 1;
              return pin.clientHeight / 2 - (frame.offsetTop + height / 2);
            },
            scale: () => (pin.clientWidth / (frame.offsetWidth || 1)) * 1.0,
            duration: 0.9,
            ease: "power2.inOut",
          }, 3.75)
          .to(portal, { scale: 1.28, duration: 0.9, ease: "power2.inOut" }, 3.75)
          .to(q(".tf__photo img"), { scale: 1.03, duration: 0.9, ease: "power1.inOut" }, 3.75)
          .to(frame, { autoAlpha: 0, duration: 0.42, ease: "power1.inOut" }, 4.62)
          .to(inhabit, { autoAlpha: 1, duration: 0.42, ease: "power1.inOut" }, 4.65)
          .to(inhabitRail, { x: () => -horizontalTravel(), duration: 4.1, ease: "none" }, 4.95);

        const inhabitCaptions = selectElements(".tf__inhabit-tile figcaption");
        const maxTravel = Math.max(1, horizontalTravel());
        inhabitTiles.forEach((tile, index) => {
          const media = tile.querySelector(".tf__inhabit-media");
          const image = tile.querySelector("img");
          const caption = inhabitCaptions[index];
          const frac = index === 0
            ? 0
            : Math.max(0, Math.min(0.84, (tile.offsetLeft - inhabitViewport.clientWidth * 0.82) / maxTravel));
          const startPos = 4.95 + frac * 4.1;
          if (index > 0 && media) {
            tl.fromTo(
              media,
              { clipPath: "inset(0 16% 0 0)", autoAlpha: 0.4 },
              { clipPath: "inset(0 0% 0 0)", autoAlpha: 1, duration: 0.72, ease: "power1.out" },
              startPos
            );
          }
          if (image instanceof HTMLImageElement) {
            tl.fromTo(
              image,
              { scale: 1.08, xPercent: 4 },
              { scale: 1, xPercent: -4, duration: 1.45, ease: "none" },
              startPos
            );
          }
          if (index > 0 && caption) {
            tl.fromTo(
              caption,
              { autoAlpha: 0, y: 10 },
              { autoAlpha: 1, y: 0, duration: 0.55, ease: "power1.out" },
              startPos + 0.16
            );
          }
        });

        let swipeStartX: number | null = null;
        let swipeStartScroll = 0;
        const railStartFrac = 4.95 / 9.05;
        const updateFromSwipe = (clientX: number) => {
          const trigger = tl.scrollTrigger;
          if (swipeStartX === null || !trigger) return;
          const travel = horizontalTravel();
          if (travel <= 0) return;
          const distance = swipeStartX - clientX;
          const railFrac = gsap.utils.clamp(0, 1, (swipeStartScroll + distance) / travel);
          const progress = railStartFrac + railFrac * (1 - railStartFrac);
          window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: "auto" });
        };
        const onPointerDown = (event: PointerEvent) => {
          swipeStartX = event.clientX;
          const currentX = gsap.getProperty(inhabitRail, "x");
          swipeStartScroll = typeof currentX === "number" ? -currentX : 0;
        };
        const onPointerMove = (event: PointerEvent) => {
          if (swipeStartX === null) return;
          if (Math.abs(event.clientX - swipeStartX) > 8) event.preventDefault();
          updateFromSwipe(event.clientX);
        };
        const onPointerEnd = () => { swipeStartX = null; };
        inhabitViewport.addEventListener("pointerdown", onPointerDown);
        inhabitViewport.addEventListener("pointermove", onPointerMove, { passive: false });
        inhabitViewport.addEventListener("pointerup", onPointerEnd);
        inhabitViewport.addEventListener("pointercancel", onPointerEnd);
        return () => {
          inhabitViewport.removeEventListener("pointerdown", onPointerDown);
          inhabitViewport.removeEventListener("pointermove", onPointerMove);
          inhabitViewport.removeEventListener("pointerup", onPointerEnd);
          inhabitViewport.removeEventListener("pointercancel", onPointerEnd);
        };
      });

      mm.add("(min-width: 1025px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = selectElement(".tf__pin");
        const frame = selectElement(".tf__frame");
        const portal = selectElement(".tf__portal");
        const photo = selectElement(".tf__photo");
        const grid = selectElement(".grid-canvas");
        const items = q(".tf__list li");
        const caps = selectElements(".tf__cap");
        const counter = selectElement(".tf__count b");
        const walkSlides = selectElements(".tf__walk-slide");
        const walkCaps = selectElements(".tf__walk-cap");
        const walkNum = selectElement(".tf__walk-num b");
        const walk = selectElement(".tf__walk");
        if (!pin || !frame || !portal || !photo || !grid || !walk || caps.length < t.stages.length || walkSlides.length < t.walkthrough.length || walkCaps.length < t.walkthrough.length) return;

        const marks = [0, 0.75, 2.0, 3.2, 4.4, 6.4];
        const walkMarks = [0, 8.35, 9.75, 11.15, 12.5];
        const total = 13.8;
        let active = -1;
        let activeWalk = -1;

        const setActive = (i: number) => {
          if (i === active) return;
          const prev = active;
          active = i;
          items.forEach((el, k) => el.classList.toggle("is-active", k === i));
          if (counter) counter.textContent = pad2(i + 1);
          const currentCap = caps[i];
          if (!currentCap) return;
          const previousCap = prev >= 0 ? caps[prev] : null;
          if (previousCap) gsap.to(previousCap, { autoAlpha: 0, y: -10, duration: 0.3, overwrite: true });
          gsap.fromTo(currentCap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.08, overwrite: true });
        };

        const setWalk = (w: number) => {
          if (w === activeWalk) return;
          const prev = activeWalk;
          activeWalk = w;
          if (walkNum) walkNum.textContent = pad2(w + 1);
          if (prev >= 0 && walkCaps[prev]) {
            gsap.to(walkCaps[prev], { autoAlpha: 0, y: -10, duration: 0.28, overwrite: true });
          }
          if (walkCaps[w]) {
            gsap.fromTo(walkCaps[w], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.42, delay: 0.06, overwrite: true });
          }
        };

        const fullExpand = () => {
          const fw = frame.offsetWidth || 1;
          const fh = frame.offsetHeight || 1;
          const pw = pin.clientWidth || window.innerWidth;
          const ph = pin.clientHeight || window.innerHeight;
          const scale = Math.max(pw / fw, ph / fh) * 1.03;
          const dx = pw / 2 - (frame.offsetLeft + fw / 2);
          const dy = ph / 2 - (frame.offsetTop + fh / 2);
          return { scale, x: dx, y: dy };
        };

        gsap.set(frame, { x: 0, y: 0, scale: 1, autoAlpha: 1, transformOrigin: "50% 50%" });
        gsap.set(portal, { scale: 1, transformOrigin: "34% 58%" });
        gsap.set(q(".tf__lines"), { clipPath: "inset(0% 0% 100% 0%)", autoAlpha: 0.8 });
        gsap.set(q(".tf__sketch"), { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 1 });
        gsap.set(q(".tf__form"), { autoAlpha: 0 });
        gsap.set(photo, { autoAlpha: 0, "--sat": 0 });
        gsap.set(q(".tf__photo img"), { scale: 1 });
        gsap.set(q(".tf__frame-svg rect, .tf__frame-svg line"), { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(q(".tf__walk"), { autoAlpha: 0, clipPath: "inset(38% 58% 34% 28%)" });
        gsap.set(walkSlides, { autoAlpha: 1 });
        if (walkSlides[1]) gsap.set(walkSlides[1], { clipPath: "inset(0% 0% 0% 100%)" });
        if (walkSlides[2]) gsap.set(walkSlides[2], { clipPath: "inset(0% 100% 0% 0%)" });
        if (walkSlides[3]) gsap.set(walkSlides[3], { autoAlpha: 0 });
        if (walkSlides[4]) gsap.set(walkSlides[4], { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(caps, { autoAlpha: 0 });
        gsap.set(walkCaps, { autoAlpha: 0 });
        setActive(0);
        setWalk(0);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 6.5 : 8.2)}`,
            pin,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress * total;
              let i = 0;
              marks.forEach((m, k) => { if (p >= m - 0.05) i = k; });
              setActive(i);

              let w = 0;
              walkMarks.forEach((m, k) => { if (p >= m) w = k; });
              setWalk(w);

              gsap.set(q(".tf__ruler i"), { scaleX: Math.min(1, p / 4.8) });
            },
          },
        });

        // Stage 01 (0.0 -> 0.75): Architectural construction lines appear
        tl.to(q(".tf__frame-svg rect, .tf__frame-svg line"), { strokeDashoffset: 0, duration: 0.55, stagger: 0.04, ease: "power2.inOut" }, 0)
          .fromTo(q(".tf__dimlabel"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.05 }, 0.25)
          .to(q(".tf__lines"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "power1.inOut" }, 0.1)

          // Stage 02 (0.75 -> 2.0): Detailed pencil sketch develops over construction lines
          .to(q(".tf__sketch"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power1.inOut" }, 0.75)
          .fromTo(q(".tf__scan"), { left: "0%", autoAlpha: 1 }, { left: "100%", duration: 1.1, ease: "power1.inOut" }, 0.75)
          .to(q(".tf__scan"), { autoAlpha: 0, duration: 0.15 }, 1.85)
          .to(q(".tf__form"), { autoAlpha: 0.55, duration: 0.75, ease: "power1.inOut" }, 1.25)
          .to(q(".tf__lines"), { autoAlpha: 0.25, duration: 0.75 }, 1.25)

          // Stage 03 (2.0 -> 3.2): Sketch resolves seamlessly into a photorealistic black-and-white house
          .to(photo, { autoAlpha: 1, duration: 0.95, ease: "power1.inOut" }, 2.0)
          .to(q(".tf__sketch, .tf__lines, .tf__form"), { autoAlpha: 0, duration: 0.65 }, 2.45)
          .to(grid, { opacity: 0.35, duration: 0.8 }, 2.3)
          .to(q(".tf__frame-svg, .tf__dimlabel"), { opacity: 0.35, duration: 0.8 }, 2.3)

          // Stage 04 (3.2 -> 4.4): Gradual scroll-controlled colour restoration (0% -> 100%)
          .to(photo, { "--sat": 1, duration: 1.2, ease: "power1.inOut" }, 3.2)
          .to(grid, { opacity: 0, duration: 0.9 }, 3.4)
          .to(q(".tf__frame-svg, .tf__dimlabel"), { autoAlpha: 0, duration: 0.8 }, 3.5)

          // Stage 05 (4.4 -> 5.6): Expand house photograph from sheet frame into immersive full-screen exterior
          .to(q(".tf__head, .tf__list, .tf__caps, .tf__ruler"), { autoAlpha: 0, duration: 0.55, ease: "power2.out" }, 4.4)
          .to(frame, {
            x: () => fullExpand().x,
            y: () => fullExpand().y,
            scale: () => fullExpand().scale,
            duration: 1.2,
            ease: "power2.inOut",
          }, 4.4)
          .to(q(".tf__photo img"), { scale: 1.04, duration: 1.2, ease: "power1.inOut" }, 4.4)

          // Stage 06 & 07 (5.6 -> 7.45): Approach & enter through the open glass entrance
          .to(portal, { scale: 1.48, duration: 0.85, ease: "power1.inOut" }, 5.6)
          .to(portal, { scale: 2.45, duration: 0.95, ease: "power2.in" }, 6.45)
          .to(q(".tf__walk"), { autoAlpha: 1, duration: 0.22 }, 6.35)
          .to(q(".tf__walk"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power2.inOut" }, 6.4)
          .to(frame, { autoAlpha: 0, duration: 0.25 }, 7.35)

          // Stage 08 (6.4 -> 8.35): Slide 0 — Living Room revealed inside
          .fromTo(walkSlides[0].querySelector("img"), { scale: 1.12, xPercent: 1.5 }, { scale: 1.02, xPercent: -1.5, duration: 1.95, ease: "power1.out" }, 6.4)
          .fromTo(q(".tf__walk-hud"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 7.1)

          // Stage 09 (8.35 -> 13.4): Cinematic multi-room interior walkthrough
          // Slide 1 — Dining Area (horizontal pan from right)
          .to(walkSlides[1], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power2.inOut" }, 8.35)
          .fromTo(walkSlides[1].querySelector("img"), { scale: 1.08, xPercent: 2.5 }, { scale: 1.01, xPercent: -1.5, duration: 1.4, ease: "none" }, 8.35)

          // Slide 2 — Kitchen (directional reveal from left + forward push)
          .to(walkSlides[2], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power2.inOut" }, 9.75)
          .fromTo(walkSlides[2].querySelector("img"), { scale: 1.09, xPercent: -2 }, { scale: 1.02, xPercent: 1.5, duration: 1.4, ease: "none" }, 9.75)

          // Slide 3 — Primary Suite (atmospheric dissolve + calm drift)
          .to(walkSlides[3], { autoAlpha: 1, duration: 0.95, ease: "power1.inOut" }, 11.15)
          .fromTo(walkSlides[3].querySelector("img"), { scale: 1.07, xPercent: 2 }, { scale: 1.0, xPercent: -1, duration: 1.35, ease: "none" }, 11.15)

          // Slide 4 — Material & Stair Detail (vertical architectural rise)
          .to(walkSlides[4], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "power2.inOut" }, 12.5)
          .fromTo(walkSlides[4].querySelector("img"), { scale: 1.08, yPercent: 2 }, { scale: 1.01, yPercent: -1, duration: 1.3, ease: "none" }, 12.5);
      });
    },
    { scope: root }
  );

  return (
    <section id="transform" ref={root} className="tf" data-theme="light" data-chapter="intro" aria-label="From line to light">
      <div className="tf__pin">
        <GridCanvas />
        <header className="tf__head">
          <p className="mono tf__kicker">{t.kicker}</p>
          <p className="mono tf__count"><b>01</b> / {pad2(t.stages.length)}</p>
        </header>

        <ol className="tf__list" aria-label="Stages">
          {t.stages.map((s, i) => (
            <li key={s.label} className={i === 0 ? "is-active" : ""}>
              <span className="mono">{pad2(i + 1)}</span>
              {s.label}
            </li>
          ))}
        </ol>

        <div className="tf__caps" aria-live="polite">
          {t.stages.map((s, i) => (
            <p key={s.label} className="tf__cap">
              <span className="mono">{pad2(i + 1)} — {s.label}</span>
              {s.caption}
            </p>
          ))}
        </div>

        <div className="tf__supporting" aria-label="Supporting architectural views">
          {[
            [t.lines, t.sketch],
            [t.sketch, t.form],
            [t.photo, t.sketch],
            [t.photo, t.interior],
            [t.photo, t.interior],
          ].map((views, stageIndex) => (
            <div key={t.stages[stageIndex]?.label} className="tf__supporting-stage">
              {views.map((view, viewIndex) => (
                <figure key={`${stageIndex}-${viewIndex}`} className="tf__supporting-view">
                  <Img m={view} sizes="(max-width: 1024px) 42vw, 1px" />
                  <span aria-hidden="true" />
                </figure>
              ))}
            </div>
          ))}
        </div>

        <div className="tf__frame">
          <div className="tf__portal">
            <div className="tf__layer tf__form"><Img m={t.form} eager sizes="60vw" /></div>
            <div className="tf__layer tf__sketch"><Img m={t.sketch} eager sizes="60vw" /></div>
            <div className="tf__layer tf__lines"><Img m={t.lines} eager sizes="60vw" /></div>
            <div className="tf__layer tf__photo"><Img m={t.photo} eager sizes="(max-width: 768px) 100vw, 75vw" /></div>
          </div>
          <span className="tf__scan" aria-hidden="true" />
          <svg className="tf__frame-svg" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
            <rect x="0.5" y="0.5" width="399" height="299" pathLength={1} />
            <line x1="200" y1="-20" x2="200" y2="320" pathLength={1} className="axis" />
            <line x1="-20" y1="150" x2="420" y2="150" pathLength={1} className="axis" />
            <line x1="0" y1="-14" x2="400" y2="-14" pathLength={1} />
            <line x1="-14" y1="0" x2="-14" y2="300" pathLength={1} />
          </svg>
          <span className="tf__dimlabel tf__dimlabel--top mono">24 000</span>
          <span className="tf__dimlabel tf__dimlabel--left mono">18 000</span>
          <span className="tf__dimlabel tf__dimlabel--axis mono">A — A</span>
        </div>

        <div className="tf__entry" aria-hidden="true">
          <Img m={t.walkthrough[0].image} eager sizes="100vw" />
        </div>

        <div className="tf__walk">
          {t.walkthrough.map((w, i) => (
            <div key={w.room} className="tf__walk-slide" style={{ zIndex: i + 1 }}>
              <Img m={w.image} eager sizes="100vw" />
            </div>
          ))}
          <div className="tf__walk-scrim" aria-hidden="true" />
          <div className="tf__walk-hud" aria-live="polite">
            <p className="mono tf__walk-num">
              Interior Study · <b>01</b> / {pad2(t.walkthrough.length)}
            </p>
            <div className="tf__walk-caps">
              {t.walkthrough.map((w) => (
                <div key={w.room} className="tf__walk-cap">
                  <p className="mono tf__walk-room">{w.room}</p>
                  <p className="tf__walk-line">{w.line}</p>
                  <p className="tf__walk-note">{w.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="tf__inhabit" aria-label="Architectural studies">
          <div className="tf__inhabit-viewport">
            <div className="tf__inhabit-rail">
              {t.walkthrough.map((view) => (
                <figure key={view.room} className="tf__inhabit-tile">
                  <div className="tf__inhabit-media">
                    <Img m={view.image} sizes="(max-width: 1024px) 84vw, 1px" />
                  </div>
                  <figcaption><span className="mono">{view.room}</span>{view.note}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        <div className="tf__ruler" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
