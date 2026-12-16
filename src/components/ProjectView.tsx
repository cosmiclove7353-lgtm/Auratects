"use client";
import Link from "next/link";
import { IS_PREVIEW } from "@/lib/asset";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getProject, projects } from "@/data/projects";
import type { Media } from "@/data/media";
import { gsap, ScrollTrigger, useGSAP, MOTION, SplitText } from "@/lib/gsap";
import { useSectionThemes } from "./useSectionThemes";
import { store } from "@/lib/store";
import Img from "./ui/Img";
import { GlyphPortal } from "./ui/glyph-portal";
import { ProjectLink } from "./sections/Works";
import { usePageTransition } from "./PageTransition";
import { pad2, clamp, prefersReduced } from "@/lib/utils";
import { getLenis, scrollTo } from "@/lib/scroll";

type ViewerState = { images: Media[]; index: number } | null;

const TYPING_DURATION_MS = 2200;
const SCROLL_KEYS = new Set(["Space", " ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

export default function ProjectView({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  const root = useRef<HTMLDivElement>(null);
  const { navigate } = usePageTransition();
  const [viewer, setViewer] = useState<ViewerState>(null);
  useSectionThemes(root, "works");

  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length];
  const related = [
    ...projects.filter((x) => x !== p && x.category === p.category),
    ...projects.filter((x) => x !== p && x.category !== p.category && x !== next),
  ].slice(0, 3);

  const metaRows: [string, string][] = [
    ["Project No.", pad2(idx + 1)],
    ["Sheet", p.sheet],
    ["Category", p.category],
    ["Typology", p.typology],
    ["Location", p.location],
    ["Area", p.area],
    ["Year", p.year],
    ["Status", p.status],
  ];

  // Overview typing + temporary scroll-lock refs (triggered only after 100% portal coverage)
  const overviewSlotRef = useRef<HTMLDivElement>(null);
  const overviewMediaRef = useRef<HTMLDivElement>(null);
  const overviewLabelRef = useRef<HTMLParagraphElement>(null);
  const metaRowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const metaLabelRefs = useRef<Array<HTMLElement | null>>([]);
  const metaValRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const summaryLiveRef = useRef<HTMLSpanElement>(null);
  const bodyLiveRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const hasTypedRef = useRef(false);
  const startRevealRef = useRef<() => void>(() => {});
  const unlockScrollRef = useRef<() => void>(() => {});

  const handlePortalThemeChange = useCallback((theme: "light" | "dark") => {
    store.set({ theme, chapter: "works" });
  }, []);

  useLayoutEffect(() => {
    hasTypedRef.current = false;
    const slotEl = overviewSlotRef.current;
    if (!slotEl) return;

    const overviewValues = metaRows.map(([, v]) => v);
    const segments = [p.summary, ...p.overview];

    const showFinalImmediately = () => {
      if (overviewMediaRef.current) {
        overviewMediaRef.current.style.opacity = "1";
        overviewMediaRef.current.style.transform = "translate3d(0, 0, 0)";
      }
      metaRowRefs.current.forEach((row) => row?.style.setProperty("--rule", "1"));
      metaLabelRefs.current.forEach((lbl) => {
        if (!lbl) return;
        lbl.style.opacity = "1";
        lbl.style.transform = "translateY(0px)";
      });
      if (overviewLabelRef.current) overviewLabelRef.current.style.opacity = "1";
      metaValRefs.current.forEach((el, i) => {
        if (el) el.textContent = overviewValues[i] ?? "";
      });
      if (summaryLiveRef.current) summaryLiveRef.current.textContent = p.summary;
      bodyLiveRefs.current.forEach((el, i) => {
        if (el) el.textContent = p.overview[i] ?? "";
      });
    };

    const prepareBlankForTyping = () => {
      if (overviewMediaRef.current) {
        overviewMediaRef.current.style.opacity = "0";
        overviewMediaRef.current.style.transform = "translate3d(0, 14px, 0)";
      }
      metaRowRefs.current.forEach((row) => row?.style.setProperty("--rule", "0"));
      metaLabelRefs.current.forEach((lbl) => {
        if (!lbl) return;
        lbl.style.opacity = "0";
        lbl.style.transform = "translateY(4px)";
      });
      if (overviewLabelRef.current) overviewLabelRef.current.style.opacity = "0";
      metaValRefs.current.forEach((el) => {
        if (el) el.textContent = "";
      });
      if (summaryLiveRef.current) summaryLiveRef.current.textContent = "";
      bodyLiveRefs.current.forEach((el) => {
        if (el) el.textContent = "";
      });
    };

    if (prefersReduced() || slotEl.getBoundingClientRect().bottom < 0) {
      hasTypedRef.current = true;
      showFinalImmediately();
      return;
    }

    prepareBlankForTyping();

    let locked = false;
    let lockedY = 0;
    let rafId = 0;
    let failsafeTimer = 0;
    let disposed = false;

    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
    };
    const enforceLockPosition = () => {
      if (!locked) return;
      if (Math.abs(window.scrollY - lockedY) > 1) {
        window.scrollTo(0, lockedY);
      }
    };

    const unlockScroll = (navigatingOnly = false) => {
      if (!locked) return;
      locked = false;
      window.clearTimeout(failsafeTimer);
      window.removeEventListener("wheel", preventScroll, true);
      window.removeEventListener("touchmove", preventScroll, true);
      window.removeEventListener("keydown", preventScrollKeys, true);
      window.removeEventListener("scroll", enforceLockPosition);

      const lenis = getLenis();
      if (lenis) {
        lenis.resize();
        if (!navigatingOnly) {
          lenis.scrollTo(lockedY, { immediate: true, force: true });
        }
        lenis.start();
      }
      if (!navigatingOnly) {
        ScrollTrigger.refresh();
      }
    };
    unlockScrollRef.current = () => unlockScroll(true);

    const segWeights = segments.map((s, idxSeg) => s.length * (idxSeg === 0 ? 1.4 : 1));
    const totalWeight = segWeights.reduce((acc, w) => acc + w, 0) || 1;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const startReveal = () => {
      if (hasTypedRef.current || disposed) return;
      if (prefersReduced()) {
        hasTypedRef.current = true;
        showFinalImmediately();
        return;
      }

      hasTypedRef.current = true;

      try {
        // Hold comfortably inside the Overview dwell plateau once 100% portal has revealed it
        const slotTop = Math.round(slotEl.getBoundingClientRect().top + window.scrollY);
        const targetHoldY = slotTop + Math.round(window.innerHeight * 0.14);
        lockedY = Math.max(targetHoldY, Math.min(Math.round(window.scrollY), slotTop + Math.round(window.innerHeight * 0.35)));

        const lenis = getLenis();
        if (lenis) {
          lenis.scrollTo(lockedY, { immediate: true, force: true });
          lenis.stop();
        }
        window.scrollTo(0, lockedY);
        locked = true;

        window.addEventListener("wheel", preventScroll, { passive: false, capture: true });
        window.addEventListener("touchmove", preventScroll, { passive: false, capture: true });
        window.addEventListener("keydown", preventScrollKeys, { passive: false, capture: true });
        window.addEventListener("scroll", enforceLockPosition, { passive: true });
        store.set({ theme: "dark", chapter: "works" });

        failsafeTimer = window.setTimeout(() => {
          showFinalImmediately();
          unlockScroll();
        }, TYPING_DURATION_MS + 450);

        const startTime = performance.now();

        const step = (now: number) => {
          if (disposed) return;
          const elapsed = now - startTime;

          // Left-column project image gentle settle
          if (overviewMediaRef.current) {
            const uImg = easeOutCubic(clamp(elapsed / 520, 0, 1));
            overviewMediaRef.current.style.opacity = uImg.toFixed(4);
            overviewMediaRef.current.style.transform = `translate3d(0, ${((1 - uImg) * 14).toFixed(2)}px, 0)`;
          }

          // Right-column Overview label + simultaneous paragraph typing
          if (overviewLabelRef.current) {
            overviewLabelRef.current.style.opacity = easeOutCubic(clamp(elapsed / 200, 0, 1)).toFixed(3);
          }

          const uRight = clamp((elapsed - 80) / (TYPING_DURATION_MS - 120), 0, 1);
          let remainingWeight = uRight * totalWeight;
          segments.forEach((segText, segIdx) => {
            const w = segWeights[segIdx];
            const segProgress = w > 0 ? clamp(remainingWeight / w, 0, 1) : 1;
            remainingWeight = Math.max(0, remainingWeight - w);
            const targetEl = segIdx === 0 ? summaryLiveRef.current : bodyLiveRefs.current[segIdx - 1];
            if (targetEl) {
              const charCount = Math.round(segProgress * segText.length);
              targetEl.textContent = charCount > 0 ? segText.slice(0, charCount) : "";
            }
          });

          // Right-column bottom metadata rows staggered simultaneously
          metaRows.forEach(([, value], rowIdx) => {
            const rowStart = 120 + rowIdx * 165;
            const uLabel = easeOutCubic(clamp((elapsed - rowStart) / 160, 0, 1));
            const uRule = easeOutCubic(clamp((elapsed - rowStart - 20) / 260, 0, 1));
            const uVal = clamp((elapsed - rowStart - 30) / 320, 0, 1);

            const lbl = metaLabelRefs.current[rowIdx];
            if (lbl) {
              lbl.style.opacity = uLabel.toFixed(3);
              lbl.style.transform = `translateY(${((1 - uLabel) * 4).toFixed(2)}px)`;
            }
            const rowEl = metaRowRefs.current[rowIdx];
            if (rowEl) {
              rowEl.style.setProperty("--rule", uRule.toFixed(4));
            }
            const valEl = metaValRefs.current[rowIdx];
            if (valEl) {
              const count = Math.round(uVal * value.length);
              valEl.textContent = count > 0 ? value.slice(0, count) : "";
            }
          });

          if (elapsed < TYPING_DURATION_MS) {
            rafId = window.requestAnimationFrame(step);
          } else {
            showFinalImmediately();
            unlockScroll();
          }
        };

        rafId = window.requestAnimationFrame(step);
      } catch {
        showFinalImmediately();
        unlockScroll();
      }
    };

    startRevealRef.current = startReveal;

    // Catch rapid flick jumps past portal into Overview
    const onScrollWatch = () => {
      if (hasTypedRef.current || locked) return;
      const rect = slotEl.getBoundingClientRect();
      if (rect.top <= -Math.round(window.innerHeight * 0.12)) {
        startReveal();
      }
    };

    const motionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionPrefChange = () => {
      if (motionMQ.matches) {
        hasTypedRef.current = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        showFinalImmediately();
        unlockScroll();
      }
    };

    window.addEventListener("scroll", onScrollWatch, { passive: true });
    motionMQ.addEventListener("change", onMotionPrefChange);
    let boundLenis = getLenis();
    boundLenis?.on("scroll", onScrollWatch);
    const lenisBindTimer = window.setTimeout(() => {
      const l = getLenis();
      if (l && l !== boundLenis) {
        boundLenis?.off("scroll", onScrollWatch);
        boundLenis = l;
        boundLenis.on("scroll", onScrollWatch);
      }
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(lenisBindTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollWatch);
      boundLenis?.off("scroll", onScrollWatch);
      motionMQ.removeEventListener("change", onMotionPrefChange);
      unlockScroll(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(q(".pj__title")[0], { type: "chars, lines", mask: "lines" });
        gsap.timeline({ delay: 0.15 })
          .fromTo(q(".pj__hero-img"), { scale: 1.06 }, { scale: 1, duration: 1.8, ease: "power3.out" }, 0)
          .from(split.chars, { yPercent: 110, duration: 1.05, stagger: 0.022, ease: "power4.out" }, 0.2)
          .from(q(".pj__hero-meta > *"), { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.06 }, 0.65);

        q(".pj__reveal").forEach((el) => {
          gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 86%" } });
          const img = el.querySelector("img");
          if (img) gsap.fromTo(img, { scale: 1.18, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });
        q(".pj__rise").forEach((el) => {
          const riseAnim = gsap.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, paused: true });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            end: "bottom 10%",
            onEnter: () => riseAnim.restart(),
            onEnterBack: () => riseAnim.restart(),
          });
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onLeave: () => riseAnim.pause(0),
            onLeaveBack: () => riseAnim.pause(0),
          });
        });
        gsap.fromTo(q(".pj__swatch"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, stagger: 0.1, ease: "expo.inOut", scrollTrigger: { trigger: q(".pj__materials")[0], start: "top 75%" } });
      });
    },
    { scope: root, dependencies: [slug] }
  );

  // Concept ↔ reality compare slider
  const compare = useRef<HTMLDivElement>(null);
  const setSplit = useCallback((v: number) => {
    compare.current?.style.setProperty("--split", `${clamp(v, 0, 100)}%`);
    compare.current?.querySelector(".pj__handle")?.setAttribute("aria-valuenow", String(Math.round(clamp(v, 0, 100))));
  }, []);
  const onDrag = (e: React.PointerEvent) => {
    const el = compare.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSplit(((e.clientX - r.left) / r.width) * 100);
  };

  // Full-screen image viewer controls + scroll lock
  const stepViewer = (dir: -1 | 1) => {
    setViewer((cur) => {
      if (!cur) return null;
      const len = cur.images.length;
      return { ...cur, index: (cur.index + dir + len) % len };
    });
  };

  useEffect(() => {
    if (!viewer) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewer(null);
      if (e.key === "ArrowLeft") stepViewer(-1);
      if (e.key === "ArrowRight") stepViewer(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [viewer]);

  const galleryItems = p.gallery.slice(0, 5);
  const galleryMedia = galleryItems.map((g) => g.media);

  return (
    <div ref={root} className="pj" key={slug}>
      <div className="pj__fixed-grid" aria-hidden="true" />
      {/* Section A — Opening hero + true GlyphPortal zoom directly through letter */}
      <GlyphPortal
        title={p.title}
        className="pj__hero-portal"
        sectionProps={{ "data-chapter": "works" }}
        onThemeChange={handlePortalThemeChange}
        onEnterDestination={() => startRevealRef.current()}
        hero={
          <div className="pj__hero">
            <div className="pj__hero-media"><Img m={p.hero} eager sizes="100vw" className="pj__hero-img" /></div>
            <div className="pj__hero-shade" />
            <div className="pj__hero-top" data-gp-chrome="">
              <Link
                href="/#works"
                prefetch={IS_PREVIEW ? false : undefined}
                className="mono pj__back"
                onClick={(e) => {
                  e.preventDefault();
                  unlockScrollRef.current();
                  navigate("/#works");
                }}
              >
                ← All works
              </Link>
              <span className="mono pj__sample">Sheet {p.sheet} · {p.status}</span>
            </div>
            <h1 className="pj__title">{p.title}</h1>
            <div className="pj__hero-meta" data-gp-chrome="">
              <span className="mono">{pad2(idx + 1)} / {pad2(projects.length)}</span>
              <span>{p.category}</span>
              <span>{p.location}</span>
              <span>{p.year}</span>
              <button
                className="mono pj__down"
                onClick={() => scrollTo(".pj__overview-slot", { offset: Math.round(window.innerHeight * 0.14) })}
              >
                Scroll ↓
              </button>
            </div>
          </div>
        }
      />

      <div ref={overviewSlotRef} className="pj__overview-slot">
        <section className="pj__overview" data-theme="dark" data-chapter="works">
          <div ref={overviewMediaRef} className="pj__overview-media">
            <Img m={p.hero} eager sizes="(max-width: 899px) 100vw, 44vw" />
          </div>
          <div className="pj__overview-body">
            <div className="pj__copy">
              <p className="mono" ref={overviewLabelRef}>Overview</p>
              <p className="pj__summary pj__type-wrap">
                <span className="pj__type-ghost" aria-hidden="true">{p.summary}</span>
                <span className="pj__type-live" aria-hidden="true" ref={summaryLiveRef}>
                  {p.summary}
                </span>
                <span className="sr-only">{p.summary}</span>
              </p>
              {p.overview.map((t, i) => (
                <p key={t.slice(0, 16)} className="pj__type-wrap">
                  <span className="pj__type-ghost" aria-hidden="true">{t}</span>
                  <span
                    className="pj__type-live"
                    aria-hidden="true"
                    ref={(el) => {
                      bodyLiveRefs.current[i] = el;
                    }}
                  >
                    {t}
                  </span>
                  <span className="sr-only">{t}</span>
                </p>
              ))}
            </div>
            <dl className="pj__meta">
              {metaRows.map(([k, v], i) => (
                <div
                  key={k}
                  className="pj__meta-row"
                  ref={(el) => {
                    metaRowRefs.current[i] = el;
                  }}
                >
                  <dt
                    className="mono"
                    ref={(el) => {
                      metaLabelRefs.current[i] = el;
                    }}
                  >
                    {k}
                  </dt>
                  <dd className="pj__type-wrap">
                    <span className="pj__type-ghost" aria-hidden="true">{v}</span>
                    <span
                      className="pj__type-live"
                      aria-hidden="true"
                      ref={(el) => {
                        metaValRefs.current[i] = el;
                      }}
                    >
                      {v}
                    </span>
                    <span className="sr-only">{v}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      <div className="pj__grid-band">
        {/* Section B — Architectural concept */}
        <section className="pj__concept" data-theme="dark" data-chapter="works">
          <div className="pj__concept-text">
            <p className="mono">01 — Architectural Concept</p>
            <h2 className="pj__rise">{p.concept.title}</h2>
            <p className="pj__rise">{p.concept.text}</p>
            <p className="mono pj__hint">Drag to compare concept sketch and outcome</p>
            {p.studies && p.studies.length > 0 && (
              <div className="pj__studies">
                <p className="mono pj__studies-label">Design development studies</p>
                <div className="pj__studies-row">
                  {p.studies.map((m, i) => (
                    <button
                      key={m.key}
                      type="button"
                      className="pj__study-btn"
                      data-cursor="view"
                      onClick={() => setViewer({ images: p.studies!, index: i })}
                    >
                      <span className="pj__study-thumb"><Img m={m} sizes="220px" /></span>
                      <span className="mono">{m.alt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div
            ref={compare}
            className="pj__compare"
            style={{ "--split": "52%" } as React.CSSProperties}
            data-cursor="drag"
            data-cursor-label="Drag"
            onPointerMove={(e) => e.buttons === 1 && onDrag(e)}
            onPointerDown={onDrag}
          >
            <Img m={p.hero} sizes="(max-width: 900px) 100vw, 55vw" className="pj__cmp-a" />
            <div className="pj__cmp-b"><Img m={p.conceptImage} sizes="(max-width: 900px) 100vw, 55vw" /></div>
            <span className="mono pj__cmp-l">Sketch</span>
            <span className="mono pj__cmp-r">Outcome</span>
            <div
              className="pj__handle"
              role="slider"
              tabIndex={0}
              aria-label="Compare sketch and completed view"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={52}
              onKeyDown={(e) => {
                const cur = parseFloat(compare.current?.style.getPropertyValue("--split") || "52");
                if (e.key === "ArrowLeft") setSplit(cur - 5);
                if (e.key === "ArrowRight") setSplit(cur + 5);
              }}
            />
          </div>
        </section>

        {/* Section C — Exterior architecture */}
        <section className="pj__exteriors" data-theme="dark" data-chapter="works">
          <p className="mono pj__label">02 — Exterior Architecture</p>
          <div className="pj__ext-grid">
            {p.exterior.map((m, i) => (
              <figure key={`${m.key}-${i}`} className={`pj__ext pj__ext--${i % 4}`}>
                <button
                  type="button"
                  className="pj__img-btn pj__reveal"
                  data-cursor="view"
                  data-cursor-label="View"
                  onClick={() => setViewer({ images: p.exterior, index: i })}
                >
                  <Img m={m} sizes="(max-width: 900px) 100vw, 55vw" />
                </button>
                <figcaption className="mono">{pad2(i + 1)} — {m.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Section D — Materials & palette */}
        <section className="pj__materials" data-theme="dark" data-chapter="works">
          <p className="mono pj__label">03 — Materials & Palette</p>
          <ul className="pj__swatches">
            {p.materials.map((m) => (
              <li key={m.name}>
                <div className="pj__swatch">
                  <Img m={m.swatch} sizes="(max-width: 900px) 45vw, 22vw" style={{ objectPosition: m.focus }} />
                </div>
                <p>{m.name}</p>
                <p className="mono">{m.note}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Section E — Project gallery (up to five photographs, click for full-screen viewer) */}
        <section className="pj__gallery" data-theme="dark" data-chapter="works">
          <div className="pj__gallery-head">
            <p className="mono pj__label">04 — Project Gallery</p>
            <p className="mono pj__gallery-hint">Click any photograph for full-screen inspection</p>
          </div>
          <div className="pj__gal-grid">
            {galleryItems.map((g, i) => (
              <figure key={`${g.media.key}-${i}`} className={`pj__gal-item pj__gal-item--${g.layout}`}>
                <button
                  type="button"
                  className="pj__img-btn pj__reveal"
                  data-cursor="view"
                  data-cursor-label="Inspect"
                  onClick={() => setViewer({ images: galleryMedia, index: i })}
                >
                  <Img m={g.media} sizes={g.layout === "wide" ? "92vw" : "(max-width: 900px) 100vw, 52vw"} />
                </button>
                <figcaption className="mono">{pad2(i + 1)} — {g.media.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Section F — Related & Next project */}
        <section className="pj__related" data-theme="dark" data-chapter="works">
          <p className="mono pj__label">Related Works</p>
          <div className="pj__rel-grid">
            {related.map((r) => (
              <ProjectLink key={r.slug} p={r} className="pj__rel" cursor="open">
                <div className="pj__rel-media"><Img m={r.hero} sizes="(max-width: 900px) 100vw, 30vw" /></div>
                <span className="mono">{r.category}</span>
                <h3>{r.title}</h3>
              </ProjectLink>
            ))}
          </div>
          <ProjectLink p={next} className="pj__next" cursor="open">
            <span className="mono">Next project · Sheet {next.sheet}</span>
            <span className="pj__next-title">{next.title}</span>
            <span className="pj__next-img"><Img m={next.hero} sizes="380px" /></span>
          </ProjectLink>
        </section>
      </div>

      {/* Full-screen lightbox viewer */}
      {viewer && (
        <div
          className="pj__lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${p.title} gallery viewer`}
          onClick={() => setViewer(null)}
        >
          <div className="pj__lb-top" onClick={(e) => e.stopPropagation()}>
            <span className="mono">
              {p.title} — {pad2(viewer.index + 1)} / {pad2(viewer.images.length)}
            </span>
            <button type="button" className="mono pj__lb-close" onClick={() => setViewer(null)}>
              Close [Esc]
            </button>
          </div>
          <div className="pj__lb-stage" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="mono pj__lb-nav pj__lb-prev" onClick={() => stepViewer(-1)}>
              ← Prev
            </button>
            <figure className="pj__lb-figure">
              <Img m={viewer.images[viewer.index]} eager sizes="92vw" />
              <figcaption className="mono">{viewer.images[viewer.index].alt}</figcaption>
            </figure>
            <button type="button" className="mono pj__lb-nav pj__lb-next" onClick={() => stepViewer(1)}>
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
