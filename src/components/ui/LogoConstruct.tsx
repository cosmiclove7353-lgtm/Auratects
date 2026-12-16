import { asset } from "@/lib/asset";
import { logoGeometry as g } from "@/data/logoGeometry";

type Props = { variant?: "lockup" | "symbol"; className?: string; eager?: boolean };

/**
 * The original Auratects logo with its traced construction outlines layered exactly on top.
 * Parents animate `.lc__path` (stroke drawing) and `.lc__img` (reveal).
 */
export default function LogoConstruct({ variant = "lockup", className = "", eager }: Props) {
  const box = variant === "lockup" ? g.lockup : g.symbol;
  const src = variant === "lockup" ? asset("brand/auratects-logo-900.webp") : asset("brand/auratects-symbol-900.webp");
  return (
    <div className={`lc ${className}`} style={{ aspectRatio: `${box.w} / ${box.h}` }}>
      <svg className="lc__svg" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
        {g.sails.map((d, i) => (
          <path key={i} className="lc__path" d={d} pathLength={1} />
        ))}
        <path className="lc__path lc__path--red" d={g.redLine} pathLength={1} />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="lc__img"
        src={src}
        alt="Auratects logo"
        width={box.w}
        height={box.h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        draggable={false}
      />
    </div>
  );
}
