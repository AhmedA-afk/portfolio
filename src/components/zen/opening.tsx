"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createScene, type Scene } from "./scene-gl";
import { findSecret } from "@/lib/secrets";
import { playSample } from "@/lib/sound";
import z from "./zen.module.css";

const SRC = {
  paint: "/zenith/scenes/opening.webp",
  ink: "/zenith/scenes/opening-ink.webp",
  order: "/zenith/scenes/opening-order.webp",
  life: "/zenith/scenes/opening-life.png",
  size: [1536, 1024] as [number, number],
};

/** what stays in view when a tall screen crops the painting: me on the wall, under the lantern */
const FRAME: [number, number] = [0.7, 0.5];

/** the road winding down through the town, far end first (fractions of the painting) */
const ROAD: [number, number][] = [
  [0.3044, 0.769],
  [0.2946, 0.7886],
  [0.2979, 0.8057],
  [0.3125, 0.8203],
  [0.3288, 0.8398],
  [0.3337, 0.8569],
  [0.3255, 0.874],
  [0.306, 0.8887],
  [0.2865, 0.8984],
  [0.2702, 0.9058],
];

/** the toned sketch paper the whole side is drawn on (matches --paper in zen.module.css) */
export const PAPER: [number, number, number] = [0.905, 0.89, 0.915];

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

/**
 * The opening: me on an old balustrade at dusk, sketching over a town by the sea. It starts as a pencil sketch on the
 * paper, the paint floods in after the lines, and then the evening carries on: wind in the ivy, cars coming down the
 * hill, the lantern lit. Scrolling on lets night fall over it.
 */
export function Opening() {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"paper" | "drawing" | "painted" | "fallback">("paper");

  useEffect(() => {
    const el = host.current;
    const section = root.current;
    if (!el || !section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // a canvas per mount: React's dev double-mount must not share (and then lose) one GL context
    const canvas = document.createElement("canvas");
    canvas.className = z.plateGl;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    let scene: Scene | null = null;
    let dead = false;
    let raf = 0;
    let visible = true;

    let nraf = 0;
    const onScroll = () => {
      if (!nraf && visible) nraf = requestAnimationFrame(night);
    };
    const night = () => {
      nraf = 0;
      const r = section.getBoundingClientRect();
      // the words leave first, then night comes down over the town
      section.style.setProperty("--fall", clamp(-r.top / (r.height * 0.4)).toFixed(3));
      if (!scene) return;
      scene.state.night = clamp(-r.top / (r.height * 0.85));
      if (!visible) return;
      scene.frame();
    };

    createScene(canvas, SRC, {
      focus: [0.74, 0.52],
      frame: FRAME,
      lamp: [0.7207, 0.1563],
      road: ROAD,
      paper: PAPER,
      // the train on the viaduct, cut out of the painting so it can run
      traveller: {
        src: "/zenith/scenes/opening-train.png",
        box: [464 / 1536, 570 / 1024, 146 / 1536, 30 / 1024],
        clip: [397 / 1536, 650 / 1536],
      },
    })
      .then((s) => {
        if (dead) return s?.destroy();
        if (!s) return setPhase("fallback");
        scene = s;
        if (reduce) {
          s.set({ draw: 1.1, wash: 2.2, alive: 0 });
          return setPhase("painted");
        }
        setPhase("drawing");
        s.start();
        // start once the arrival cut has cleared
        const t0 = performance.now() + 900;
        const run = () => {
          const t = (performance.now() - t0) / 1000;
          s.state.draw = 1.04 * inOut(t / 2.8);
          s.state.wash = 2 * out((t - 2.1) / 2.8);
          s.state.alive = clamp((t - 4.1) / 1.6);
          if (t > 4) setPhase("painted");
          if (t < 6.5) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
      })
      .catch(() => !dead && setPhase("fallback"));

    // only animate while it's on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      // one last update on the way out, so the words and the night settle where they belong
      if (!visible) night();
      if (!scene || reduce) return;
      if (visible) scene.start();
      else scene.stop();
    });
    io.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });

    // a secret: the lantern can be turned up by hand
    let flareRaf = 0;
    const lamp = (e: PointerEvent) => {
      if (!scene || scene.state.alive < 0.5) return;
      const r = el.getBoundingClientRect();
      const [iw, ih] = SRC.size;
      const k = Math.max(r.width / iw, r.height / ih);
      // where the painting starts on screen, cropped around FRAME the way the renderer crops it
      const off = (len: number, size: number, f: number) => Math.min(0, Math.max(len - size * k, len / 2 - f * size * k));
      const ix = (e.clientX - r.left - off(r.width, iw, FRAME[0])) / k / iw;
      const iy = (e.clientY - r.top - off(r.height, ih, FRAME[1])) / k / ih;
      const dx = (ix - 0.7207) * (iw / ih);
      const dy = iy - 0.1563;
      if (Math.hypot(dx, dy) > 0.045) return;
      playSample("chime", 0.45);
      findSecret("lantern");
      const t0 = performance.now();
      cancelAnimationFrame(flareRaf);
      const fade = () => {
        if (!scene) return;
        const t = (performance.now() - t0) / 1000;
        scene.state.flare = t < 0.25 ? t / 0.25 : Math.max(0, 1 - (t - 0.25) / 2.6);
        if (t < 2.9) flareRaf = requestAnimationFrame(fade);
      };
      flareRaf = requestAnimationFrame(fade);
    };
    el.addEventListener("pointerdown", lamp);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(nraf);
      el.removeEventListener("pointerdown", lamp);
      cancelAnimationFrame(flareRaf);
      scene?.destroy();
      canvas.remove();
    };
  }, []);

  return (
    <section
      ref={root}
      id="top"
      className={z.opening}
      data-phase={phase}
      aria-labelledby="zen-title"
    >
      <div ref={host} className={z.plate}>
        {phase === "fallback" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={z.plateImg} src={SRC.paint} alt="" />
        )}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={z.plateImg} src={SRC.paint} alt="" />
        </noscript>
        <span className={z.scrim} aria-hidden="true" />
        <div className={z.openText}>
          <h1 id="zen-title" className={z.title}>
            Zenith
          </h1>
          <p className={z.lede}>
            The side of me that draws, writes and plays. Pencil drawings, mostly anime. Poems. And the books, music and
            games I keep going back to.
          </p>
          {/* for a recruiter who landed on the wrong side: the way to the work, said plainly */}
          <Link href="/ahmed" className={z.crossHint}>
            <svg className={z.crossArrow} viewBox="0 0 24 12" aria-hidden="true">
              <path d="M24 6 H3 M8 1 L2 6 L8 11" />
            </svg>
            <span>
              Here to hire? <b>My work portfolio and résumé are on the technical side</b>
            </span>
          </Link>
        </div>
        <p className={z.sr}>
          A painting of me at dusk, sitting on an old stone balustrade under ivy-covered arches with a sketchbook on my
          knee and my drone beside me, looking over a hillside town, a viaduct with a train, and a city across the bay.
        </p>
      </div>
    </section>
  );
}
