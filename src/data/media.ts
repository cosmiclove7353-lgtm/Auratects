import { asset } from "@/lib/asset";
// Generated from /public/media. Each entry has a large (~2400px) and small (~960px) webp.
export const mediaMeta = {
  "beach-restaurant": { w: 1920, h: 1280 },
  "bronze-fins": { w: 1920, h: 1280 },
  "cabin-night": { w: 1920, h: 1280 },
  "chair-study": { w: 2400, h: 1769 },
  "courtyard-pavilion": { w: 1280, h: 853 },
  "dining-daylight": { w: 2400, h: 1595 },
  "dining-garden": { w: 1920, h: 1281 },
  "dining-pendant": { w: 2400, h: 2210 },
  "executive-office": { w: 2400, h: 1602 },
  "garden-path-night": { w: 1280, h: 833 },
  "glass-tower": { w: 1920, h: 2400 },
  "house-dusk-render": { w: 1280, h: 720 },
  "house-modern-facade": { w: 1920, h: 1237 },
  "house-night-timber": { w: 1920, h: 820 },
  "infinity-deck": { w: 1920, h: 1280 },
  "living-minimal": { w: 2400, h: 1449 },
  "living-open": { w: 1920, h: 960 },
  "living-white": { w: 1920, h: 1042 },
  "living-window": { w: 1920, h: 800 },
  "lodge-pool": { w: 1280, h: 766 },
  "lounge-sunlit": { w: 2400, h: 1590 },
  "open-office": { w: 1920, h: 904 },
  "plan-drawing": { w: 1920, h: 1281 },
  "pool-city": { w: 1280, h: 853 },
  "pool-garden": { w: 1280, h: 717 },
  "resort-garden": { w: 2400, h: 1601 },
  "site-helmet": { w: 1920, h: 800 },
  "stage-form": { w: 2000, h: 1500 },
  "stage-lines": { w: 2000, h: 1500 },
  "stage-sketch": { w: 2000, h: 1500 },
  "stair-living": { w: 1280, h: 720 },
  "suite-mountain": { w: 1920, h: 1080 },
  "suite-sea": { w: 1920, h: 1280 },
  "terrace-dusk": { w: 1920, h: 1280 },
  "tower-grid": { w: 1800, h: 2400 },
  "villa-pool-day": { w: 2400, h: 1800 },
  "walk-kitchen": { w: 1376, h: 768 },
  "walk-bedroom": { w: 1376, h: 768 },
  "walk-detail": { w: 1376, h: 768 },
  "white-facade": { w: 1920, h: 1295 },
  "white-house": { w: 1920, h: 1280 },
  "workspace-loft": { w: 1920, h: 904 },
  "sketch-villa-pool-day": { w: 1800, h: 1350 },
  "sketch-house-dusk-render": { w: 1800, h: 1012 },
  "sketch-glass-tower": { w: 1440, h: 1800 },
  "sketch-open-office": { w: 1800, h: 847 },
  "sketch-living-white": { w: 1800, h: 976 },
  "sketch-infinity-deck": { w: 1800, h: 1200 },
  "sketch-garden-path-night": { w: 1800, h: 1171 },
  "sketch-house-modern-facade": { w: 1800, h: 1159 },
} as const;

export type MediaKey = keyof typeof mediaMeta;

export type Media = { key: MediaKey; src: string; sm: string; w: number; h: number; alt: string };

const SINGLE = (k: string) => k.startsWith("stage-") || k.startsWith("sketch-") || k.startsWith("walk-");

/** Resolve a media key into image URLs. Replace files in /public/media to swap imagery. */
export function media(key: MediaKey, alt = ""): Media {
  const m = mediaMeta[key];
  const ext = key.startsWith("walk-") ? "jpg" : "webp";
  const src = asset(`media/${key}.${ext}`);
  return { key, src, sm: SINGLE(key) ? src : asset(`media/${key}-sm.webp`), w: m.w, h: m.h, alt };
}
