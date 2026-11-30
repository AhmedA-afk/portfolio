"use client";

import { useEffect, useRef, useState } from "react";
import c from "./connect.module.css";

/** His name in the scripts of the languages he speaks (English, Hindi, Gujarati), and in Japanese. */
const NAMES = [
  { text: "AHMED", lang: "en", cls: c.nameLatin, y: 172, hold: 3400 },
  { text: "अहमद", lang: "hi", cls: c.nameDeva, y: 150, hold: 1800 },
  { text: "અહમદ", lang: "gu", cls: c.nameGuja, y: 150, hold: 1800 },
  { text: "アハメド", lang: "ja", cls: c.nameJapa, y: 158, hold: 1800 },
];

/** The bands the word is cut into, top to bottom (viewBox units), and how far each one jumps in a cut. */
const EDGES = [0, 30, 58, 84, 118, 146, 176];
const JUMP = [-34, 22, -12, 40, -24, 16];

/**
 * The footer wordmark. Every few seconds it is cut into bands that jump sideways, and comes back as his
 * name in another script, after the title card of "RENEGADE", which cycles through languages the same way.
 * Still for anyone who asks for less motion.
 */
export function NameSlice({ className, mode = "auto" }: { className?: string; mode?: "auto" | "hover" } = {}) {
  // one on the page (the header's), so a fixed id: useId's differ between the server and the browser here
  const id = "name-slice-";
  const svg = useRef<SVGSVGElement>(null);
  const [i, setI] = useState(0);
  const [cutting, setCutting] = useState(false);
  const shown = useRef(0);

  // small, in the header: it runs through every script once when you point at it (and once after the page loads)
  useEffect(() => {
    const el = svg.current;
    if (mode !== "hover" || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    let running = false;
    const run = () => {
      if (running) return;
      running = true;
      NAMES.forEach((_, k) => {
        const at = k * 760;
        timers.push(window.setTimeout(() => setCutting(true), at));
        timers.push(
          window.setTimeout(() => {
            shown.current = (k + 1) % NAMES.length;
            setI(shown.current);
          }, at + 150),
        );
        timers.push(window.setTimeout(() => setCutting(false), at + 380));
      });
      timers.push(window.setTimeout(() => (running = false), NAMES.length * 760 + 400));
    };
    const host = el.closest("a") ?? el;
    host.addEventListener("pointerenter", run);
    timers.push(window.setTimeout(run, 2600));
    return () => {
      host.removeEventListener("pointerenter", run);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [mode]);

  useEffect(() => {
    const el = svg.current;
    if (mode !== "auto" || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let next = 0;
    let swap = 0;
    let settle = 0;
    const cut = () => {
      setCutting(true);
      swap = window.setTimeout(() => {
        shown.current = (shown.current + 1) % NAMES.length;
        setI(shown.current);
      }, 150);
      settle = window.setTimeout(() => setCutting(false), 380);
      next = window.setTimeout(
        cut,
        380 + NAMES[(shown.current + 1) % NAMES.length].hold,
      );
    };
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(next);
      if (e.isIntersecting) next = window.setTimeout(cut, 1400);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(next);
      window.clearTimeout(swap);
      window.clearTimeout(settle);
    };
  }, [mode]);

  const name = NAMES[i];
  const text = (extra = "") => (
    <text
      className={`${name.cls} ${extra}`}
      lang={name.lang}
      x="0"
      y={name.y}
      textLength="1000"
      lengthAdjust="spacingAndGlyphs"
    >
      {name.text}
    </text>
  );

  return (
    <svg
      ref={svg}
      className={className ? `${c.word} ${className}` : c.word}
      viewBox="0 0 1000 176"
      aria-hidden="true"
      data-cut={cutting ? "" : undefined}
    >
      <defs>
        <linearGradient id="wordScan" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6a4cff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#6a4cff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#6a4cff" stopOpacity="0" />
          <animate
            attributeName="x1"
            values="-1;1"
            dur="5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="x2"
            values="0;2"
            dur="5s"
            repeatCount="indefinite"
          />
        </linearGradient>
        {JUMP.map((_, k) => (
          <clipPath key={k} id={`${id}b${k}`}>
            <rect
              x="-80"
              y={EDGES[k]}
              width="1160"
              height={EDGES[k + 1] - EDGES[k]}
            />
          </clipPath>
        ))}
      </defs>
      {JUMP.map((dx, k) => (
        <g key={k} clipPath={`url(#${id}b${k})`}>
          <g
            className={c.band}
            style={{ "--dx": `${dx}px` } as React.CSSProperties}
          >
            {text(c.bandGhost)}
            {text()}
            {text(c.wordScan)}
          </g>
        </g>
      ))}
    </svg>
  );
}
