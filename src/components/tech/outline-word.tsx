"use client";

import { useEffect, useRef } from "react";
import t from "./tech.module.css";

/**
 * A giant outline word behind a section's heading. When the sheet comes into view the word is plotted: each letter's
 * outline is traced in turn, the way a pen plotter draws, and then it drifts sideways as the section passes (where the
 * browser supports scroll-driven animation). Decoration only.
 */
export function OutlineWord({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-plot", "");
        io.disconnect();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className={t.outlineWord} aria-hidden="true">
      <span>
        <svg className={t.plot}>
          <text x="0" y="0.71em">
            {[...text.toUpperCase()].map((ch, i) => (
              <tspan key={i} style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </tspan>
            ))}
          </text>
        </svg>
      </span>
    </span>
  );
}
