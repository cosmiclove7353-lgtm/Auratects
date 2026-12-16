import type { Media } from "@/data/media";
import type { CSSProperties } from "react";

type Props = {
  m: Media;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  alt?: string;
};

/** Responsive local image (small + large webp) with lazy loading and intrinsic size to prevent layout shift. */
export default function Img({ m, sizes = "100vw", className, style, eager, alt }: Props) {
  const single = m.sm === m.src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={m.src}
      srcSet={single ? undefined : `${m.sm} 960w, ${m.src} ${m.w}w`}
      sizes={single ? undefined : sizes}
      width={m.w}
      height={m.h}
      alt={alt ?? m.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
      className={className}
      style={style}
      draggable={false}
    />
  );
}
