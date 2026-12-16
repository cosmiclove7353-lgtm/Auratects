# Auratects — architectural portfolio website (demo) ddd

An immersive, scroll-driven portfolio for **Auratects**, built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP (ScrollTrigger, Flip, SplitText) and Lenis smooth scrolling.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start      # production server
npm run build:static            # fully static site in ./out (any static host)
```

No paid API or backend is required. The enquiry form validates its fields and opens a pre-filled WhatsApp enquiry using the studio number in `src/data/site.ts`.

## Edit the content

All client-editable content lives in `src/data/`:

| File          | What it holds                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| `site.ts`     | Name, headline, navigation order, **contact details (placeholders)**, socials, project types, budget ranges |
| `projects.ts` | The 8 sample projects: text, category, images, materials                                                    |
| `content.ts`  | Copy and imagery for transformation, philosophy, approach, services, process and studio                     |
| `media.ts`    | Image registry (sizes are used to prevent layout shift)                                                     |

Images live in `public/media/` as `name.webp` (~2400 px) plus `name-sm.webp` (~960 px). To add an image: drop both files in, add its key and size to `media.ts`, then reference it with `media("key", "alt text")`. `scripts/process_images.py`, `scripts/stages.py` and `scripts/sketches.py` show how the current images were graded, and how the sketch / line / massing stages were generated from a photograph.

The logo is the supplied artwork, only cropped and placed on a transparent background (`public/brand/`). Its traced outlines in `src/data/logoGeometry.ts` are used solely for the construction-line animation.

## Structure

```
src/app/                 layout (fonts, metadata, global chrome), home page, /works/[slug]
src/components/
  sections/              Intro, Transformation, Philosophy, Approach, Works, Services, Process, Studio, Contact
  ProjectView.tsx        project detail page
  Nav, Hud, Cursor, GridCanvas, PageTransition, SmoothScroll
src/lib/                 gsap registration, Lenis helpers, small store (theme/chapter), utils
src/app/globals.css      design tokens (grid cell, colours, type) and all component styles
```

## Notes

- Every animation is gated behind `prefers-reduced-motion: no-preference`; reduced-motion users get static, fully readable layouts.
- The grid canvas, navigation and HUD invert automatically per section (`data-theme` on each section) and with the "Invert colour" toggle.
- Sample imagery comes from free stock photos (Unsplash / Pexels via open-source templates) and is for demonstration only. Replace it with the studio's own photography before launch. Projects, locations and years are illustrative, and the site makes no claims about awards, certifications or project counts.
- `npm run build:preview` makes a self-contained, relative-path version for hosts that serve the site from a sub-path.
