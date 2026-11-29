"use client";

import { useEffect, useRef } from "react";
import z from "./zenith.module.css";

const ROWS = 22;

/** colour of each row, night at the top to the warm horizon, then the hills */
function rowColour(r: number, horizon: number) {
  if (r > horizon)
    return `hsl(${262 - (r - horizon) * 2} 30% ${24 - (r - horizon) * 1.2}%)`;
  const k = r / horizon;
  const h = 258 - k * 228; // violet → peach
  const l = 34 + k * 40;
  return `hsl(${h} ${48 + k * 30}% ${l}%)`;
}

/**
 * The end of the night, in ASCII: a sun with turning rays comes up behind two hills, the last stars go out, the
 * grass moves and birds cross. Characters only, one colour per row: a footer that's alive without a single image.
 */
export function DawnFooter({
  onLeave,
}: {
  onLeave: (href: string) => (e: React.MouseEvent) => void;
}) {
  const pre = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = pre.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let cols = 120;
    let cw = 8;
    const measure = () => {
      const probe = document.createElement("span");
      probe.textContent = "M".repeat(10);
      el.appendChild(probe);
      cw = probe.getBoundingClientRect().width / 10 || 8;
      el.removeChild(probe);
      cols = Math.max(40, Math.floor(el.clientWidth / cw));
    };
    measure();
    // the pointer, in character cells: the grass parts around it and birds keep their distance
    const ptr = { x: 0, y: 0, on: false };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) / cw;
      ptr.y = ((e.clientY - r.top) / r.height) * ROWS;
      ptr.on = ptr.y > -2 && ptr.y < ROWS + 1;
    };
    const onLeave = () => {
      ptr.on = false;
    };
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    const horizon = 13;
    const rnd = (x: number, y: number) => {
      const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return s - Math.floor(s);
    };
    const hillA = (x: number) =>
      horizon - 1 + Math.sin(x * 0.045) * 2.2 + Math.sin(x * 0.11 + 1) * 1.1;
    const hillB = (x: number) =>
      horizon + 2.5 + Math.sin(x * 0.07 + 2) * 1.6 + Math.sin(x * 0.19) * 0.7;

    let raf = 0;
    let lastDraw = 0;
    let visible = false;
    const frame = (now: number) => {
      raf = visible && !reduce ? requestAnimationFrame(frame) : 0;
      if (now - lastDraw < 80) return; // about twelve frames a second: ASCII should feel hand-cranked
      lastDraw = now;
      const t = reduce ? 6 : now / 1000;
      const rise = Math.min(1, 0.35 + ((t % 40) / 40) * 0.9);
      const sunX = cols * 0.5;
      const sunY = horizon + 3.2 - rise * 5.6;
      const out: string[] = [];
      for (let y = 0; y < ROWS; y++) {
        let line = "";
        for (let x = 0; x < cols; x++) {
          const dx = (x - sunX) * 0.5;
          const dy = y - sunY;
          const d = Math.hypot(dx, dy);
          const a = Math.atan2(dy, dx);
          let ch = " ";
          const hb = hillB(x);
          const ha = hillA(x);
          if (y > hb) {
            // the near hill, with grass along its edge
            if (y - hb < 1) {
              const px = x - ptr.x;
              if (ptr.on && Math.abs(px) < 7 && Math.abs(y - ptr.y) < 4) {
                // parted by the pointer: flat beneath it, leaning away either side
                ch = Math.abs(px) < 1 ? "_" : px < 0 ? "\\" : "/";
              } else {
                const sway = Math.sin(x * 0.6 + t * 2.4);
                ch = sway > 0.4 ? "/" : sway < -0.4 ? "\\" : "|";
              }
            } else ch = rnd(x, y) > 0.82 ? ":" : ".";
          } else if (y > ha) {
            ch = y - ha < 1 ? "^" : rnd(x, y) > 0.7 ? "~" : "-";
          } else if (d < 4.4) {
            ch = d < 2.2 ? "@" : d < 3.4 ? "O" : "o";
          } else if (d < 13 && y < horizon) {
            // rays, turning slowly
            const ray = Math.sin(a * 8 + t * 0.6);
            if (ray > 0.86 && rnd(x, y + Math.floor(t * 3)) > 0.35)
              ch = Math.abs(dx) < 1 ? "|" : dx * dy > 0 ? "\\" : "/";
          } else if (y < horizon - 2) {
            // the last stars, going out as the sun comes up
            const s = rnd(x, y);
            if (s > 0.985 - (1 - rise) * 0.01)
              ch = Math.sin(t * 3 + s * 50) > 0.2 ? "*" : ".";
            else if (s > 0.965) ch = ".";
          } else if (y >= horizon - 2 && rnd(x, y) > 0.94) ch = "~";
          line += ch;
        }
        out.push(line);
      }
      // birds
      for (let b = 0; b < 3; b++) {
        const bx = Math.floor(((t * (3 + b) + b * 37) % (cols + 20)) - 10);
        let by = 3 + b * 2 + Math.round(Math.sin(t + b) * 0.6);
        // too close to the pointer: up and away, flapping hard
        const scared =
          ptr.on && Math.abs(bx - ptr.x) < 9 && Math.abs(by - ptr.y) < 4;
        if (scared) by = Math.max(0, by - 2);
        const wing = Math.sin(t * (scared ? 16 : 6) + b) > 0 ? "v" : "^";
        if (bx > 0 && bx < cols - 1 && by < horizon)
          out[by] = out[by].slice(0, bx) + wing + out[by].slice(bx + 1);
      }
      el.innerHTML = out
        .map(
          (l, y) =>
            `<span style="color:${rowColour(y, horizon)}">${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`,
        )
        .join("\n");
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      measure();
      lastDraw = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <footer className={z.footer} data-hour="06:30">
      <pre ref={pre} className={z.ascii} aria-hidden="true" />
      <div className={z.footRow}>
        <span>© 2026 Ahmed Raza Ansari</span>
        <span className={z.footLine}>
          Dusk to dawn, and the night was well spent.
        </span>
        <a href="#top">Back to dusk ↑</a>
        <a href="/ahmed" onClick={onLeave("/ahmed")} className={z.footSwitch}>
          The other side: Ahmed →
        </a>
      </div>
    </footer>
  );
}
