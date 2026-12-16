"use client";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { services } from "@/data/content";
import Img from "@/components/ui/Img";
import { pad2 } from "@/lib/utils";
import { scrollTo } from "@/lib/scroll";

/** Pinned service reel: names glide along a rail, each service reveals its own environment. */
export default function Services() {
  const root = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const n = services.length;
        const pin = q(".sv__pin")[0] as HTMLElement | undefined;
        const rail = q(".sv__rail")[0] as HTMLElement | undefined;
        const names = q(".sv__name") as HTMLElement[];
        const imgs = q(".sv__img");
        const infos = q(".sv__info");
        const digits = q(".sv__digit-col")[0] as HTMLElement | undefined;
        if (!pin || !rail || !names.length) return;

        let active = -1;
        const railX = (i: number) => -names[i].offsetLeft;
        gsap.set(imgs, { clipPath: "inset(0% 0% 0% 100%)" });
        gsap.set(imgs[0], { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(infos, { autoAlpha: 0 });

        const setActive = (index: number) => {
          if (index === active) return;
          const dir = index > active ? 1 : -1;
          const previous = active;
          active = index;
          names.forEach((name, i) => name.classList.toggle("is-active", i === index));
          gsap.to(rail, { x: railX(index), duration: previous < 0 ? 0 : 0.72, ease: "power3.inOut", overwrite: true });
          if (digits) gsap.to(digits, { yPercent: -100 * (index / n), duration: previous < 0 ? 0 : 0.6, ease: "power3.inOut", overwrite: true });
          if (previous >= 0) {
            gsap.to(infos[previous], { autoAlpha: 0, y: -12 * dir, duration: 0.25, overwrite: true });
            imgs.forEach((im, k) => gsap.set(im, { zIndex: k === index ? 3 : k === previous ? 2 : 1 }));
            gsap.fromTo(
              imgs[index],
              { clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.82, ease: "expo.inOut", overwrite: true }
            );
            const innerImg = imgs[index].querySelector("img");
            if (innerImg) {
              gsap.fromTo(innerImg, { scale: 1.18 }, { scale: 1.01, duration: 1.25, ease: "power3.out", overwrite: true });
            }
          }
          gsap.fromTo(infos[index], { autoAlpha: 0, y: 14 * dir }, { autoAlpha: 1, y: 0, duration: 0.45, delay: previous < 0 ? 0 : 0.1, overwrite: true });
          gsap.fromTo(infos[index].querySelectorAll("li"), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.38, stagger: 0.04, delay: previous < 0 ? 0.08 : 0.2 });
        };

        setActive(0);
        gsap.set(rail, { x: railX(0) });

        stRef.current = ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * (n * 0.55))}`,
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999)));
            gsap.set(q(".sv__bar i"), { scaleX: self.progress });
          },
          onRefresh: () => active >= 0 && gsap.set(rail, { x: railX(active) }),
        });
        return () => { stRef.current = null; };
      });

      mm.add("(min-width: 768px) and (max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = q(".sv__pin")[0] as HTMLElement | undefined;
        const names = q(".sv__name") as HTMLElement[];
        const imgs = q(".sv__img");
        const infos = q(".sv__info");
        const digits = q(".sv__digit-col")[0] as HTMLElement | undefined;
        if (!pin || !names.length) return;
        let active = -1;
        const setActive = (index: number) => {
          if (index === active) return;
          const previous = active;
          active = index;
          names.forEach((name, i) => name.classList.toggle("is-active", i === index));
          if (previous >= 0) {
            gsap.to([imgs[previous], infos[previous]], { autoAlpha: 0, duration: 0.2, overwrite: true });
          }
          gsap.set(imgs, { zIndex: 1 });
          gsap.set(imgs[index], { zIndex: 3 });
          gsap.fromTo(imgs[index], { autoAlpha: 0, clipPath: "inset(0 0 12% 0)" }, { autoAlpha: 1, clipPath: "inset(0 0 0 0)", duration: 0.45, overwrite: true });
          gsap.fromTo(infos[index], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.32, delay: 0.08, overwrite: true });
          if (digits) gsap.to(digits, { yPercent: -100 * (index / names.length), duration: 0.35, overwrite: true });
        };
        gsap.set(q(".sv__rail"), { clearProps: "transform" });
        gsap.set(imgs, { autoAlpha: 0 });
        gsap.set(infos, { autoAlpha: 0 });
        setActive(0);
        stRef.current = ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * (services.length * 0.72))}`,
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActive(Math.min(names.length - 1, Math.floor(self.progress * names.length * 0.999)));
            gsap.set(q(".sv__bar i"), { scaleX: self.progress });
          },
        });
        return () => { stRef.current = null; };
      });

      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const n = services.length;
        const names = q(".sv__name") as HTMLElement[];
        const rail = q(".sv__rail")[0] as HTMLElement;
        const imgs = q(".sv__img");
        const infos = q(".sv__info");
        const digits = q(".sv__digit-col")[0] as HTMLElement;
        const anchor = q(".sv__frame")[0] as HTMLElement;
        let active = -1;

        // Rail offset so that the active name aligns with the left edge of the image frame.
        const railX = (i: number) => anchor.offsetLeft - names[i].offsetLeft;
        gsap.set(imgs, { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(imgs[0], { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(infos, { autoAlpha: 0 });

        const setActive = (i: number) => {
          if (i === active) return;
          const dir = i > active ? 1 : -1;
          const prev = active;
          active = i;
          names.forEach((el, k) => el.classList.toggle("is-active", k === i));
          gsap.to(rail, { x: railX(i), duration: 1, ease: "power3.inOut", overwrite: true });
          gsap.to(digits, { yPercent: -100 * (i / n), duration: 0.8, ease: "power3.inOut", overwrite: true });
          if (prev >= 0) {
            gsap.to(infos[prev], { autoAlpha: 0, y: -16 * dir, duration: 0.35, overwrite: true });
            imgs.forEach((im, k) => gsap.set(im, { zIndex: k === i ? 3 : k === prev ? 2 : 1 }));
            gsap.fromTo(imgs[i], { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "expo.inOut", overwrite: true });
            gsap.fromTo(imgs[i].querySelector("img"), { scale: 1.3 }, { scale: 1.02, duration: 1.6, ease: "power3.out", overwrite: true });
          }
          gsap.fromTo(infos[i], { autoAlpha: 0, y: 18 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, overwrite: true });
          gsap.fromTo(infos[i].querySelectorAll("li"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.05, delay: 0.3 });
        };
        setActive(0);
        gsap.set(rail, { x: railX(0) });

        stRef.current = ScrollTrigger.create({
          trigger: q(".sv__pin")[0],
          start: "top top",
          end: () => `+=${window.innerHeight * 0.55 * (n - 1) + window.innerHeight * 0.4}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (s) => {
            setActive(Math.min(n - 1, Math.floor(s.progress * n * 0.999)));
            gsap.set(q(".sv__bar i"), { scaleX: s.progress });
          },
          onRefresh: () => active >= 0 && gsap.set(rail, { x: railX(active) }),
        });
        return () => { stRef.current = null; };
      });
    },
    { scope: root }
  );

  const jump = (i: number) => {
    const st = stRef.current;
    if (!st) return;
    scrollTo(st.start + ((st.end - st.start) * (i + 0.5)) / services.length);
  };

  return (
    <section id="services" ref={root} className="sv" data-theme="dark" data-chapter="services">
      <div className="sv__pin">
        <p className="mono sv__chapter">04 — Services</p>
        <div className="sv__rail-wrap">
          <div className="sv__rail">
            {services.map((s, i) => (
              <button key={s.title} className={`sv__name ${i === 0 ? "is-active" : ""}`} onClick={() => jump(i)}>
                {s.title}
              </button>
            ))}
          </div>
        </div>

        <div className="sv__frame">
          {services.map((s, i) => (
            <div key={s.title} className="sv__img" style={{ zIndex: i === 0 ? 3 : 1 }}>
              <Img m={s.image} sizes="(max-width: 768px) 80vw, 34vw" />
            </div>
          ))}
          <span className="sv__corner sv__corner--tl" /><span className="sv__corner sv__corner--br" />
        </div>

        <div className="sv__infos">
          {services.map((s, i) => (
            <div key={s.title} className="sv__info">
              <h3 className="sr-only">{s.title}</h3>
              <p>{s.text}</p>
              <ul>
                {s.points.map((pt) => <li key={pt}><span className="mono">{pad2(i + 1)}</span>{pt}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="sv__counter" aria-hidden="true">
          <span className="sv__digit"><span className="sv__digit-col">{services.map((_, i) => <b key={i}>{pad2(i + 1)}</b>)}</span></span>
          <span className="mono">/ {pad2(services.length)}</span>
        </div>
        <div className="sv__bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
