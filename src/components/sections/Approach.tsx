"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { approach } from "@/data/content";
import Img from "@/components/ui/Img";

const zones = [
  { cx: 120, cy: 120, r: 58, label: "Living" },
  { cx: 230, cy: 105, r: 44, label: "Dining" },
  { cx: 300, cy: 185, r: 50, label: "Garden" },
  { cx: 160, cy: 215, r: 38, label: "Private" },
  { cx: 250, cy: 222, r: 26, label: "Entry" },
];

/** Intentional architectural stack resting poses (subtle layered offset & tilt, never messy) */
const STACK_POSES = [
  { x: 0, y: 0, rotate: -2.2, scale: 0.96 },
  { x: 10, y: 6, rotate: 1.4, scale: 0.97 },
  { x: -6, y: 12, rotate: -1.1, scale: 0.98 },
  { x: 12, y: 16, rotate: 1.7, scale: 0.988 },
  { x: 4, y: 20, rotate: -0.8, scale: 0.994 },
  { x: 8, y: 24, rotate: 0.35, scale: 1.0 },
] as const;

export default function Approach() {
  const root = useRef<HTMLElement>(null);
  const lastIdxRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const pin = q(".ap__pin")[0] as HTMLElement | undefined;
      if (!pin) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const sheets = q(".ap__sheet") as HTMLElement[];
        const captions = q(".ap__caption") as HTMLElement[];
        const progressBar = q(".ap__progress i")[0] as HTMLElement | undefined;
        const n = sheets.length;
        if (!n) return;

        // Initial off-right staging for every sheet (enters smoothly right -> left into the stack)
        sheets.forEach((sheet, i) => {
          const pose = STACK_POSES[i] ?? STACK_POSES[STACK_POSES.length - 1];
          gsap.set(sheet, {
            x: () => Math.max(window.innerWidth * 0.95, 760),
            y: pose.y - 10,
            rotation: pose.rotate + 3.2,
            scale: pose.scale * 1.02,
            opacity: 0,
            zIndex: i + 1,
          });
        });

        // Initial caption state: show Stage 01 ready at start
        captions.forEach((cap, i) => {
          gsap.set(cap, {
            opacity: i === 0 ? 1 : 0,
            y: i === 0 ? 0 : 14,
          });
        });

        // Prepare stage internal drawing details cleanly
        const framePaths = q(".ap__frame path");
        if (framePaths.length) {
          gsap.set(framePaths, { strokeDasharray: 1, strokeDashoffset: 1 });
        }
        const zoneEls = q(".ap__zone");
        if (zoneEls.length) {
          gsap.set(zoneEls, { scale: 0.3, opacity: 0, transformOrigin: "center" });
        }
        const zonePath = q(".ap__zones path");
        if (zonePath.length) {
          gsap.set(zonePath, { opacity: 0 });
        }

        const totalDist = () => Math.max(window.innerHeight * 4.2, 3000);
        const slotSize = 0.15;
        const startOffset = 0.025;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${totalDist()}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (progressBar) gsap.set(progressBar, { scaleX: p });

              // Synchronize active stage indicator & progress highlight strictly with scroll progress
              const rawIdx = Math.floor((p - startOffset) / slotSize);
              const clamped = Math.max(0, Math.min(n - 1, rawIdx));
              if (clamped !== lastIdxRef.current) {
                lastIdxRef.current = clamped;
                setActiveIdx(clamped);
              }
            },
          },
        });

        // Normalized [0..1] timeline anchor
        tl.to({}, { duration: 1, ease: "none" }, 0);

        sheets.forEach((sheet, i) => {
          const pose = STACK_POSES[i] ?? STACK_POSES[STACK_POSES.length - 1];
          const tEnter = startOffset + i * slotSize;
          const enterDur = 0.135;

          // Fade in promptly just as sheet leaves offscreen right edge
          tl.to(
            sheet,
            {
              opacity: 1,
              duration: 0.028,
              ease: "power1.out",
            },
            tEnter
          );

          // Glide smoothly from right to left and settle onto top of stack
          tl.to(
            sheet,
            {
              x: pose.x,
              y: pose.y,
              rotation: pose.rotate,
              scale: pose.scale,
              duration: enterDur,
              ease: "power3.out",
            },
            tEnter
          );

          // Synchronized stage heading & description transition without overlapping text
          if (i > 0) {
            const prevCap = captions[i - 1];
            const nextCap = captions[i];
            if (prevCap) {
              tl.to(
                prevCap,
                { opacity: 0, y: -10, duration: 0.038, ease: "power2.in" },
                tEnter
              );
            }
            if (nextCap) {
              tl.fromTo(
                nextCap,
                { opacity: 0, y: 12 },
                { opacity: 1, y: 0, duration: 0.052, ease: "power2.out" },
                tEnter + 0.042
              );
            }
          }

          // Subtle micro-animations inside specific sheets as they settle into view
          const kind = sheet.dataset.kind;
          if (kind === "plan") {
            const zonesIn = sheet.querySelectorAll(".ap__zone");
            const pathIn = sheet.querySelector(".ap__zones path");
            if (zonesIn.length) {
              tl.to(
                zonesIn,
                { scale: 1, opacity: 1, stagger: 0.012, duration: 0.06, ease: "power2.out" },
                tEnter + 0.045
              );
            }
            if (pathIn) {
              tl.to(pathIn, { opacity: 1, duration: 0.04 }, tEnter + 0.08);
            }
          }
          if (kind === "structure") {
            const paths = sheet.querySelectorAll(".ap__frame path");
            if (paths.length) {
              tl.to(
                paths,
                { strokeDashoffset: 0, stagger: 0.006, duration: 0.075, ease: "none" },
                tEnter + 0.035
              );
            }
          }
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="approach" ref={root} className="ap" data-theme="dark" data-chapter="approach">
      <div className="ap__pin">
        {/* Top non-overlapping editorial header band: Section Intro (left) + Synced Active Stage (right) */}
        <header className="ap__head">
          <div className="ap__intro">
            <p className="mono ap__kicker">03 — Our Approach</p>
            <h2 className="ap__title">
              {approach.title.map((l, i) => (
                <span key={l} className="block">
                  {i === 1 ? <em>{l}</em> : l}
                </span>
              ))}
            </h2>
            <p className="ap__lead">{approach.intro}</p>
          </div>

          <div className="ap__captions" aria-live="polite">
            {approach.stages.map((s, i) => (
              <div key={s.n} className={`ap__caption ${i === activeIdx ? "is-active" : ""}`}>
                <div className="ap__cap-top">
                  <span className="mono ap__cap-num">{s.n}</span>
                  <h3 className="ap__cap-title">{s.title}</h3>
                </div>
                <p className="ap__cap-text">{s.text}</p>
              </div>
            ))}
          </div>
        </header>

        {/* Open dark stage runway: sheets glide from far right -> land onto left-side physical stack */}
        <div className="ap__runway">
          <div className="ap__stack-slot">
            <div className="ap__base-guide" aria-hidden="true">
              <span className="mono">STACK — 01–06</span>
            </div>

            {approach.stages.map((s, i) => (
              <article
                key={s.n}
                className="ap__sheet"
                data-kind={s.kind}
                aria-label={`${s.n} — ${s.title}`}
              >
                <div className="ap__sheet-board">
                  <div className={`ap__media ap__media--${s.kind}`}>
                    {s.kind === "materials" ? (
                      <div className="ap__swatches">
                        {approach.materials.map((m) => (
                          <figure key={m.name} className="ap__swatch">
                            <Img m={m.image} sizes="20vw" style={{ objectPosition: m.focus }} />
                            <figcaption className="mono">{m.name}</figcaption>
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <Img
                        m={s.image}
                        sizes="(max-width: 767px) 88vw, 48vw"
                        eager={i < 2}
                      />
                    )}

                    {s.kind === "plan" && (
                      <svg className="ap__zones" viewBox="0 0 400 300" aria-hidden="true">
                        {zones.map((z) => (
                          <g key={z.label} className="ap__zone">
                            <circle cx={z.cx} cy={z.cy} r={z.r} />
                            <text x={z.cx} y={z.cy + 3}>
                              {z.label}
                            </text>
                          </g>
                        ))}
                        <path d="M120 120 L230 105 L300 185 M120 120 L160 215 L250 222 L300 185" />
                      </svg>
                    )}

                    {s.kind === "structure" && (
                      <svg className="ap__frame" viewBox="0 0 400 300" aria-hidden="true">
                        {[0, 1, 2, 3].map((idx) => (
                          <path
                            key={`c${idx}`}
                            pathLength={1}
                            d={`M${80 + idx * 70} 250 L${80 + idx * 70} 90 M${110 + idx * 70} 230 L${110 + idx * 70} 70`}
                          />
                        ))}
                        {[90, 140, 190].map((y) => (
                          <path
                            key={`b${y}`}
                            pathLength={1}
                            d={`M80 ${y + 60} L290 ${y + 60} M80 ${y} L290 ${y} M110 ${y - 20} L320 ${y - 20} M80 ${y} L110 ${y - 20} M290 ${y} L320 ${y - 20}`}
                          />
                        ))}
                        <path pathLength={1} d="M80 250 L110 230 L320 230 L290 250 Z" />
                      </svg>
                    )}
                  </div>

                  <div className="ap__sheet-foot mono" aria-hidden="true">
                    <span>{s.n}</span>
                    <span>{s.title}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom stage indicator rail */}
        <div className="ap__progress" aria-hidden="true">
          {approach.stages.map((s, i) => (
            <span key={s.n} className={`mono ${i === activeIdx ? "is-active" : ""}`}>
              {s.n}
            </span>
          ))}
          <i />
        </div>
      </div>
    </section>
  );
}
