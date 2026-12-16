Continue improving only the “From Line to Light” Transformation section for mobile and tablet devices.

Refer to the three attached screenshots and the supplied `ScrollTiltedGrid` animation source code.

## 1. Preserve the existing stage indicator

The stage indicator in the red-circled area of the first screenshot is now correctly positioned.

- Keep it in its current position.
- Preserve its existing horizontal sliding animation.
- Continue highlighting the current stage in red and displaying upcoming stages in muted grey.
- Preserve the three-stage visibility behavior.
- Do not redesign or reposition this area again.

## 2. Eliminate excessive void space

The current implementation still has a large amount of unused space below the architectural image and description.

Do not simply move the existing elements slightly.

Recompose the entire content area below the stage indicator according to the second reference screenshot.

The layout should contain:

- Main architectural transformation image.
- Current stage title and description.
- Two additional architectural views beneath the description.

Distribute these elements intelligently throughout the available viewport.

Reduce unnecessary margins, padding, fixed heights, and empty pinned areas.

Maintain the existing architectural grid background throughout the composition.

## 3. Main architectural transformation

Preserve the existing main architectural transformation, including:

- Lines
- Sketch
- Monochrome
- Colour
- Threshold
- Inhabit

For the first four stages, position the primary architectural visual prominently in the middle of the screen.

Maintain the existing desktop-style drawing animations, scan effects, measurement lines, image transitions, and scroll synchronization.

The main image should remain large enough to clearly showcase architectural details.

Do not distort the image or unnecessarily crop important portions of the building.

## 4. Add two additional architectural views

Below the main stage description, utilize the currently empty bottom area to display two additional architectural views, as marked in the second reference screenshot.

- Use different perspectives of the same architectural project.
- Use relevant existing architectural assets from the project.
- Synchronize these views with the current transformation stage wherever suitable assets are available.
- For example, Sketch should display corresponding sketch views, while Colour should display corresponding rendered views.
- Do not display unrelated architectural projects or invent assets.
- If matching stage-specific assets are unavailable, inspect the existing assets and use the most appropriate related views.

Position the two images in a balanced architectural composition.

These should not look like ordinary image cards or thumbnails.

Use clean rectangular imagery, subtle architectural framing, and intentional spacing.

Give the additional views subtle scroll-reactive reveal animations inspired by the supplied `ScrollTiltedGrid` component.

Ensure these images do not compete with the primary architectural transformation.

## 5. Redesign Threshold and Inhabit

For the final two stages, follow the third marked reference screenshot.

Instead of using the same single-image layout as the first four stages, create an alternating architectural image-and-description experience.

The composition should follow this pattern:

**First visual row**
- Architectural image on the left.
- Corresponding description on the right.

**Second visual row**
- Corresponding description on the left.
- Architectural image on the right.

Continue this alternating composition for the available architectural views.

Introduce a slight vertical offset between consecutive images to create an elegant editorial rhythm.

Use the existing Threshold exterior imagery and Inhabit interior imagery.

The images should have a strong visual presence, with enough space to appreciate architectural details.

Keep descriptions concise and relevant to their corresponding architectural views. Reuse existing content wherever available and do not invent project-specific architectural claims.

Avoid generic cards, heavy borders, excessive shadows, rounded corners, or unnecessary decorative elements.

## 6. Implement the supplied scroll-driven animation

Use the supplied `ScrollTiltedGrid` source code and reference video as the animation reference.

I want the same type of scroll-reactive architectural presentation, adapted to the existing AurAtects website.

Required animation behavior:

- Images enter the viewport with subtle perspective tilt.
- Images gradually straighten as they approach the main visible area.
- Slight blur gradually resolves into a sharp image.
- Brightness and saturation gradually return to their normal values.
- Images have subtle scaling and depth movement.
- Alternating images move from slightly different horizontal directions.
- Images smoothly tilt away as they leave the visible area.
- Descriptions reveal naturally alongside their corresponding images.
- All animation movements reverse naturally when scrolling upwards.

The effect must be controlled by scrolling, not autoplay.

Use the supplied animation calculations as the reference, including:

- Viewport-relative position.
- Smooth interpolation.
- Perspective depth.
- `rotateX`
- `rotateZ`
- `skewX`
- `translate3d`
- Dynamic blur.
- Dynamic brightness.
- Dynamic saturation.
- Dynamic image scaling.

However, do not blindly copy the supplied component.

Adapt its implementation to the existing project architecture, animation system, styling, and responsive layout.

The reference uses relatively strong values such as `maxTilt: 62` and `maxBlur: 7`. Tune these values for mobile so the movement remains cinematic without becoming exaggerated or making the architectural imagery difficult to see.

