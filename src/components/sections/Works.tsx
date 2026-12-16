"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { asset, IS_PREVIEW } from "@/lib/asset";
import { gsap, useGSAP, MOTION, ScrollTrigger } from "@/lib/gsap";
import { projects, type Project } from "@/data/projects";
import Img from "@/components/ui/Img";
import GridCanvas from "@/components/GridCanvas";
import { usePageTransition } from "@/components/PageTransition";
import { pad2 } from "@/lib/utils";
import { getLenis } from "@/lib/scroll";
import { PageCurlStage } from "./WorksPageCurl";

export function ProjectLink({
  p,
  className,
  children,
  cursor = "view",
}: {
  p: Project;
  className?: string;
  children: React.ReactNode;
  cursor?: string;
}) {
  const { navigate } = usePageTransition();
  const href = `/works/${p.slug}/`;
  return (
    <Link
      prefetch={IS_PREVIEW ? false : undefined}
      href={href}
      className={className}
      data-cursor={cursor}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </Link>
  );
}

function splitEditorialTitle(title: string): [string, string] {
  const parts = title.trim().split(/\s+/);
  if (parts.length <= 1) return [title, ""];
  const last = parts.pop()!;
  return [parts.join(" "), last];
}

const yForDepth = (d: number) => Math.min(d, 3) * 12;
const scaleForDepth = (d: number) => 1 - Math.min(d, 3) * 0.025;
const alphaForDepth = (d: number) => (d <= 2 ? 1 : d === 3 ? 0.85 : 0);

