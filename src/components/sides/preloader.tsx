"use client";

import { useEffect, useRef, useState } from "react";
import s from "./side-select.module.css";

type Phase = "load" | "decode" | "split" | "gone";

const GLYPHS = "▚▞▙▟▛▜█▌▐▀▄■▬▮";

/** Text that resolves letter by letter out of block glyphs, left to right. */
function useDecode(text: string, run: boolean, ms: number) {
  const [out, setOut] = useState(() => text.replace(/./g, " "));
  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const shown = Math.floor(k * (text.length + 2));
      setOut(
        text
          .split("")
          .map((c, i) => (i < shown - 2 ? c : i < shown ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : Math.random() > 0.55 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : " "))
          .join(""),
      );
      if (k < 1) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, text, ms]);
  return out;
}

/**
 * Load, then hand over to the home screen (after KPR's loader):
 * a hairline fills with real progress; the two names decode out of glitch blocks on either side of it;
 * the hairline turns upright and becomes the seam; the two halves wipe open onto the panels below.
 * Any click or key skips it. Reduced motion skips it entirely (the parent never mounts it).
 */
export function Preloader({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>("load");
  const [p, setP] = useState(0);
  const fired = useRef(false);
  const left = useDecode("AHMED", phase !== "load", 620);
  const right = useDecode("ZENITH", phase !== "load", 700);

  // Real progress: fonts and the page's images, eased so the line never jumps backwards.
  useEffect(() => {
    let loaded = false;
    let fonts = false;
    const markLoaded = () => (loaded = true);
    if (document.readyState === "complete") loaded = true;
    else window.addEventListener("load", markLoaded, { once: true });
    document.fonts?.ready.then(() => (fonts = true));
    const start = performance.now();
    let raf = 0;
    let shown = 0;
    const tick = (t: number) => {
      const elapsed = t - start;
      const real = (loaded ? 0.6 : 0) + (fonts ? 0.4 : 0);
      // never faster than ~0.9s, creep while waiting, and never wait more than 4s
      const ready = real >= 1 || elapsed > 4000;
      const goal = ready ? Math.min(1, elapsed / 900) : Math.min(0.9, Math.max(real * 0.9, elapsed / 2600));
      shown += (goal - shown) * 0.15;
      if (goal >= 1 && shown > 0.995) shown = 1;
      setP(shown);
      if (shown < 1) raf = requestAnimationFrame(tick);
      // only from "load": a click may already have skipped ahead, and the curtain must not close again
      else setPhase((ph) => (ph === "load" ? "decode" : ph));
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", markLoaded);
    };
  }, []);

  useEffect(() => {
    if (phase === "decode") {
      const t = window.setTimeout(() => setPhase("split"), 980);
      return () => window.clearTimeout(t);
    }
    if (phase === "split") {
      if (!fired.current) {
        fired.current = true;
        onReveal();
      }
      const t = window.setTimeout(() => {
        setPhase("gone");
        onDone();
      }, 1150);
      return () => window.clearTimeout(t);
    }
  }, [phase, onReveal, onDone]);

  // Skip on any click or key.
  useEffect(() => {
    const skip = () => {
      if (phase === "load" || phase === "decode") setPhase("split");
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div className={s.loader} data-phase={phase} data-loader aria-hidden="true">
      <div className={s.loaderHalfL} />
      <div className={s.loaderHalfR} />
      <div className={s.loaderLine}>
        <span className={s.loaderFill} style={{ transform: `scaleX(${p})` }} />
      </div>
      <span className={s.loaderLabelL}>Loading {String(Math.round(p * 100)).padStart(3, "0")}</span>
      <span className={s.loaderLabelR}>ahmedansari.me / two sides</span>
      <span className={s.loaderNameL}>{left}</span>
      <span className={s.loaderNameR}>{right}</span>
      <svg className={s.loaderStar} viewBox="0 0 40 40">
        <path d="M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z" />
      </svg>
    </div>
  );
}
