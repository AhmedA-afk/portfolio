"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/** a tiny seeded random, so the server and the browser draw the same wobble */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The notch every Zenith frame shares (the chooser's folder-tab cut, traced by hand): the outline as points, in px,
 * for a box of w×h. `cut` is the corner cut, `tab` where the tab step starts (fraction of the width).
 */
export function notchPoints(w: number, h: number, cut = 26, tab = 0.4, step = 18): [number, number][] {
  return [
    [0, cut],
    [cut, 0],
    [w * tab, 0],
    [w * tab + step, step],
    [w, step],
    [w, h - cut],
    [w - cut, h],
    [0, h],
  ];
}

/** CSS clip-path for the same notch, so the picture and its pencil line agree */
export const notchClip = (cut = 26, tab = 0.4, step = 18) =>
  `polygon(0 ${cut}px, ${cut}px 0, ${tab * 100}% 0, calc(${tab * 100}% + ${step}px) ${step}px, 100% ${step}px, 100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%, 0 100%)`;

/**
 * A frame traced in pencil around its parent: each edge is its own stroke, a little loose, running past the corners
 * the way a hand-drawn border does. It draws itself when it scrolls into view.
 */
export function PencilFrame({
  seed = 7,
  inset = -7,
  cut = 26,
  tab = 0.4,
  step = 18,
  className,
}: {
  seed?: number;
  /** how far outside the box the line runs (negative = outside) */
  inset?: number;
  cut?: number;
  tab?: number;
  step?: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<[number, number] | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const strokes = useMemo(() => {
    if (!box) return [];
    const [w, h] = box;
    const r = rng(seed);
    const pts = notchPoints(w - inset * 2, h - inset * 2, cut, tab, step).map(
      ([x, y]) => [x + inset, y + inset] as [number, number],
    );
    const out: string[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      // run past both ends, and bow a little in the middle
      const o1 = 4 + r() * 9;
      const o2 = 4 + r() * 9;
      const bow = (r() - 0.5) * Math.min(3.2, len * 0.012);
      const sx = a[0] - ux * o1 + (r() - 0.5) * 1.5;
      const sy = a[1] - uy * o1 + (r() - 0.5) * 1.5;
      const ex = b[0] + ux * o2 + (r() - 0.5) * 1.5;
      const ey = b[1] + uy * o2 + (r() - 0.5) * 1.5;
      const mx = (sx + ex) / 2 - uy * bow;
      const my = (sy + ey) / 2 + ux * bow;
      out.push(`M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    }
    return out;
  }, [box, seed, inset, cut, tab, step]);

  return (
    <svg
      ref={ref}
      className={className}
      data-shown={shown ? "" : undefined}
      aria-hidden="true"
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
    >
      {strokes.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          style={{ ["--i" as string]: i } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

/** The seal's pressed-ink texture, defined once per page (ZenSide renders it); every seal points at it. */
export function SealInk() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="zen-seal-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d" />
          <feComponentTransfer in="n" result="speck">
            <feFuncA type="discrete" tableValues="1 1 1 0.55 1 1 0.4 1" />
          </feComponentTransfer>
          <feComposite in="d" in2="speck" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * My seal, the way artists sign a scroll: ZEN carved into a vermilion square, pressed a little unevenly.
 */
export function Seal({ className, size = 30 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g filter="url(#zen-seal-ink)" fill="#b3372b">
        <path
          fillRule="evenodd"
          d="M2 3.2 Q2 2 3.2 2 H36.8 Q38 2 38 3.2 V36.8 Q38 38 36.8 38 H3.2 Q2 38 2 36.8 Z M5 5 V35 H35 V5 Z"
        />
        {/* Z */}
        <path d="M11 7.5 H29 V10 L15.6 18 H29 V20.5 H11 V18 L24.4 10 H11 Z" />
        {/* E */}
        <path d="M11 22.5 H19 V24.6 H13.4 V26.9 H18 V29 H13.4 V31.4 H19 V33.5 H11 Z" />
        {/* N */}
        <path d="M21 22.5 H23.4 L26.8 28.6 V22.5 H29 V33.5 H26.6 L23.2 27.4 V33.5 H21 Z" />
      </g>
    </svg>
  );
}