export default function Works() {
  const root = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const curlCanvasRef = useRef<HTMLCanvasElement>(null);
  const { navigate } = usePageTransition();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeRef = useRef(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const sheets = q(".wk__sheet") as HTMLElement[];
        const pin = q(".wk__pin")[0] as HTMLElement;
        const stackEl = stackRef.current;
        const curlCanvas = curlCanvasRef.current;
        const n = sheets.length;
        if (!pin || !stackEl || n < 2) return;
        const steps = n - 1;

        const isMobileViewport = window.innerWidth <= 767;
        let curlStage: PageCurlStage | null = null;
        if (curlCanvas) {
          try {
            curlStage = new PageCurlStage(curlCanvas, stackEl);
          } catch {
            curlStage = null;
          }
        }

        const setRestStack = (topIdx: number) => {
          sheets.forEach((sheet, k) => {
            if (k < topIdx) {
              gsap.set(sheet, { zIndex: n - k, y: 0, yPercent: 0, scale: 1, autoAlpha: 0 });
            } else {
              const d = k - topIdx;
              gsap.set(sheet, {
                zIndex: n - k,
                y: yForDepth(d),
                yPercent: 0,
                scale: scaleForDepth(d),
                rotateX: 0,
                autoAlpha: alphaForDepth(d),
              });
            }
          });
        };

        setRestStack(0);

        if (curlStage) {
          let currentSheet = 0;
          let isTurning = false;
          let cooldownUntil = 0;
          let turnTween: gsap.core.Tween | null = null;
          let touchStartY = 0;

          const fontsReady = document.fonts?.ready;
          fontsReady?.then(() => {
            curlStage?.invalidateTextures();
          });

          const ro = new ResizeObserver(() => {
            curlStage?.resize();
            curlStage?.invalidateTextures();
          });
          ro.observe(stackEl);

          const renderCurlFrame = (sheetIdx: number, p: number) => {
            const rendered = curlStage?.renderTurn(sheetIdx, sheets[sheetIdx], p, true) ?? false;
            sheets.forEach((sheet, k) => {
              if (k < sheetIdx) {
                gsap.set(sheet, { zIndex: n - k, y: 0, scale: 1, autoAlpha: 0 });
              } else if (k === sheetIdx) {
                // Only hide HTML outgoing sheet when WebGL curl texture is actively rendered on top
                gsap.set(sheet, { zIndex: n - k, y: 0, scale: 1, autoAlpha: rendered ? 0 : 1 });
              } else {
                const d = k - (sheetIdx + 1);
                gsap.set(sheet, {
                  zIndex: n - k,
                  y: yForDepth(d),
                  scale: scaleForDepth(d),
                  autoAlpha: alphaForDepth(d),
                });
              }
            });
          };

          const st = ScrollTrigger.create({
            trigger: root.current,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (isMobileViewport ? 0.56 : 0.72) * steps)}`,
            pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => {
              if (isTurning) return;
              currentSheet = 0;
              activeRef.current = 0;
              setActiveIdx(0);
              curlStage?.clear();
              setRestStack(0);
              cooldownUntil = performance.now() + 260;
            },
            onEnterBack: () => {
              if (isTurning) return;
              currentSheet = n - 1;
              activeRef.current = n - 1;
              setActiveIdx(n - 1);
              curlStage?.clear();
              setRestStack(n - 1);
              cooldownUntil = performance.now() + 260;
            },
            onUpdate: (self) => {
              if (isTurning) return;
              const snapped = Math.min(n - 1, Math.max(0, Math.round(self.progress * steps)));
              if (snapped !== currentSheet) {
                currentSheet = snapped;
                activeRef.current = snapped;
                setActiveIdx(snapped);
                curlStage?.clear();
                setRestStack(snapped);
              }
            },
          });

          const triggerTurn = (dir: 1 | -1) => {
            const targetSheet = currentSheet + dir;
            if (targetSheet < 0 || targetSheet >= n || isTurning) return;

            isTurning = true;
            const lenis = getLenis();
            lenis?.stop();

            const curlingIdx = dir === 1 ? currentSheet : targetSheet;
            const proxy = { p: dir === 1 ? 0 : 1 };
            const targetP = dir === 1 ? 1 : 0;

            // Render initial curl frame before tweening so outgoing sheet never flashes away early
            renderCurlFrame(curlingIdx, proxy.p);

            turnTween?.kill();
            turnTween = gsap.to(proxy, {
              p: targetP,
              duration: isMobileViewport ? 0.85 : 1.05,
              ease: "power2.inOut",
              onUpdate: () => {
                renderCurlFrame(curlingIdx, proxy.p);
              },
              onComplete: () => {
                curlStage?.clear();
                currentSheet = targetSheet;
                activeRef.current = targetSheet;
                setActiveIdx(targetSheet);
                setRestStack(targetSheet);

                const targetScroll = st.start + (st.end - st.start) * (targetSheet / steps);
                if (lenis) {
                  lenis.start();
                  lenis.scrollTo(targetScroll, { immediate: true, force: true });
                } else {
                  window.scrollTo({ top: targetScroll, behavior: "instant" });
                }

                isTurning = false;
                cooldownUntil = performance.now() + 260;
              },
            });
          };

          const handleDirection = (dir: 1 | -1, e: Event) => {
            const y = window.scrollY;
            const inWorks = st.isActive || (y >= st.start - 6 && y <= st.end + 6);
            if (!inWorks) return;
            if (!isTurning && dir === -1 && currentSheet === 0) return;
            if (!isTurning && dir === 1 && currentSheet === n - 1) return;

            e.preventDefault();
            e.stopPropagation();

            if (isTurning || performance.now() < cooldownUntil) return;
            triggerTurn(dir);
          };

          const onWheel = (e: WheelEvent) => {
            if (Math.abs(e.deltaY) < 4) return;
            handleDirection(e.deltaY > 0 ? 1 : -1, e);
          };

          const onTouchStart = (e: TouchEvent) => {
            touchStartY = e.touches[0]?.clientY ?? 0;
          };

          const onTouchMove = (e: TouchEvent) => {
            const curY = e.touches[0]?.clientY ?? touchStartY;
            const dy = touchStartY - curY;
            if (Math.abs(dy) < 16) return;
            handleDirection(dy > 0 ? 1 : -1, e);
          };

          const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
              handleDirection(1, e);
            } else if (e.key === "ArrowUp" || e.key === "PageUp") {
              handleDirection(-1, e);
            }
          };

          window.addEventListener("wheel", onWheel, { passive: false, capture: true });
          window.addEventListener("touchstart", onTouchStart, { passive: true });
          window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
          window.addEventListener("keydown", onKeyDown, { capture: true });

          return () => {
            window.removeEventListener("wheel", onWheel, { capture: true });
            window.removeEventListener("touchstart", onTouchStart);
            window.removeEventListener("touchmove", onTouchMove, { capture: true });
            window.removeEventListener("keydown", onKeyDown, { capture: true });
            ro.disconnect();
            turnTween?.kill();
            getLenis()?.start();
            st.kill();
            curlStage?.dispose();
          };
        }

        // Lightweight responsive fallback for mobile / WebGL-unavailable
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (isMobileViewport ? 0.56 : 0.72) * steps)}`,
            pin,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = Math.min(n - 1, Math.max(0, Math.round(self.progress * steps)));
              if (next !== activeRef.current) {
                activeRef.current = next;
                setActiveIdx(next);
              }
            },
          },
        });

        for (let i = 0; i < steps; i++) {
          tl.to(
            sheets[i],
            {
              yPercent: -108,
              rotateX: 16,
              scale: 0.94,
              transformPerspective: 1800,
              ease: "power1.inOut",
              duration: 1,
            },
            i
          ).to(sheets[i], { autoAlpha: 0, ease: "power1.in", duration: 0.45 }, i + 0.55);

          for (let k = i + 1; k < n; k++) {
            const nextDepth = k - i - 1;
            tl.to(
              sheets[k],
              {
                y: yForDepth(nextDepth),
                scale: scaleForDepth(nextDepth),
                autoAlpha: alphaForDepth(nextDepth),
                ease: "power2.out",
                duration: 0.85,
              },
              i + 0.12
            );
          }
        }
      });
    },
    { scope: root }
  );

  const openSheet = (p: Project, idx: number, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (idx !== activeIdx) return;
    const sheetEl = e.currentTarget.closest(".wk__sheet");
    const imgEl = sheetEl?.querySelector<HTMLElement>(".wk__sheet-photo img");
    const r = imgEl?.getBoundingClientRect();
    navigate(
      `/works/${p.slug}/`,
      r && r.width > 0
        ? { src: p.hero.src, rect: { left: r.left, top: r.top, width: r.width, height: r.height } }
        : undefined
    );
  };

  return (
    <section id="works" ref={root} className="wk" data-theme="light" data-chapter="works">
      <div className="wk__pin">
        <GridCanvas />
        <header className="wk__top">
          <div className="wk__intro">
            <p className="mono wk__kicker">03 — Selected Works</p>
            <h2 className="wk__heading">
              Selected <em>Works.</em>
            </h2>
            <p className="wk__sub">
              A collection of spaces shaped through thoughtful design, material exploration, and architectural precision.
            </p>
          </div>
          <div className="wk__progress mono" aria-live="polite">
            <b>{pad2(activeIdx + 1)}</b>
            <span> / {pad2(projects.length)}</span>
          </div>
        </header>

        <div className="wk__stage">
          <div ref={stackRef} className="wk__stack">
            <canvas ref={curlCanvasRef} className="wk__curl-canvas" aria-hidden="true" />
            {projects.map((p, i) => {
              const isActive = i === activeIdx;
              const [lead, accent] = splitEditorialTitle(p.title);
              return (
                <article
                  key={p.slug}
                  className={`wk__sheet${isActive ? " is-active" : ""}`}
                  aria-hidden={!isActive}
                >
                  <Link
                    href={`/works/${p.slug}/`}
                    prefetch={IS_PREVIEW ? false : undefined}
                    className="wk__sheet-link"
                    data-cursor="view"
                    tabIndex={isActive ? 0 : -1}
                    aria-label={`${p.title} — ${p.category}. Explore project`}
                    onClick={(e) => openSheet(p, i, e)}
                  >
                    <div className="wk__sheet-grid" aria-hidden="true" />
                    <div className="wk__sheet-border" aria-hidden="true" />

                    <div className="wk__sheet-inner">
                      <figure className="wk__sheet-photo">
                        <Img m={p.hero} eager sizes="(max-width: 899px) 90vw, 50vw" />
                      </figure>

                      <div className="wk__sheet-info">
                        <div className="wk__sheet-meta">
                          <p className="mono wk__sheet-id">
                            Concept Presentation · Sheet {p.sheet}
                          </p>
                          <p className="mono wk__sheet-cat">{p.category}</p>
                          <h3 className="wk__sheet-title">
                            <span>{lead}</span>
                            {accent && <em> {accent}</em>}
                          </h3>
                          <p className="wk__sheet-desc">{p.summary}</p>
                          <span className="wk__explore">
                            <span>Explore Project</span>
                            <i aria-hidden="true">→</i>
                          </span>
                        </div>

                        <div className="wk__tblock">
                          <div className="wk__tblock-logo">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset("brand/auratects-logo-256.png")}
                              alt="Auratects"
                              width={120}
                              height={99}
                              draggable={false}
                            />
                          </div>
                          <dl className="wk__tblock-rows">
                            <div>
                              <dt className="mono">Project</dt>
                              <dd>{p.title}</dd>
                            </div>
                            <div>
                              <dt className="mono">Drawing</dt>
                              <dd>{p.drawing}</dd>
                            </div>
                            <div>
                              <dt className="mono">Sheet</dt>
                              <dd className="mono">{p.sheet}</dd>
                            </div>
                            <div>
                              <dt className="mono">Category</dt>
                              <dd>{p.category}</dd>
                            </div>
                            <div>
                              <dt className="mono">Status</dt>
                              <dd>{p.status}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
