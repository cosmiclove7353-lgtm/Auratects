"use client";
import { asset } from "@/lib/asset";
import { useRef } from "react";
import { gsap, useGSAP, MOTION, SplitText } from "@/lib/gsap";
import { studio } from "@/data/content";
import { site } from "@/data/site";
import Img from "@/components/ui/Img";
import { pad2 } from "@/lib/utils";

export default function Studio() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(q(".st__statement")[0], { type: "words", wordsClass: "st__w" });
        gsap.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: q(".st__statement")[0], start: "top 75%", end: "bottom 45%", scrub: true } });

        gsap.fromTo(q(".st__main"), { clipPath: "inset(12% 18% 12% 18%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: q(".st__collage")[0], start: "top 85%", end: "top 25%", scrub: true } });
        gsap.fromTo(q(".st__main img"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".st__collage")[0], start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(q(".st__drawing"), { yPercent: 18 }, { yPercent: -14, ease: "none", scrollTrigger: { trigger: q(".st__collage")[0], start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(q(".st__overlay"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: q(".st__drawing")[0], start: "top 80%", end: "bottom 50%", scrub: true } });
        gsap.fromTo(q(".st__space"), { yPercent: 10, clipPath: "inset(0% 0% 100% 0%)" }, { yPercent: -6, clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: q(".st__space")[0], start: "top bottom", end: "top 35%", scrub: true } });
        q(".st__value").forEach((v) => {
          gsap.fromTo(v.querySelector(".st__rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: v, start: "top 88%" } });
          gsap.fromTo(v.querySelectorAll("h3, p, span"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, delay: 0.3, scrollTrigger: { trigger: v, start: "top 88%" } });
        });
        // Discipline band drifts with scroll velocity
        gsap.fromTo(q(".st__band-inner"), { xPercent: 0 }, { xPercent: -33.333, ease: "none", scrollTrigger: { trigger: q(".st__band")[0], start: "top bottom", end: "bottom top", scrub: 0.4 } });
      });
    },
    { scope: root }
  );

  const band = [...site.disciplines, "Visualisation", "Project Management"];

  return (
    <section id="studio" ref={root} className="st" data-theme="light" data-chapter="studio">
      <div className="st__intro">
        <p className="mono">06 — {studio.kicker}</p>
        <p className="st__statement">{studio.statement}</p>
      </div>

      <div className="st__collage">
        <figure className="st__main"><Img m={studio.images.main} sizes="(max-width: 768px) 92vw, 46vw" /></figure>
        <figure className="st__drawing">
          <Img m={studio.images.drawing} sizes="(max-width: 768px) 70vw, 30vw" />
          <div className="st__overlay" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("media/stage-lines.webp")} alt="" loading="lazy" />
          </div>
          <figcaption className="mono">Drawing table · pencil over print</figcaption>
        </figure>
        <figure className="st__space"><Img m={studio.images.space} sizes="(max-width: 768px) 92vw, 40vw" /></figure>
        <div className="st__copy">
          {studio.paragraphs.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
        </div>
      </div>

      <div className="st__values">
        {studio.values.map((v, i) => (
          <div key={v.title} className="st__value">
            <i className="st__rule" />
            <span className="mono">{pad2(i + 1)}</span>
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </div>
        ))}
      </div>

      <div className="st__band" aria-hidden="true">
        <div className="st__band-inner">
          {[0, 1, 2].map((k) => (
            <span key={k}>{band.map((b) => <em key={b + k}>{b}<i>✦</i></em>)}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
