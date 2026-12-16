"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { site } from "@/data/site";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { store } from "@/lib/store";
import { getLenis, scrollTo } from "@/lib/scroll";
import { prefersReduced } from "@/lib/utils";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const SEEN_KEY = "aur-intro-done";
const HEADLINE_LINES = ["SPACES", "SHAPE", "LIVING."];
const SERVICES_LIST = ["INTERIOR DESIGN", "CONSTRUCTION", "TURNKEY DELIVERY"];

type Phase = "pending" | "playing" | "transitioning" | "done";

export default function Intro() {
  const root = useRef<HTMLElement>(null);
  const videoOverlay = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoMaskRef = useRef<HTMLDivElement>(null);
  const handoffRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("pending");
  const startedTransition = useRef(false);
  const driftRef = useRef<gsap.core.Tween | null>(null);

  const revealHomepage = (withVideoTransition: boolean) => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const lines = q(".intro__headline .line > span");
    const bg = q(".intro__bg");
    const bgImg = q(".intro__bg img");
    const aside = q(".intro__aside");
    const asideLine = q(".intro__aside-line");
    const navItems = document.querySelector<HTMLElement>(".nav__items");
    const navImg = document.querySelector<HTMLElement>(".nav__logo img");
    const overlay = videoOverlay.current;
    const videoEl = videoRef.current;
    const videoMask = videoMaskRef.current;
    const handoff = handoffRef.current;

    const startDrift = () => {
      driftRef.current?.kill();
      const mobileOrTablet = window.matchMedia("(max-width: 1024px)").matches;
      driftRef.current = gsap.to(bgImg, {
        scale: mobileOrTablet ? 1.035 : 1.045,
        yPercent: mobileOrTablet ? -1.2 : 0,
        duration: mobileOrTablet ? 16 : 18,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    };

    if (prefersReduced()) {
      document.documentElement.classList.remove("intro-pending");
      store.set({ logoDocked: true });
      gsap.set([bg, aside], { autoAlpha: 1, clearProps: "transform" });
      gsap.set(lines, { yPercent: 0 });
      gsap.set(asideLine, { scaleX: 1 });
      if (navItems) gsap.set(navItems, { autoAlpha: 1, clearProps: "transform" });
      setPhase("done");
      getLenis()?.start();
      return;
    }

    if (!withVideoTransition) {
      document.documentElement.classList.remove("intro-pending");
      store.set({ logoDocked: true });
      if (window.scrollY > 40) {
        gsap.set([bg, aside], { autoAlpha: 1 });
        gsap.set(lines, { yPercent: 0 });
        gsap.set(asideLine, { scaleX: 1 });
        if (navItems) gsap.set(navItems, { autoAlpha: 1 });
        startDrift();
        setPhase("done");
        return;
      }

      gsap.set(lines, { yPercent: 108 });
      gsap.set(aside, { autoAlpha: 0, y: 14 });
      gsap.set(asideLine, { scaleX: 0, transformOrigin: "0 50%" });
      gsap.set(bgImg, { scale: 1.04 });

      const tl = gsap.timeline({
        onComplete: () => {
          startDrift();
          setPhase("done");
          ScrollTrigger.refresh();
        },
      });
      tl.to(bgImg, { scale: 1, duration: 1.3, ease: "power2.out" }, 0)
        .to(lines, { yPercent: 0, duration: 1.05, stagger: 0.13, ease: "power4.out" }, 0.1)
        .to(asideLine, { scaleX: 1, duration: 0.85, ease: "power3.inOut" }, 0.45)
        .to(aside, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power3.out" }, 0.5);
      return;
    }

    // Smooth cinematic transition from completed intro video -> top-left logo + dark architectural interior
    startedTransition.current = true;
    setPhase("transitioning");
    document.documentElement.classList.remove("intro-pending");

    gsap.set(bg, { autoAlpha: 0 });
    gsap.set(bgImg, { scale: 1.05 });
    gsap.set(lines, { yPercent: 108 });
    gsap.set(aside, { autoAlpha: 0, y: 16 });
    gsap.set(asideLine, { scaleX: 0, transformOrigin: "0 50%" });
    if (navItems) gsap.set(navItems, { autoAlpha: 0, x: -10 });

    const tl = gsap.timeline({
      onComplete: () => {
        store.set({ logoDocked: true });
        if (handoff) gsap.set(handoff, { autoAlpha: 0 });
        startDrift();
        setPhase("done");
        getLenis()?.start();
        ScrollTrigger.refresh();
      },
    });

    // Brief hold on final completed logo frame, then seamlessly hand off the exact centered symbol
    tl.to({}, { duration: 0.25 });

    if (handoff && navImg && videoEl) {
      const vRect = videoEl.getBoundingClientRect();
      const natW = videoEl.videoWidth || 1920;
      const natH = videoEl.videoHeight || 1080;
      const fitScale = Math.min(vRect.width / natW, vRect.height / natH);
      const renderedW = natW * fitScale;
      const renderedH = natH * fitScale;
      const renderedLeft = vRect.left + (vRect.width - renderedW) / 2;
      const renderedTop = vRect.top + (vRect.height - renderedH) / 2;

      const symLeft = renderedLeft + renderedW * (618 / 1920);
      const symTop = renderedTop + renderedH * (277 / 1080);
      const symWidth = renderedW * (655 / 1920);

      if (videoMask) {
        gsap.set(videoMask, {
          left: renderedLeft + renderedW * (650 / 1920),
          top: renderedTop + renderedH * (265 / 1080),
          width: renderedW * (630 / 1920),
          height: renderedH * (494 / 1080),
          autoAlpha: 0,
        });
      }

      gsap.set(handoff, {
        left: symLeft,
        top: symTop,
        width: symWidth,
        xPercent: 0,
        yPercent: 0,
        x: 0,
        y: 0,
        scale: 1,
        transformOrigin: "50% 50%",
        autoAlpha: 0,
      });

      const target = navImg.getBoundingClientRect();
      const start = handoff.getBoundingClientRect();
      const dx = target.left + target.width / 2 - (start.left + start.width / 2);
      const dy = target.top + target.height / 2 - (start.top + start.height / 2);
      const targetScale = start.width > 0 ? target.width / start.width : 0.25;

      // Instant 1:1 swap on the exact same tick: cover the video's static symbol and show the animated symbol
      tl.set(handoff, { autoAlpha: 1 }, 0.25);
      if (videoMask) tl.set(videoMask, { autoAlpha: 1 }, 0.25);

      tl.to(handoff, { x: dx, y: dy, scale: targetScale, duration: 1.1, ease: "expo.inOut" }, 0.25)
        .call(() => {
          store.set({ logoDocked: true });
        }, [], 1.35)
        .set(handoff, { autoAlpha: 0 }, 1.4);
    } else {
      tl.call(() => store.set({ logoDocked: true }), [], 0.9);
    }

    if (overlay) {
      tl.to(overlay, { autoAlpha: 0, duration: 0.9, ease: "power2.inOut" }, 0.28);
    }

    tl.to(bg, { autoAlpha: 1, duration: 1.15, ease: "power2.out" }, 0.32)
      .to(bgImg, { scale: 1, duration: 1.5, ease: "power2.out" }, 0.32)
      .to(navItems, { autoAlpha: 1, x: 0, duration: 0.85, ease: "power3.out" }, 0.85)
      .to(lines, { yPercent: 0, duration: 1.05, stagger: 0.14, ease: "power4.out" }, 0.78)
      .to(asideLine, { scaleX: 1, duration: 0.85, ease: "power3.inOut" }, 1.05)
      .to(aside, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power3.out" }, 1.1);
  };

  useIso(() => {
    const html = document.documentElement;
    const reduced = prefersReduced();
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    const skip = reduced || seen || Boolean(window.location.hash) || window.scrollY > 40;

    if (skip) {
      setPhase("done");
      html.classList.remove("intro-pending");
      revealHomepage(false);
    } else {
      store.set({ logoDocked: false });
      setPhase("playing");
      getLenis()?.stop();
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px) and (prefers-reduced-motion: no-preference)", () => {
      const el = root.current;
      if (!el) return;
      const bgImg = el.querySelector<HTMLElement>(".intro__bg img");
      if (!bgImg) return;
      const parallax = gsap.to(bgImg, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      return () => parallax.kill();
    });
    mm.add("(max-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = root.current;
      if (!el) return;
      const bgImg = el.querySelector<HTMLElement>(".intro__bg img");
      if (!bgImg) return;
      const parallax = gsap.to(bgImg, {
        yPercent: 3,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.7 },
      });
      return () => parallax.kill();
    });

    return () => {
      mm.revert();
      driftRef.current?.kill();
      html.classList.remove("intro-pending");
      getLenis()?.start();
      store.set({ logoDocked: true });
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const v = videoRef.current;
    if (!v) {
      revealHomepage(false);
      return;
    }

    const fallback = () => {
      if (startedTransition.current) return;
      startedTransition.current = true;
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
      revealHomepage(false);
      setPhase("done");
      getLenis()?.start();
    };

    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => fallback());
    }

    // Watchdog only guards against blocked/stalled playback before the first frame advances.
    const watchdog = window.setTimeout(() => {
      if (v.paused && v.currentTime === 0 && !startedTransition.current) {
        fallback();
      }
    }, 1600);

    return () => window.clearTimeout(watchdog);
  }, [phase]);

  const handleVideoEnded = () => {
    if (startedTransition.current) return;
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
    revealHomepage(true);
  };

  const handleVideoError = () => {
    if (startedTransition.current) return;
    startedTransition.current = true;
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
    revealHomepage(false);
    setPhase("done");
    getLenis()?.start();
  };

  const showOverlay = phase === "pending" || phase === "playing" || phase === "transitioning";

  return (
    <>
      {showOverlay && (
        <div
          ref={videoOverlay}
          className="intro-video"
          aria-hidden="true"
        >
          <video
            ref={videoRef}
            className="intro-video__player"
            src={asset("brand/auratects-intro.mp4")}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={handleVideoEnded}
            onError={handleVideoError}
          />
          <div ref={videoMaskRef} className="intro-video__mask" />
        </div>
      )}

      {showOverlay && (
        <div ref={handoffRef} className="intro__handoff" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("brand/auratects-symbol-900.webp")}
            alt=""
            width={1872}
            height={1384}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
        </div>
      )}

      <section id="intro" ref={root} className="intro" data-theme="dark" data-chapter="intro">
        <div className="intro__bg" aria-hidden="true">
          <picture>
            <source media="(max-width: 1024px)" srcSet={asset("media/auratects-mobile-hero.webp")} />
            <img
              src={asset("media/hero-interior.jpg")}
              alt=""
              width={1376}
              height={768}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className="intro__scrim" />
        </div>

        <div className="intro__content">
          <div className="intro__hero-row">
            <h1 className="intro__headline">
              <span className="sr-only">{site.name} — </span>
              {HEADLINE_LINES.map((line) => (
                <span className="line" key={line}>
                  <span>{line}</span>
                </span>
              ))}
            </h1>

            <div className="intro__aside">
              <span className="intro__aside-line" aria-hidden="true" />
              <ul className="intro__services" aria-label="Core services">
                {SERVICES_LIST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button
                type="button"
                className="intro__cta"
                onClick={() => scrollTo("#contact")}
                data-cursor="link"
              >
                <span>GET IN TOUCH</span>
                <i aria-hidden="true">→</i>
              </button>
            </div>
          </div>
        </div>

      </section>
    </>
  );
}
