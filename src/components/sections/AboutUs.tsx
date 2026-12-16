"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { gsap, useGSAP, MOTION, ScrollTrigger } from "@/lib/gsap";
import teamData from "@/data/aboutUs.json";
import { pad2 } from "@/lib/utils";

export type TeamMember = {
  id: string;
  name: string;
  designation: string;
  image: string;
  order: number;
  imagePosition?: string;
  imageScale?: number;
  description?: string;
};

export type TeamGroup = {
  heading: string;
  image: string;
  alt?: string;
};

type AboutUsConfig = {
  members: TeamMember[];
  group: TeamGroup;
};

const config = teamData as AboutUsConfig;

export default function AboutUs() {
  const root = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<SVGCircleElement>(null);
  const logoAnchorRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const members = useMemo<TeamMember[]>(() => {
    return [...config.members].sort((a, b) => a.order - b.order);
  }, []);
  const group = config.group;

  // Preload all team portraits and group photo before scroll reveals begin
  useEffect(() => {
    members.forEach((m) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = asset(m.image.replace(/^\//, ""));
    });
    if (group?.image) {
      const gImg = new window.Image();
      gImg.decoding = "async";
      gImg.src = asset(group.image.replace(/^\//, ""));
    }
  }, [members, group]);

  // Center intro logo inside the SVG architectural circle and apply subtle cursor-responsive tilt
  useEffect(() => {
    const pinEl = root.current?.querySelector<HTMLElement>(".ab__pin");
    const introEl = introRef.current;
    const orbitEl = orbitRef.current;
    const anchorEl = logoAnchorRef.current;
    const logoEl = logoRef.current;
    if (!pinEl || !introEl || !orbitEl || !anchorEl || !logoEl) return;

    const syncCenter = () => {
      const parentEl = (anchorEl.offsetParent as HTMLElement | null) ?? introEl;
      const pr = parentEl.getBoundingClientRect();
      const cr = orbitEl.getBoundingClientRect();
      if (pr.width < 10 || cr.width < 10) return;
      const cx = cr.left + cr.width * 0.5 - pr.left;
      const cy = cr.top + cr.height * 0.5 - pr.top;
      anchorEl.style.left = `${cx}px`;
      anchorEl.style.top = `${cy}px`;
      const size = Math.round(Math.min(Math.max(cr.width * 0.48, 88), 164));
      logoEl.style.width = `${size}px`;
    };

    syncCenter();
    const ro = new ResizeObserver(syncCenter);
    ro.observe(introEl);

    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) {
      return () => ro.disconnect();
    }

    let targetX = 0;
    let targetY = 0;
    let targetRx = 0;
    let targetRy = 0;
    let curX = 0;
    let curY = 0;
    let curRx = 0;
    let curRy = 0;
    let rafId = 0;
    let idleTimer = 0;

    const tick = () => {
      const k = 0.075;
      curX += (targetX - curX) * k;
      curY += (targetY - curY) * k;
      curRx += (targetRx - curRx) * k;
      curRy += (targetRy - curRy) * k;

      logoEl.style.transform = `perspective(700px) translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;

      const settled =
        Math.abs(targetX - curX) < 0.03 &&
        Math.abs(targetY - curY) < 0.03 &&
        Math.abs(targetRx - curRx) < 0.02 &&
        Math.abs(targetRy - curRy) < 0.02;

      if (settled && targetX === 0 && targetY === 0) {
        logoEl.style.transform = "perspective(700px) translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg)";
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const resetTargets = () => {
      targetX = 0;
      targetY = 0;
      targetRx = 0;
      targetRy = 0;
      startLoop();
    };

    const onMove = (e: MouseEvent) => {
      const r = pinEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      targetX = nx * 12;
      targetY = ny * 12;
      targetRy = nx * 2.6;
      targetRx = -ny * 2.6;
      startLoop();
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(resetTargets, 900);
    };

    pinEl.addEventListener("mousemove", onMove, { passive: true });
    pinEl.addEventListener("mouseleave", resetTargets);

    return () => {
      ro.disconnect();
      pinEl.removeEventListener("mousemove", onMove);
      pinEl.removeEventListener("mouseleave", resetTargets);
      window.clearTimeout(idleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        const pin = q(".ab__pin")[0] as HTMLElement | undefined;
        const intro = q(".ab__intro")[0] as HTMLElement | undefined;
        const groupEl = q(".ab__group")[0] as HTMLElement | undefined;
        const groupTitle = q(".ab__group-title")[0] as HTMLElement | undefined;
        const groupMedia = q(".ab__group-media")[0] as HTMLElement | undefined;
        const camRig = q(".ab__cam-rig")[0] as HTMLElement | undefined;
        const world = q(".ab__world")[0] as HTMLElement | undefined;
        const stations = q(".ab__station") as HTMLElement[];
        const n = members.length;
        if (!pin || !camRig || !world || !n || !stations.length) return;

        const isDesktop = window.innerWidth >= 900;
        const isMobile = window.innerWidth <= 767;
        // Desktop keeps full lateral zigzag; mobile uses subtle viewport-safe 3D drift; tablet (768-899) stays unchanged.
        const xSpread = isDesktop ? 540 : isMobile ? 120 : 0;
        const zStep = isDesktop ? 1200 : isMobile ? 520 : 460;
        const camTurnDeg = isDesktop ? 7.5 : isMobile ? 3.2 : 0;
        const stationAngleDeg = isDesktop ? 11 : isMobile ? 4.5 : 0;

        // Position all stations at alternating X and receding Z depths, keeping Y = 0 constant.
        // Odd members (01, 03, 05 -> i=0,2,4): Portrait Right (+X); Even members (02, 04, 06 -> i=1,3,5): Portrait Left (-X).
        const stationCoords = members.map((_, i) => ({
          x: (i % 2 === 0 ? 0.5 : -0.5) * xSpread,
          z: -i * zStep,
          restRotY: i === 0 ? 0 : (i % 2 === 0 ? -1 : 1) * stationAngleDeg,
        }));

        stations.forEach((station, i) => {
          const slot = station.querySelector(".ab__portrait-slot") as HTMLElement | null;
          const info = station.querySelector(".ab__info") as HTMLElement | null;

          gsap.set(station, {
            x: stationCoords[i].x,
            y: 0,
            z: stationCoords[i].z,
            rotationY: stationCoords[i].restRotY,
            autoAlpha: i === 0 ? 1 : 0,
          });

          if (i === 0) {
            // Only Member 01 uses the bottom-to-top portrait mask reveal + sequential text
            if (slot) {
              slot.style.setProperty("--ab-rev", "0");
              gsap.set(slot, { autoAlpha: 0 });
            }
            if (info) {
              gsap.set(info, { autoAlpha: 0 });
              gsap.set(info.querySelector(".ab__rule"), { scaleX: 0 });
              gsap.set(info.querySelector(".ab__name"), { yPercent: 105, autoAlpha: 0 });
              gsap.set(info.querySelector(".ab__role"), { yPercent: 105, autoAlpha: 0 });
              const bio = info.querySelector(".ab__bio");
              if (bio) gsap.set(bio, { y: 14, autoAlpha: 0 });
            }
          } else {
            // Members 02–06: text fades in cleanly on arrival
            if (slot) {
              slot.style.setProperty("--ab-rev", "1");
              gsap.set(slot, { autoAlpha: 1 });
            }
            if (info) {
              gsap.set(info, { autoAlpha: 0 });
              gsap.set(info.querySelector(".ab__rule"), { scaleX: 1 });
              gsap.set(info.querySelector(".ab__name"), { yPercent: 0, autoAlpha: 1 });
              gsap.set(info.querySelector(".ab__role"), { yPercent: 0, autoAlpha: 1 });
              const bio = info.querySelector(".ab__bio");
              if (bio) gsap.set(bio, { y: 0, autoAlpha: 1 });
            }
          }
        });

        // Start intro immediately visible; hide group slide until after Member 06; center camera on Member 01
        if (intro) gsap.set(intro, { autoAlpha: 1, y: 0 });
        if (groupEl) gsap.set(groupEl, { autoAlpha: 0 });
        if (groupTitle) gsap.set(groupTitle, { autoAlpha: 0, y: 18 });
        if (groupMedia) gsap.set(groupMedia, { autoAlpha: 0, scale: 0.97 });
        gsap.set(camRig, { z: 0, rotationY: 0 });
        gsap.set(world, { x: -stationCoords[0].x, y: 0, z: -stationCoords[0].z });

        const memberWindowStarts: number[] = [];

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () =>
              `+=${Math.round(
                window.innerHeight *
                  (isMobile
                    ? Math.max(2.0, (n + (groupEl ? 1 : 0)) * 0.85 + 0.35)
                    : Math.max(2.2, (n + (groupEl ? 1 : 0)) * 1.2 + 0.55))
              )}`,
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => playIntroText(),
            onEnterBack: (self) => {
              if (self.progress < 0.12) playIntroText();
            },
            onUpdate: (self) => {
              const dur = tl.duration() || 1;
              const curTime = self.progress * dur;
              let idx = 0;
              for (let k = 0; k < memberWindowStarts.length; k++) {
                if (curTime >= memberWindowStarts[k]) idx = k;
              }
              setActiveIdx((prev) => (prev === idx ? prev : idx));
            },
          },
        });

        // Cinematic line-by-line reveal for the introductory heading & description (replays on every revisit)
        const introLines = q(".ab__intro-line") as HTMLElement[];
        const introSubLines = q(".ab__intro-sub-line") as HTMLElement[];
        const introRule = q(".ab__intro-rule")[0] as HTMLElement | undefined;
        let introActive = false;
        let introTl: gsap.core.Timeline | null = null;

        const resetIntroText = () => {
          introActive = false;
          introTl?.kill();
          introTl = null;
          if (introRule) gsap.set(introRule, { scaleX: 0, transformOrigin: "left" });
          if (introLines.length) gsap.set(introLines, { yPercent: 108, autoAlpha: 0 });
          if (introSubLines.length) gsap.set(introSubLines, { yPercent: 100, autoAlpha: 0 });
        };

        resetIntroText();

        function playIntroText() {
          if (introActive) return;
          introActive = true;
          introTl?.kill();
          if (introRule) gsap.set(introRule, { scaleX: 0, transformOrigin: "left" });
          if (introLines.length) gsap.set(introLines, { yPercent: 108, autoAlpha: 0 });
          if (introSubLines.length) gsap.set(introSubLines, { yPercent: 100, autoAlpha: 0 });

          introTl = gsap.timeline();
          if (introRule) {
            introTl.to(introRule, { scaleX: 1, duration: 0.55, ease: "power3.out" }, 0);
          }
          if (introLines.length) {
            introTl.to(
              introLines,
              { yPercent: 0, autoAlpha: 1, duration: 0.75, stagger: 0.14, ease: "power3.out" },
              0.08
            );
          }
          if (introSubLines.length) {
            introTl.to(
              introSubLines,
              { yPercent: 0, autoAlpha: 1, duration: 0.7, stagger: 0.14, ease: "power2.out" },
              0.68
            );
          }
        }

        let io: IntersectionObserver | null = null;
        if (intro) {
          io = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (entry.isIntersecting) {
                playIntroText();
              } else {
                resetIntroText();
              }
            },
            { threshold: 0 }
          );
          io.observe(pin);
        }

        let t = 0;
        // Scroll-driven subtle parallax on mobile intro logo during initial hold (since touch has no hover)
        if (isMobile && logoRef.current) {
          tl.fromTo(
            logoRef.current,
            { y: 0, scale: 1 },
            { y: -12, scale: 1.05, duration: 0.45, ease: "sine.inOut" },
            0
          );
        }
        // Hold completed introduction so Process scroll momentum never prematurely reveals Member 01
        tl.to({}, { duration: isMobile ? 0.4 : 0.55 }, t);
        t += isMobile ? 0.4 : 0.55;

        members.forEach((_, i) => {
          const station = stations[i];
          memberWindowStarts.push(i === 0 ? 0 : t - 0.36);

          if (i === 0) {
            // Smoothly fade architectural intro as Member 01's bottom-to-top portrait reveal begins
            if (intro) {
              tl.to(intro, { autoAlpha: 0, y: -16, duration: 0.28, ease: "power2.inOut" }, t);
            }

            // Member 01 only: bottom-to-top portrait reveal, then name/designation/bio
            const slot = station.querySelector(".ab__portrait-slot") as HTMLElement | null;
            const info = station.querySelector(".ab__info") as HTMLElement | null;
            const rule = info?.querySelector(".ab__rule") ?? null;
            const nameEl = info?.querySelector(".ab__name") ?? null;
            const roleEl = info?.querySelector(".ab__role") ?? null;
            const bioEl = info?.querySelector(".ab__bio") ?? null;

            if (slot) {
              tl.to(slot, { autoAlpha: 1, duration: 0.12, ease: "power1.out" }, t);
              tl.to(
                slot,
                {
                  "--ab-rev": 1,
                  duration: 0.4,
                  ease: "power2.out",
                } as gsap.TweenVars,
                t
              );
            }
            t += 0.41;

            if (info) tl.set(info, { autoAlpha: 1 }, t);
            if (rule) {
              tl.to(rule, { scaleX: 1, duration: 0.14, ease: "power3.out" }, t + 0.01);
            }
            if (nameEl) {
              tl.to(nameEl, { yPercent: 0, autoAlpha: 1, duration: 0.16, ease: "power3.out" }, t + 0.03);
            }
            if (roleEl) {
              tl.to(roleEl, { yPercent: 0, autoAlpha: 1, duration: 0.14, ease: "power3.out" }, t + 0.11);
            }
            if (bioEl) {
              tl.to(bioEl, { y: 0, autoAlpha: 1, duration: 0.14, ease: "power2.out" }, t + 0.16);
            }
            t += 0.30;
          }

          // Reading hold on settled station
          tl.to({}, { duration: i === 0 ? 0.20 : 0.26 }, t);
          t += i === 0 ? 0.20 : 0.26;

          // Continuous 3D X-Z spatial gallery transition (Y stays constant at 0):
          // Camera travels through depth while alternating left and right,
          // outgoing station recedes/sweeps past, next station fades in only as transition begins.
          if (i < n - 1) {
            const nextStation = stations[i + 1];
            const dir = i % 2 === 0 ? -1 : 1; // -1: right->left, +1: left->right
            const transDur = 0.76;

            // Simultaneous X & Z travel through the 3D gallery (Y = 0)
            tl.to(
              world,
              {
                x: -stationCoords[i + 1].x,
                z: -stationCoords[i + 1].z,
                duration: transDur,
                ease: "power2.inOut",
              },
              t
            );

            // Natural perspective yaw & subtle depth breathing during travel, settling at 0
            tl.to(
              camRig,
              {
                z: isDesktop ? -220 : -120,
                rotationY: -dir * camTurnDeg,
                duration: transDur * 0.45,
                ease: "sine.inOut",
              },
              t
            );
            tl.to(
              camRig,
              {
                z: 0,
                rotationY: 0,
                duration: transDur * 0.55,
                ease: "sine.out",
              },
              t + transDur * 0.45
            );

            const nextInfo = nextStation.querySelector(".ab__info") as HTMLElement | null;
            const outInfo = station.querySelector(".ab__info") as HTMLElement | null;
            const nextSlot = nextStation.querySelector(".ab__portrait-slot") as HTMLElement | null;

            // Outgoing station angles slightly & fades cleanly as camera moves away
            if (outInfo) {
              tl.to(outInfo, { autoAlpha: 0, duration: transDur * 0.34, ease: "power1.in" }, t);
            }
            tl.to(
              station,
              {
                autoAlpha: 0,
                rotationY: dir * stationAngleDeg,
                duration: transDur * 0.52,
                ease: "power2.in",
              },
              t + transDur * 0.04
            );

            // Incoming station advances from background depth, levels to 0deg, and fades into clarity
            tl.to(
              nextStation,
              {
                autoAlpha: 1,
                rotationY: 0,
                duration: transDur * 0.68,
                ease: "power2.out",
              },
              t + transDur * 0.22
            );
            if (isMobile && nextSlot) {
              tl.fromTo(
                nextSlot,
                { x: dir * -16 },
                { x: 0, duration: transDur * 0.62, ease: "power2.out" },
                t + transDur * 0.24
              );
            }
            if (nextInfo) {
              tl.to(nextInfo, { autoAlpha: 1, duration: transDur * 0.45, ease: "power2.out" }, t + transDur * 0.45);
              if (isMobile) {
                const nRule = nextInfo.querySelector(".ab__rule");
                const nName = nextInfo.querySelector(".ab__name");
                const nRole = nextInfo.querySelector(".ab__role");
                const nBioPs = nextInfo.querySelectorAll(".ab__bio p");
                if (nRule) tl.fromTo(nRule, { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.out" }, t + transDur * 0.42);
                if (nName) tl.fromTo(nName, { yPercent: 32, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.26, ease: "power3.out" }, t + transDur * 0.46);
                if (nRole) tl.fromTo(nRole, { yPercent: 32, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.24, ease: "power3.out" }, t + transDur * 0.54);
                if (nBioPs.length) {
                  tl.fromTo(nBioPs, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, stagger: 0.05, ease: "power2.out" }, t + transDur * 0.60);
                }
              }
            }

            t += transDur;
          }
        });

        // Final group team presentation after the sixth individual member
        if (groupEl) {
          const lastStation = stations[n - 1];
          const lastInfo = lastStation?.querySelector(".ab__info") as HTMLElement | null;

          if (lastInfo) {
            tl.to(lastInfo, { autoAlpha: 0, duration: 0.28, ease: "power1.in" }, t);
          }
          if (lastStation) {
            tl.to(lastStation, { autoAlpha: 0, z: 220, duration: 0.42, ease: "power2.in" }, t + 0.04);
          }

          // Smooth overlapping cinematic fade into group presentation
          tl.to(groupEl, { autoAlpha: 1, duration: 0.14, ease: "power1.out" }, t + 0.14);
          if (groupTitle) {
            tl.to(groupTitle, { autoAlpha: 1, y: 0, duration: 0.38, ease: "power3.out" }, t + 0.16);
          }
          if (groupMedia) {
            tl.to(groupMedia, { autoAlpha: 1, scale: 1, duration: 0.48, ease: "power2.out" }, t + 0.22);
          }
          t += 0.7;

          // Hold group team photograph cleanly before releasing into Contact
          tl.to({}, { duration: 0.45 }, t);
        }

        ScrollTrigger.refresh();
        return () => {
          io?.disconnect();
        };
      });
    },
    { scope: root, dependencies: [members.length] }
  );

  return (
    <section id="about-us" ref={root} className="ab" data-theme="dark" data-chapter="about-us">
      <div className="ab__pin">
        <header className="ab__top">
          <p className="mono ab__kicker">06 — About Us</p>
          {members.length > 0 && (
            <span className="mono ab__counter" aria-live="polite">
              {pad2(activeIdx + 1)} / {pad2(members.length)}
            </span>
          )}
        </header>

        <div className="ab__viewport">
          {/* Immediate architectural opening composition (visible on entry, fades into Member 01) */}
          <div ref={introRef} className="ab__intro" aria-hidden="false">
            <p className="ab__intro-m-top" aria-hidden="true">
              <span className="ab__intro-line-mask">
                <span className="ab__intro-line">The people behind</span>
              </span>
              <span className="ab__intro-line-mask">
                <span className="ab__intro-line">the spaces.</span>
              </span>
            </p>

            <div className="ab__intro-visual">
              <svg
                className="ab__intro-svg"
                viewBox="0 0 1200 720"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
              {/* Fine horizontal & vertical construction axes */}
              <g className="ab__svg-axes">
                <line className="ab__draw ab__draw--slow" x1="80" y1="360" x2="1120" y2="360" />
                <line className="ab__draw ab__draw--slow" x1="760" y1="60" x2="760" y2="660" />
                <line className="ab__draw" x1="160" y1="180" x2="1080" y2="180" />
                <line className="ab__draw" x1="160" y1="540" x2="1080" y2="540" />
              </g>

              {/* Intersecting perspective diagonals */}
              <g className="ab__svg-diags">
                <line className="ab__draw" x1="420" y1="70" x2="1120" y2="650" />
                <line className="ab__draw" x1="1120" y1="70" x2="420" y2="650" />
                <line className="ab__draw ab__draw--faint" x1="560" y1="40" x2="960" y2="680" />
              </g>

              {/* Minimal wireframe architectural elevation & nested perspective frames */}
              <g className="ab__svg-wire">
                <rect className="ab__draw" x="590" y="160" width="340" height="400" />
                <rect className="ab__draw ab__draw--faint" x="630" y="200" width="260" height="320" />
                <polyline className="ab__draw" points="590,260 760,120 930,260" />
              </g>

              {/* Animated compass arcs & orbital geometry */}
              <g className="ab__svg-orbit">
                <circle className="ab__draw ab__orbit-cw" cx="760" cy="360" r="220" strokeDasharray="6 10" />
                <circle ref={orbitRef} className="ab__draw ab__orbit-ccw" cx="760" cy="360" r="145" />
                <path className="ab__draw ab__orbit-arc" d="M 590 360 A 170 170 0 0 1 880 240" />
                <path className="ab__draw ab__orbit-arc" d="M 930 360 A 170 170 0 0 1 640 480" />
              </g>

              {/* Small measurement tick markers */}
              <g className="ab__svg-ticks">
                <line x1="752" y1="140" x2="768" y2="140" />
                <line x1="752" y1="580" x2="768" y2="580" />
                <line x1="540" y1="352" x2="540" y2="368" />
                <line x1="980" y1="352" x2="980" y2="368" />
                <circle cx="760" cy="360" r="3" />
              </g>
              </svg>

              {/* Centered Auratects symbol inside the architectural circles */}
              <div ref={logoAnchorRef} className="ab__intro-logo-anchor" aria-hidden="true">
                <div ref={logoRef} className="ab__intro-logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset("brand/auratects-symbol-900.webp")}
                    alt=""
                    width={150}
                    height={110}
                    draggable={false}
                  />
                </div>
              </div>
            </div>

            <div className="ab__intro-copy">
              <i className="ab__intro-rule" aria-hidden="true" />
              <h2 className="ab__intro-title">
                <span className="ab__intro-line-mask">
                  <span className="ab__intro-line">The people behind</span>
                </span>
                <span className="ab__intro-line-mask">
                  <span className="ab__intro-line">the spaces.</span>
                </span>
              </h2>
              <p className="ab__intro-sub">
                <span className="ab__intro-sub-mask">
                  <span className="ab__intro-sub-line">A collective of architects, designers and creative minds</span>
                </span>
                <span className="ab__intro-sub-mask">
                  <span className="ab__intro-sub-line">shaping meaningful environments.</span>
                </span>
              </p>
            </div>
          </div>

          <div className="ab__cam-rig">
            <div className="ab__world">
              {members.map((m, i) => {
                // Odd-numbered members (01, 03, 05) -> Portrait Right; Even-numbered (02, 04, 06) -> Portrait Left
                const isImageRight = i % 2 === 0;
                return (
                  <article
                    key={m.id}
                    className={`ab__station${isImageRight ? " ab__station--flip" : ""}`}
                    data-member-index={i}
                    data-layout={isImageRight ? "image-right" : "image-left"}
                  >
                    <div className="ab__stage">
                      {/* Portrait column — Right for odd orders (1,3,5), Left for even orders (2,4,6) */}
                      <div className="ab__portrait-col">
                        <div className="ab__portrait-slot">
                          <div className="ab__portrait-frame">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset(m.image.replace(/^\//, ""))}
                              alt={`${m.name} — ${m.designation}`}
                              className="ab__portrait-img"
                              decoding="async"
                              style={{
                                objectPosition: m.imagePosition ?? "center bottom",
                                transform: m.imageScale && m.imageScale !== 1 ? `scale(${m.imageScale})` : undefined,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Text column — Opposite side of portrait */}
                      <div className="ab__info-col">
                        <div className="ab__info">
                          <i className="ab__rule" aria-hidden="true" />
                          <div className="ab__name-mask">
                            <h2 className="ab__name">{m.name}</h2>
                          </div>
                          <div className="ab__role-mask">
                            <p className="ab__role">{m.designation}</p>
                          </div>
                          {m.description && (
                            <div className="ab__bio">
                              {m.description.split(/\n\s*\n/).map((paragraph, paragraphIndex) => (
                                <p key={paragraphIndex}>{paragraph}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Final Group Team Presentation */}
          {group?.image && (
            <div className="ab__group">
              <h2 className="ab__group-title">{group.heading}</h2>
              <div className="ab__group-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(group.image.replace(/^\//, ""))}
                  alt={group.alt ?? group.heading}
                  className="ab__group-img"
                  decoding="async"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
