"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "▚▞▙▟▛▜█▌▐▀▄■▬▮";

/**
 * Text that decodes from block glyphs the first time it scrolls into view, like the loader's names.
 * Screen readers get the plain text; the scramble is hidden from them.
 */
export function Decode({
  text,
  ms = 650,
  className,
}: {
  text: string;
  ms?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let raf = 0;
    let start = 0;
    const run = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / ms);
      const n = Math.floor(p * text.length);
      setOut(
        text.slice(0, n) +
          text
            .slice(n)
            .replace(
              /[^\s·/›.,:]/g,
              () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
            ),
      );
      if (p < 1) raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      raf = requestAnimationFrame(run);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, ms]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}
