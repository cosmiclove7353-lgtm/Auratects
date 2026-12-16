"use client";
import { useEffect, useRef } from "react";
import { store, useStore } from "@/lib/store";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Fixed drawing-sheet furniture: invert toggle and scroll progress. */
export default function Hud() {
  const chapter = useStore((s) => s.chapter);
  const invert = useStore((s) => s.invert);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => bar.current && gsap.set(bar.current, { scaleY: s.progress }),
    });
    return () => st.kill();
  }, []);

  const invertActive = chapter === "philosophy";

  return (
    <div className="hud" aria-hidden={false}>
      <button
        className={`hud__invert ${invertActive ? "is-visible" : ""}`}
        onClick={() => invertActive && store.set({ invert: !invert })}
        aria-pressed={invert}
        aria-hidden={!invertActive}
        tabIndex={invertActive ? 0 : -1}
      >
        <i /> Invert colour
      </button>
      <div className="hud__progress" aria-hidden="true"><span ref={bar} /></div>
    </div>
  );
}
