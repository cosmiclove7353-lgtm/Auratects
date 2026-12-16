"use client";
import type { RefObject } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { store, type Theme } from "@/lib/store";

/** Every element with data-theme / data-chapter inside scope drives the global theme + chapter as it crosses mid-viewport. */
export function useSectionThemes(scope: RefObject<HTMLElement | null>, fallbackChapter = "intro") {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const secs = Array.from(root.querySelectorAll<HTMLElement>("[data-theme]"));
      const first = secs[0];
      if (first) store.set({ theme: first.dataset.theme as Theme, chapter: first.dataset.chapter ?? fallbackChapter });
      secs.forEach((s) => {
        ScrollTrigger.create({
          trigger: s,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (self.isActive) store.set({ theme: s.dataset.theme as Theme, chapter: s.dataset.chapter ?? fallbackChapter });
          },
        });
      });
    },
    { scope }
  );
}
