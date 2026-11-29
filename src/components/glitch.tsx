"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import g from "./glitch.module.css";

/** Deterministic noise so the server and the browser draw the same bars. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function useBars(seed: number) {
  return useMemo(() => {
    const r = rand(seed);
    const slices = Array.from({ length: 16 }, () => ({
      top: r() * 100,
      h: 1.5 + r() * 9,
      dx: (r() - 0.5) * 18,
      dx2: (r() - 0.5) * 26,
      hue: Math.round(r() * 360),
      delay: Math.round(r() * 260),
    }));
    const bars = Array.from({ length: 34 }, () => ({
      w: 1 + r() * 4.5,
      seg: r() > 0.45,
      delay: Math.round(r() * 220),
      tone: r(),
    }));
    return { slices, bars };
  }, [seed]);
}

/**
 * The glitch cut, after KPR: the picture tears into displaced, colour-shifted slices, barcode blocks
 * rush in, and the screen closes to ink. mode="out" closes (then calls onCovered); mode="in" opens.
 */
export function Glitch({
  mode,
  onCovered,
  seed = 7,
  palette = "tech",
}: {
  mode: "out" | "in";
  onCovered?: () => void;
  seed?: number;
  palette?: "tech" | "art";
}) {
  const { slices, bars } = useBars(seed);
  const [gone, setGone] = useState(false);

  // the latest callback, so a re-render during the cut never restarts its timer
  const covered = useRef(onCovered);
  useEffect(() => {
    covered.current = onCovered;
  });

  useEffect(() => {
    if (mode === "out") {
      const t = window.setTimeout(() => covered.current?.(), 640);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setGone(true), 1100);
    return () => window.clearTimeout(t);
  }, [mode]);

  if (gone) return null;

  return (
    <div className={g.glitch} data-mode={mode} data-palette={palette} aria-hidden="true">
      {slices.map((s, i) => (
        <span
          key={`s${i}`}
          className={g.slice}
          style={
            {
              top: `${s.top}%`,
              height: `${s.h}vh`,
              "--dx": `${s.dx}vw`,
              "--dx2": `${s.dx2}vw`,
              "--hue": `${s.hue}deg`,
              "--d": `${s.delay}ms`,
            } as React.CSSProperties
          }
        />
      ))}
      <div className={g.barcode}>
        {bars.map((b, i) => (
          <span
            key={`b${i}`}
            className={`${g.bar} ${b.seg ? g.seg : ""}`}
            style={
              {
                flexGrow: b.w,
                transformOrigin: i % 2 ? "50% 0%" : "50% 100%",
                "--bd": `${b.delay}ms`,
                "--tone": b.tone > 0.82 ? "var(--g-violet)" : b.tone > 0.5 ? "var(--g-ink)" : "var(--g-paper)",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <span className={g.fill} />
    </div>
  );
}