Do not initialize another root-level ReactLenis instance. Reuse the website's existing smooth-scroll system.

Do not introduce unnecessary dependencies if the same animation can be implemented using the existing GSAP, ScrollTrigger, and CSS architecture.

Use proper cleanup and ensure compatibility with reduced-motion preferences.

## 7. Make mobile scrolling faster

Currently, the Transformation section takes too long to scroll through on mobile devices.

- Reduce the mobile-specific scroll distances and pinning durations.
- Aim for approximately 25–35% less scrolling than the current mobile implementation as an initial target.
- Ensure each transformation stage still receives enough time to be understood.
- Remove unnecessary delays between stages.
- Avoid empty scrolling intervals where nothing changes.
- Keep the scrolling natural, responsive, and smooth.
- Do not make transitions abrupt or skip animation stages.
- Allow users to comfortably scroll through the final architectural slideshow.

Only adjust the mobile and tablet scrolling behavior of this section.

Do not change global scrolling speed or desktop animation durations.

## 8. Visual consistency

Preserve the existing:

- Architectural grid background.
- Technical drawing aesthetic.
- Red accent colour.
- Section heading.
- Stage indicator.
- Stage counter.
- Measurement lines.
- Invert Colour functionality.
- Original architectural assets.
- Existing typography.
- Desktop transformation behavior.

The new image compositions must feel integrated into the existing architectural drawing sheet rather than appearing like a separate generic gallery.

## 9. Mobile and tablet adaptation

Build the composition specifically for mobile and tablet devices.

- Use the available screen width and height intelligently.
- Prevent images and descriptions from overlapping.
- Keep architectural images properly aligned.
- Maintain readable descriptions.
- Prevent horizontal overflow during perspective animations.
- Adapt image sizes, offsets, and animation intensity for different viewport dimensions.
- Use the extra space available on tablets without introducing unnecessary gaps.
- Ensure the section transitions naturally into the following website section.

## 10. Mandatory verification

Run the website and visually inspect the Transformation section in mobile and tablet viewports.

Scroll through every stage in both directions.

Verify that:

- The existing circled stage indicator remains unchanged.
- The excessive bottom void space is eliminated.
- Additional architectural views are correctly positioned.
- The first four transformation stages remain functional.
- Threshold and Inhabit use alternating image-and-description compositions.
- The scroll-driven perspective animation matches the supplied reference.
- Mobile scrolling is noticeably faster.
- Images, descriptions, and stage indicators remain synchronized.
- No duplicate scrolling instances, GSAP target errors, or animation conflicts exist.

Run `npx tsc --noEmit` and `npm run build`.

## Strict restrictions

- Do not modify the completed Home / Hero section.
- Do not modify any other website section.
- Do not change the desktop UI or desktop animations.
- Do not reposition the existing stage indicator.
- Do not remove working functionality.
- Do not introduce an infinite-looping gallery.
- Do not implement a generic carousel.
- Do not reproduce the red boxes or handwritten annotations from the screenshots.

Implement the changes directly in the existing codebase and visually verify the results.

The final mobile experience should resemble a creative, interactive architectural exhibition, with properly utilized screen space, scroll-driven architectural perspectives, alternating image compositions, and smooth cinematic movement.

"use client";

import { cn } from "@/lib/utils";
import { useReducedMotion } from "framer-motion";
import ReactLenis from "lenis/react";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface ScrollTiltedGridImage {
  src: string;
  alt: string;
}

export interface ScrollTiltedGridProps {
  images: readonly ScrollTiltedGridImage[];
  loop?: boolean;
  initialCycles?: number;
  maxCycles?: number;
  smoothScroll?: boolean;
  aspectRatio?: string;
  perspective?: number;
  maxTilt?: number;
  maxBlur?: number;
  rounded?: string;
  sectionPadding?: string;
  className?: string;
}

