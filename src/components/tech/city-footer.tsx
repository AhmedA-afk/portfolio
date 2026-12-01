"use client";

import { whenNear } from "@/lib/when-near";
import { useEffect, useRef, useState } from "react";
import { createScene, type Scene } from "@/components/zen/scene-gl";
import { LocalTime } from "@/components/local-time";
import f from "./city-footer.module.css";

const SRC = {
  paint: "/media/footer/city.webp",
  ink: "/media/footer/city-ink.webp",
  order: "/media/footer/city-order.webp",
  life: "/media/footer/city-life.png",
  size: [1914, 822] as [number, number],
};

/** the maglev line, left to right, as fractions of the drawing */
const TRACK: [number, number][] = [
  [470, 630],
  [560, 615],
  [640, 601],
  [720, 595],
  [880, 582],
  [1040, 580],
  [1200, 569],
  [1360, 563],
  [1520, 550],
  [1640, 545],
].map(([x, y]) => [x / 1914, y / 822]);

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

/**
 * The end of the technical side: the city across the bay from Zenith's valley, drawn up close on the drafting sheet.
 * It plots itself in ink when you reach it, then its lights come on and the maglev runs along its line.
 */
export function CityFooter({ onLeave }: { onLeave: (href: string) => (e: React.MouseEvent) => void }) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"paper" | "drawing" | "done" | "fallback">("paper");

  useEffect(() => {
    const el = host.current;
    const sec = root.current;
    if (!el || !sec) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    canvas.className = f.gl;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);
    let scene: Scene | null = null;
    let dead = false;
    let raf = 0;
    let started = false;

    const start = () => {
      if (!scene || started) return;
      started = true;
      if (reduce) {
        scene.set({ draw: 1.1, wash: 2.2, alive: 0 });
        setPhase("done");
        return;
      }
      setPhase("drawing");
      scene.start();
      const t0 = performance.now();
      const run = () => {
        if (!scene) return;
        const t = (performance.now() - t0) / 1000;
        scene.state.draw = 1.04 * inOut(t / 3.2);
        scene.state.wash = 2 * out((t - 2.6) / 1.6);
        scene.state.alive = clamp((t - 3.4) / 1.2);
        if (t > 3.4) setPhase("done");
        if (t < 5.5) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio > 0.3) start();
        if (!scene || reduce || !started) return;
        if (e.isIntersecting) scene.start();
        else scene.stop();
      },
      { threshold: [0, 0.3, 0.6] },
    );
    io.observe(sec);

    // built (textures fetched, shader compiled) only as the footer comes near
    const build = () => createScene(canvas, SRC, {
      focus: [0.72, 0.45],
      road: TRACK,
      paper: [0.937, 0.925, 0.969],
      lights: { head: [0.82, 0.74, 1], tail: [0.45, 0.32, 1] },
    })
      .then((s) => {
        if (dead) return s?.destroy();
        if (!s) return setPhase("fallback");
        scene = s;
        s.set({ draw: 0, wash: 0, alive: 0 });
        const r = sec.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.6 && r.bottom > 0) start();
      })
      .catch(() => !dead && setPhase("fallback"));
    const unNear = whenNear(sec, build);

    return () => {
      dead = true;
      unNear();
      cancelAnimationFrame(raf);
      io.disconnect();
      scene?.destroy();
      canvas.remove();
    };
  }, []);

  return (
    <footer ref={root} className={f.foot} data-phase={phase}>
      <div ref={host} className={f.plate}>
        {phase === "fallback" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={f.img} src={SRC.paint} alt="" />
        )}
        <div className={f.sky}>
          <p className={f.kicker}>Sheet 06 / 06 · End</p>
          <p className={f.name}>Ahmed Raza Ansari</p>
          <p className={f.what}>
            AI engineer in Ahmedabad. Available now, remote or ready to relocate.
          </p>
        </div>
        {/* the way across, as a card you can't miss: the other side's portrait, its name, and where it goes */}
        <a href="/zenith" onClick={onLeave("/zenith")} className={f.other}>
          <span className={f.otherFace}>
            <span className={f.otherPic} aria-hidden="true" />
            <span className={f.otherBody}>
              <span className={f.otherKicker}>There&rsquo;s another side to me</span>
              <span className={f.otherName}>Zenith</span>
              <span className={f.otherWhat}>Drawings, poems, books, music, games</span>
            </span>
            <span className={f.otherGo}>
              Visit the creative side
              <svg viewBox="0 0 24 12" aria-hidden="true">
                <path d="M0 6 H21 M16 1 L22 6 L16 11" />
              </svg>
            </span>
          </span>
        </a>
        <p className={f.sr}>
          A pen-and-ink drawing of a city of towers across a bay, with a maglev line sweeping through it.
        </p>
      </div>
      <div className={f.row}>
        <span>© 2026 Ahmed Raza Ansari</span>
        <span>
          Ahmedabad, <LocalTime />
        </span>
        <a href="#journey">Back to top</a>
      </div>
    </footer>
  );
}
