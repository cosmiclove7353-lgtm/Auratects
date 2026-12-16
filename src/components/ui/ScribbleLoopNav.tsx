"use client";

import { useEffect, useRef } from "react";

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type Loop = { cx: number; cy: number; rx: number; ry: number };
type Chain = { xs: Float32Array; ys: Float32Array; cum: Float32Array; bounds: number[]; loops: Loop[] };
type End = { fromU: number; toU: number; t0: number; dur: number; v0: number };

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const fix = (value: number) => value.toFixed(2);
const norm = (x: number, y: number): Pt => {
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
};

function rng(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function quad(from: Pt, control: Pt, to: Pt, steps: number) {
  const points: Pt[] = [];
  for (let index = 0; index <= steps; index++) {
    const t = index / steps, u = 1 - t;
    points.push({ x: u * u * from.x + 2 * u * t * control.x + t * t * to.x, y: u * u * from.y + 2 * u * t * control.y + t * t * to.y });
  }
  return points;
}

function cubic(from: Pt, a: Pt, b: Pt, to: Pt, steps: number) {
  const points: Pt[] = [];
  for (let index = 0; index <= steps; index++) {
    const t = index / steps, u = 1 - t;
    points.push({ x: u ** 3 * from.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t ** 3 * to.x, y: u ** 3 * from.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t ** 3 * to.y });
  }
  return points;
}

// The supplied ScribbleLoopNav chain generator, fed with the real, vertically
// positioned sidebar label boxes rather than its original horizontal row boxes.
function buildChain(boxes: Box[], size: number): Chain {
  const loops: Loop[] = [], loopPoints: Pt[][] = [], starts: Pt[] = [], startDirs: Pt[] = [], ends: Pt[] = [], endDirs: Pt[] = [];
  boxes.forEach((box, index) => {
    const random = rng(7 * 977 + index * 131 + 1), p1 = random() * TAU, p2 = random() * TAU, tilt = (-2 + (random() - 0.5) * 4) * DEG;
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, rx = box.w / 2 + size * 1.15, ry = Math.max(box.h / 2 + size * 0.62, 11);
    const startAngle = 240 * DEG, endAngle = startAngle + 310 * DEG;
    const at = (angle: number, progress: number): Pt => {
      const radial = 1 + 0.5 * (0.035 * Math.sin(2 * angle + p1) + 0.022 * Math.sin(3 * angle + p2)) + 0.04 * (progress - 0.5);
      const sin = Math.sin(angle), cos = Math.cos(angle), dx = rx * radial * cos;
      let dy = ry * radial * sin;
      if (sin < 0) dy *= 0.92;
      if (sin > 0 && cos > 0) dy += ry * 0.15 * 2.6 * sin * cos * cos;
      return { x: cx + dx * Math.cos(tilt) - dy * Math.sin(tilt), y: cy + dx * Math.sin(tilt) + dy * Math.cos(tilt) };
    };
    const join = at(startAngle, 0), joinNext = at(startAngle + 0.01, 0), startDirection = norm(joinNext.x - join.x, joinNext.y - join.y), leadIn = size * 0.9;
    const leadStart = { x: join.x - 0.6 * leadIn, y: join.y + 0.8 * leadIn }, leadControl = { x: join.x - startDirection.x * leadIn * 0.45, y: join.y - startDirection.y * leadIn * 0.45 };
    const body: Pt[] = [];
    for (let point = 1; point <= 92; point++) body.push(at(startAngle + (endAngle - startAngle) * (point / 92), point / 92));
    const end = at(endAngle, 1), endBefore = at(endAngle - 0.01, 1), endDirection = norm(end.x - endBefore.x, end.y - endBefore.y), curlSize = size * 0.55;
    const curlControl = { x: end.x + endDirection.x * curlSize * 0.45, y: end.y + endDirection.y * curlSize * 0.45 }, curlEnd = { x: end.x + curlSize * 0.95, y: end.y - curlSize * 0.45 };
    loops.push({ cx, cy, rx, ry });
    loopPoints.push([...quad(leadStart, leadControl, join, 12), ...body, ...quad(end, curlControl, curlEnd, 10).slice(1)]);
    starts.push(leadStart); startDirs.push(norm(leadControl.x - leadStart.x, leadControl.y - leadStart.y)); ends.push(curlEnd); endDirs.push(norm(curlEnd.x - curlControl.x, curlEnd.y - curlControl.y));
  });
  const segments: Pt[][] = [];
  for (let index = 0; index < boxes.length; index++) {
    segments.push(loopPoints[index]);
    if (index < boxes.length - 1) {
      const from = ends[index], to = starts[index + 1], distance = Math.hypot(to.x - from.x, to.y - from.y);
      // These cubic handles make the vertical inter-label connection bow organically.
      segments.push(cubic(from, { x: from.x + endDirs[index].x * distance * 0.35, y: from.y + endDirs[index].y * distance * 0.35 + size * 0.35 }, { x: to.x - startDirs[index + 1].x * distance * 0.1, y: to.y - startDirs[index + 1].y * distance * 0.1 + size * 0.35 }, to, 32));
    }
  }
  const all: Pt[] = [], indices: number[] = [];
  for (const segment of segments) { indices.push(all.length ? all.length - 1 : 0); all.push(...(all.length ? segment.slice(1) : segment)); }
  indices.push(all.length - 1);
  const xs = new Float32Array(all.length), ys = new Float32Array(all.length), cum = new Float32Array(all.length);
  all.forEach((point, index) => { xs[index] = point.x; ys[index] = point.y; cum[index] = index ? cum[index - 1] + Math.hypot(xs[index] - xs[index - 1], ys[index] - ys[index - 1]) : 0; });
  return { xs, ys, cum, bounds: indices.map((index) => cum[index]), loops };
}

function search(cum: Float32Array, distance: number) { let low = 0, high = cum.length - 1; while (low < high) { const middle = (low + high + 1) >> 1; if (cum[middle] <= distance) low = middle; else high = middle - 1; } return low; }
function pointAt(chain: Chain, distance: number): Pt {
  const index = search(chain.cum, distance), last = chain.cum.length - 1;
  if (index >= last) return { x: chain.xs[last], y: chain.ys[last] };
  const t = clamp((distance - chain.cum[index]) / (chain.cum[index + 1] - chain.cum[index] || 1), 0, 1);
  return { x: chain.xs[index] + (chain.xs[index + 1] - chain.xs[index]) * t, y: chain.ys[index] + (chain.ys[index + 1] - chain.ys[index]) * t };
}
function uToS(chain: Chain, unit: number) { const last = chain.bounds.length - 1, value = clamp(unit, 0, last), index = Math.min(Math.floor(value), last - 1); return chain.bounds[index] + (value - index) * (chain.bounds[index + 1] - chain.bounds[index]); }
function sToU(chain: Chain, distance: number) { if (distance <= chain.bounds[0]) return 0; for (let index = 0; index < chain.bounds.length - 1; index++) if (distance < chain.bounds[index + 1]) return index + (distance - chain.bounds[index]) / (chain.bounds[index + 1] - chain.bounds[index] || 1); return chain.bounds.length - 1; }
function tracePath(chain: Chain, from: number, to: number) {
  const total = chain.cum[chain.cum.length - 1], lo = clamp(from, 0, total), hi = clamp(to, 0, total), start = pointAt(chain, lo), end = pointAt(chain, hi);
  let d = `M${fix(start.x)} ${fix(start.y)}`, index = search(chain.cum, lo) + 1;
  while (index < chain.cum.length && chain.cum[index] < hi) { const next = index + 1 < chain.cum.length && chain.cum[index + 1] < hi ? { x: chain.xs[index + 1], y: chain.ys[index + 1] } : end; d += `Q${fix(chain.xs[index])} ${fix(chain.ys[index])} ${fix((chain.xs[index] + next.x) / 2)} ${fix((chain.ys[index] + next.y) / 2)}`; index++; }
  return `${d}L${fix(end.x)} ${fix(end.y)}`;
}
function makeEnd(): End { return { fromU: 0, toU: 0, t0: 0, dur: 0, v0: 0 }; }
function endS(chain: Chain, end: End, time: number) {
  const to = uToS(chain, end.toU); if (end.dur <= 0 || time >= end.t0 + end.dur) return to;
  const from = uToS(chain, end.fromU); if (time <= end.t0) return from;
  const t = (time - end.t0) / end.dur, t2 = t * t, t3 = t2 * t;
  return from * (2 * t3 - 3 * t2 + 1) + to * (-2 * t3 + 3 * t2) + end.v0 * end.dur * (t3 - 2 * t2 + t);
}

export default function ScribbleLoopNav({ containerRef, active, hovered }: { containerRef: React.RefObject<HTMLElement | null>; active: number; hovered: number | null }) {
  const pathRef = useRef<SVGPathElement>(null);
  const valuesRef = useRef({ active, hovered });
  valuesRef.current = { active, hovered };

  useEffect(() => {
    const container = containerRef.current, path = pathRef.current;
    if (!container || !path) return;
    const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let chain: Chain | null = null, signature = "", clock = 0, last = -1, raf = 0, target = -1;
    const head = makeEnd(), tail = makeEnd();
    const setEnd = (end: End, unit: number) => { end.fromU = unit; end.toU = unit; end.t0 = clock; end.dur = 0; end.v0 = 0; };
    const aim = (end: End, unit: number, duration: number, delay: number) => {
      if (!chain) return;
      const current = endS(chain, end, clock), velocity = (current - endS(chain, end, clock - 8)) / 8;
      end.fromU = sToU(chain, current); end.toU = unit; end.dur = duration; end.v0 = duration ? velocity : 0; end.t0 = clock + (Math.abs(velocity) > 0.001 ? 0 : delay);
    };
    const go = (index: number) => {
      if (!chain || index === target) return;
      const steps = Math.max(1, Math.abs(index - target)), duration = (motionReduced.matches ? 0 : 850) * (1 + 0.3 * (steps - 1)), lag = duration * 0.35;
      const trailingUnit = sToU(chain, endS(chain, tail, clock));
      if (2 * index > trailingUnit) { aim(head, 2 * index + 1, duration, 0); aim(tail, 2 * index, duration, lag); }
      else { aim(tail, 2 * index, duration, 0); aim(head, 2 * index + 1, duration, lag); }
      target = index;
    };
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last < 0 ? 0 : Math.min((time - last) / 1000, 1 / 20); last = time; clock += dt * 1000;
      const root = container.getBoundingClientRect();
      const boxes = [...container.querySelectorAll<HTMLElement>(".nav__label")].map((label) => { const box = label.getBoundingClientRect(); return { x: box.left - root.left, y: box.top - root.top, w: box.width, h: box.height }; });
      if (!boxes.length) return;
      const nextSignature = JSON.stringify(boxes.map((box) => [Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h)]));
      if (nextSignature !== signature) { chain = buildChain(boxes, 14); signature = nextSignature; const initial = clamp(valuesRef.current.hovered ?? valuesRef.current.active, 0, boxes.length - 1); target = initial; setEnd(tail, 2 * initial); setEnd(head, 2 * initial + 1); }
      const desired = clamp(valuesRef.current.hovered ?? valuesRef.current.active, 0, boxes.length - 1);
      if (desired !== target) go(desired);
      const activeChain = chain as Chain, low = Math.min(endS(activeChain, tail, clock), endS(activeChain, head, clock)), high = Math.max(endS(activeChain, tail, clock), endS(activeChain, head, clock));
      path.setAttribute("d", high - low > 0.5 ? tracePath(activeChain, low, high) : "");
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [containerRef]);

  return <svg className="nav__scribble" aria-hidden="true" focusable="false"><path ref={pathRef} /></svg>;
}