type TileVariables = CSSProperties & {
  "--tile-blur": string;
  "--tile-brightness": number;
  "--tile-saturation": number;
  "--tile-transform": string;
  "--tile-image-scale": number;
};

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function GalleryTile({
  image,
  index,
  aspectRatio,
  perspective,
  maxTilt,
  maxBlur,
  rounded,
  reduceMotion,
}: {
  image: ScrollTiltedGridImage;
  index: number;
  aspectRatio: string;
  perspective: number;
  maxTilt: number;
  maxBlur: number;
  rounded: string;
  reduceMotion: boolean;
}) {
  const tileRef = useRef<HTMLElement>(null);
  const side = index % 2 === 0 ? -1 : 1;

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile || reduceMotion) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = tile.getBoundingClientRect();
      const travel = window.innerHeight + rect.height;
      const position = clamp((window.innerHeight - rect.top) / travel);
      const distance = Math.abs(position - 0.5) * 2;
      const signed = (position - 0.5) * 2;
      const eased = distance * distance * (3 - 2 * distance);
      const x = side * eased * 18;
      const y = -signed * eased * 24;
      const tilt = -signed * maxTilt;
      const roll = side * signed * 3;
      const skew = -side * signed * 7;

      tile.style.setProperty("--tile-blur", `${eased * maxBlur}px`);
      tile.style.setProperty("--tile-brightness", String(1 - eased * 0.5));
      tile.style.setProperty("--tile-saturation", String(1 - eased * 0.5));
      tile.style.setProperty("--tile-image-scale", String(1.03 + eased * 0.15));
      tile.style.setProperty(
        "--tile-transform",
        `translate3d(${x}%, ${y}%, ${eased * 180}px) rotateX(${tilt}deg) rotateZ(${roll}deg) skewX(${skew}deg)`,
      );
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(tile);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [maxBlur, maxTilt, reduceMotion, side]);

  const variables: TileVariables = {
    aspectRatio,
    borderRadius: rounded,
    perspective,
    "--tile-blur": "0px",
    "--tile-brightness": 1,
    "--tile-saturation": 1,
    "--tile-transform": "translate3d(0, 0, 0)",
    "--tile-image-scale": 1.03,
  };

  return (
    <figure
      ref={tileRef}
      className={cn("m-0", side > 0 && "pt-12 sm:pt-24")}
      style={variables}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden border border-black/10 bg-neutral-200 shadow-[0_24px_80px_rgba(20,18,14,0.16)] dark:border-white/10 dark:bg-neutral-900 dark:shadow-[0_24px_90px_rgba(0,0,0,0.45)]",
          !reduceMotion &&
            "[filter:blur(var(--tile-blur))_brightness(var(--tile-brightness))_saturate(var(--tile-saturation))] [transform:var(--tile-transform)] [transform-style:preserve-3d]",
        )}
        style={{ aspectRatio, borderRadius: rounded }}
      >
        <img
          src={image.src}
          alt={image.alt}
          className={cn(
            "h-full w-full object-cover",
            !reduceMotion && "[transform:scale(var(--tile-image-scale))]",
          )}
          loading={index < 4 ? "eager" : "lazy"}
          draggable={false}
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/10" />
      </div>
    </figure>
  );
}

export function ScrollTiltedGrid({
  images,
  loop = false,
  initialCycles = 2,
  maxCycles = 4,
  smoothScroll = true,
  aspectRatio = "4 / 5",
  perspective = 1000,
  maxTilt = 62,
  maxBlur = 7,
  rounded = "0.25rem",
  sectionPadding = "18vh",
  className,
}: ScrollTiltedGridProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const cycleLimit = Math.max(1, maxCycles);
  const [cycleCount, setCycleCount] = useState(() =>
    clamp(initialCycles, 1, cycleLimit),
  );
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marker = loadMoreRef.current;
    if (!loop || !marker) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setCycleCount((count) => Math.min(cycleLimit, count + 1));
        }
      },
      { rootMargin: "1200px 0px" },
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [cycleLimit, loop]);

  const tiles = useMemo(
    () =>
      Array.from({ length: loop ? cycleCount : 1 }, (_, cycle) =>
        images.map((image, index) => ({ cycle, image, index })),
      ).flat(),
    [cycleCount, images, loop],
  );

  const gallery = (
    <section
      className={cn("relative w-full overflow-hidden", className)}
      aria-label="Scroll-reactive image gallery"
    >
      <div
        className="mx-auto grid w-full max-w-5xl grid-cols-2 items-start gap-x-4 gap-y-16 px-4 sm:gap-x-10 sm:gap-y-28 sm:px-10 lg:gap-x-16"
        style={{ paddingBlock: sectionPadding }}
      >
        {tiles.map(({ cycle, image, index }) => (
          <GalleryTile
            key={`${cycle}-${index}-${image.src}`}
            image={image}
            index={index}
            aspectRatio={aspectRatio}
            perspective={perspective}
            maxTilt={maxTilt}
            maxBlur={maxBlur}
            rounded={rounded}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
      {loop && cycleCount < cycleLimit ? (
        <div ref={loadMoreRef} className="h-px" aria-hidden />
      ) : null}
    </section>
  );

  return smoothScroll && !reduceMotion ? (
    <ReactLenis
      root
      options={{ autoRaf: true, lerp: 0.075, wheelMultiplier: 0.85 }}
    >
      {gallery}
    </ReactLenis>
  ) : (
    gallery
  );
}
