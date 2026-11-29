"use client";

import { useEffect, useRef } from "react";
import c from "./connect.module.css";

const RAMP = " .:-=+*#%@";

/** smooth value noise, enough for a flowing field */
function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const h = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = h(xi, yi);
  const b = h(xi + 1, yi);
  const cc = h(xi, yi + 1);
  const d = h(xi + 1, yi + 1);
  return a + (b - a) * u + (cc - a) * v * (1 - u) + (d - b) * u * v;
}

/**
 * The end of the technical side: a field of characters flowing like a live signal, the width of the page. Moving
 * the pointer over it sends ripples out from under the cursor, like touching the surface of the data. One violet
 * scanline sweeps through. Characters only: a footer that's alive without a single image.
 */
export function SignalField() {
  const pre = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = pre.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const ROWS = 13;
    let cols = 140;
    let cw = 8;
    let chH = 14;
    const measure = () => {
      const probe = document.createElement("span");
      probe.textContent = "M".repeat(20);
      el.appendChild(probe);
      const r = probe.getBoundingClientRect();
      cw = r.width / 20 || 8;
      chH = r.height || 14;
      el.removeChild(probe);
      cols = Math.max(30, Math.floor(el.clientWidth / cw));
    };
    measure();

    const ptr = { x: -99, y: -99, t: -9 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / cw;
      ptr.y = (e.clientY - r.top) / chH;
      ptr.t = performance.now() / 1000;
    };
    el.addEventListener("pointermove", onMove);

    let raf = 0;
    let last = 0;
    let visible = false;
    const draw = (now: number) => {
      raf = visible && !reduce ? requestAnimationFrame(draw) : 0;
      if (now - last < 50) return;
      last = now;
      const t = reduce ? 3 : now / 1000;
      const scan = ((t * 9) % (ROWS + 8)) - 4;
      const since = t - ptr.t;
      const lines: string[] = [];
      for (let y = 0; y < ROWS; y++) {
        let line = "";
        for (let x = 0; x < cols; x++) {
          let v =
            noise2(x * 0.07 + t * 0.35, y * 0.22 - t * 0.12) * 0.75 +
            noise2(x * 0.21 - t * 0.6, y * 0.5) * 0.25;
          // a slow wave across the whole field
          v *= 0.55 + 0.45 * Math.sin(x * 0.05 - t * 0.8 + y * 0.3);
          // ripples from the pointer, fading a few seconds after it stops
          const dx = x - ptr.x;
          const dy = (y - ptr.y) * 2.2;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (since < 4)
            v +=
              Math.exp(-d / 14) *
              (0.5 + 0.5 * Math.sin(d * 0.7 - t * 7)) *
              (1 - since / 4) *
              0.9;
          // fade in from the edges
          v *= Math.min(1, x / 10, (cols - x) / 10);
          const k = Math.max(
            0,
            Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)),
          );
          line += RAMP[k];
        }
        lines.push(Math.abs(y - scan) < 0.6 ? `<b>${line}</b>` : line);
      }
      el.innerHTML = lines.join("\n");
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      measure();
      last = 0;
      if (!raf) raf = requestAnimationFrame(draw);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <pre ref={pre} className={c.signal} aria-hidden="true" />;
}
