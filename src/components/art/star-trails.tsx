"use client";

import { useEffect, useRef } from "react";

/** Seeded noise, so the sky is the same on every visit. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * A long exposure of the night sky: every star turns around the point straight overhead, leaving a faint arc.
 * The canvas paints a little night over itself each frame, so the trails fade behind the stars.
 */
export function StarTrails({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const r = rand(7);
    const stars = Array.from({ length: 280 }, () => ({
      d: Math.sqrt(r()), // distance from the centre, as a share of the radius
      a: r() * Math.PI * 2,
      b: 0.25 + r() * 0.75, // brightness
      violet: r() > 0.86,
    }));

    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2;
      cy = h * 0.12;
      R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
      ctx.fillStyle = "#0e0a16";
      ctx.fillRect(0, 0, w, h);
    };

    const dot = (
      x: number,
      y: number,
      s: (typeof stars)[number],
      alpha: number,
    ) => {
      ctx.fillStyle = s.violet
        ? `rgba(169, 140, 255, ${alpha})`
        : `rgba(244, 240, 255, ${alpha})`;
      ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
    };

    const still = () => {
      size();
      stars.forEach((s) =>
        dot(cx + Math.cos(s.a) * s.d * R, cy + Math.sin(s.a) * s.d * R, s, s.b),
      );
    };

    let raf = 0;
    let last = 0;
    let turn = 0;
    const frame = (t: number) => {
      const dt = last ? Math.min(50, t - last) : 16;
      last = t;
      const prev = turn;
      turn += dt * 0.000055;
      ctx.fillStyle = "rgba(14, 10, 22, 0.045)";
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const s of stars) {
        const rad = s.d * R;
        const a0 = s.a + prev;
        const a1 = s.a + turn;
        ctx.strokeStyle = s.violet
          ? `rgba(169, 140, 255, ${s.b * 0.9})`
          : `rgba(244, 240, 255, ${s.b * 0.8})`;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, a0, a1);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    size();
    if (reduce) still();
    const ro = new ResizeObserver(() => (reduce ? still() : size()));
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(cv);

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
