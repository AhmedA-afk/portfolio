"use client";

import { whenNear } from "@/lib/when-near";
import { useEffect, useRef, useState } from "react";
import { playSample } from "@/lib/sound";
import { findSecret } from "@/lib/secrets";
import { createScene, type Scene } from "./scene-gl";
import { PAPER } from "./opening";
import { all, favourites, kazuha, more, wallSrc } from "./drawings-data";
import { Lightbox, type Opening } from "./lightbox";
import { PencilFrame, Seal, notchClip } from "./pencil-frame";
import d from "./drawings.module.css";

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

type Open = (i: number, e: React.MouseEvent | React.KeyboardEvent) => void;

/** how far through a tall section the page has scrolled, 0..1 */
function progress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
}

/** Kazuha's maple leaves: once the drawing is done, a few of them come through on the wind. */
const LEAVES = [
  { y: 12, s: 1, dur: 13, delay: 0.4, r: 220, hue: 0 },
  { y: 34, s: 0.7, dur: 16, delay: 3.2, r: -260, hue: 18 },
  { y: 58, s: 0.85, dur: 14, delay: 6.5, r: 300, hue: -8 },
  { y: 22, s: 0.55, dur: 18, delay: 9, r: -200, hue: 26 },
  { y: 70, s: 0.65, dur: 15, delay: 11.5, r: 240, hue: 10 },
  { y: 46, s: 0.5, dur: 19, delay: 1.8, r: -320, hue: 34 },
];
const MAPLE =
  "M50 6 L56 26 L70 16 L66 36 L86 32 L74 48 L92 56 L70 60 L76 78 L56 66 L52 92 L48 66 L28 78 L34 60 L12 56 L30 48 L18 32 L38 36 L34 16 L48 26 Z";

/**
 * Kazuha, the best of them, drawn again as you scroll: the pencil goes down on the paper stroke by stroke in the order
 * the lines would have been made (the mask and the hand first, then the figure, the border, the shading), and then the
 * photo of the real drawing washes in over it.
 */
function Kazuha({ onOpen }: { onOpen: Open }) {
  const sec = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"drawing" | "original">("drawing");

  useEffect(() => {
    const s = sec.current;
    const el = host.current;
    if (!s || !el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    canvas.className = d.sheetGl;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);
    let scene: Scene | null = null;
    let dead = false;
    let last = "";

    const update = () => {
      if (!scene) return;
      const p = progress(s);
      scene.set({
        draw: reduce ? 1.1 : 1.04 * clamp(p / 0.6),
        wash: reduce ? 2.2 : 2.05 * out((p - 0.64) / 0.3),
      });
      const now = reduce || p > 0.8 ? "original" : "drawing";
      if (now !== last) {
        last = now;
        setStage(now);
      }
    };

    // built (textures fetched, shader compiled) only as the section comes near
    const build = () => createScene(
      canvas,
      {
        // a WebP of the photo for the painting (the close-up still opens the original)
        paint: "/zenith/sketches/kazuha-scene.webp",
        ink: "/zenith/sketches/kazuha-graphite.webp",
        order: "/zenith/sketches/kazuha-order.webp",
        life: "/zenith/scenes/still.png",
        size: [kazuha.w, kazuha.h],
      },
      { focus: [0.41, 0.2], paper: PAPER },
    )
      .then((sc) => {
        if (dead) return sc?.destroy();
        scene = sc;
        if (!sc) {
          el.setAttribute("data-fallback", "");
          return;
        }
        update();
      })
      .catch(() => el.setAttribute("data-fallback", ""));
    const unNear = whenNear(s, build);

    // once a frame, and only while the section is near the screen
    let near = false;
    let kraf = 0;
    const tick = () => {
      kraf = 0;
      update();
    };
    const onScroll = () => {
      if (near && !kraf) kraf = requestAnimationFrame(tick);
    };
    const nio = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        update();
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    nio.observe(s);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      dead = true;
      unNear();
      nio.disconnect();
      cancelAnimationFrame(kraf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      scene?.destroy();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={sec} className={d.kazuha} data-stage={stage}>
      <div className={d.kazuhaPin}>
        <div className={d.leaves} aria-hidden="true">
          {LEAVES.map((l, i) => (
            <svg
              key={i}
              viewBox="0 0 100 100"
              className={d.leaf}
              onPointerDown={(e) => {
                // a secret: a leaf caught on the wind
                const el = e.currentTarget;
                if (el.hasAttribute("data-caught")) return;
                el.setAttribute("data-caught", "");
                playSample("leaves", 0.4);
                findSecret("maple");
                window.setTimeout(() => el.removeAttribute("data-caught"), 2600);
              }}
              style={
                {
                  "--y": `${l.y}%`,
                  "--s": l.s,
                  "--dur": `${l.dur}s`,
                  "--delay": `${l.delay}s`,
                  "--r": `${l.r}deg`,
                  "--hue": `${l.hue}deg`,
                } as React.CSSProperties
              }
            >
              <path d={MAPLE} />
              <path d="M50 66 L50 96 M50 66 L50 30 M50 52 L28 42 M50 52 L72 42 M50 60 L34 70 M50 60 L66 70" className={d.vein} />
            </svg>
          ))}
        </div>
        <button
          type="button"
          className={d.sheet}
          style={{ aspectRatio: `${kazuha.w} / ${kazuha.h}` }}
          onClick={(e) => onOpen(0, e)}
          aria-label="Kaedehara Kazuha, from Genshin Impact: open the drawing"
        >
          <div ref={host} className={d.sheetPic} style={{ clipPath: notchClip(26, 0.42, 16) }}>
            {/* the photo, under the canvas: it's what shows without WebGL */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={d.sheetImg} src="/zenith/sketches/kazuha-scene.webp" alt="" loading="lazy" decoding="async" />
          </div>
          <PencilFrame className={d.pencil} seed={11} cut={26} tab={0.42} step={16} inset={-10} />
        </button>
        <div className={d.kazuhaText}>
          <h3 className={d.who}>{kazuha.who}</h3>
          <p className={d.from}>{kazuha.title}</p>
          <p className={d.note}>
            {kazuha.note} My best one, so it gets a page to itself.
          </p>
          <p className={d.stageNote} aria-live="polite">
            {stage === "drawing" ? "Drawing it again, line by line." : "And the drawing itself."}
          </p>
          <Seal className={d.kSeal} size={38} />
        </div>
      </div>
    </div>
  );
}

/**
 * Where each sheet hangs on the wall, in vw (so the whole arrangement keeps its shape at any width): x, y, width,
 * a slight turn, and how near it sits (nearer moves more as you scroll). Composed by hand: the five favourites big
 * across the top, the rest smaller and quieter the further down my ranking they are.
 */
const HANG: Record<string, { x: number; y: number; w: number; r: number; z: number }> = {
  hill: { x: 4, y: 5, w: 38, r: -1.2, z: 1 },
  railing: { x: 55, y: 2, w: 37, r: 1, z: 0.95 },
  silver: { x: 63, y: 29, w: 24, r: -0.8, z: 0.9 },
  panels: { x: 21, y: 38, w: 30, r: 0.9, z: 0.85 },
  gaze: { x: 47, y: 56, w: 34, r: -0.6, z: 0.8 },
  akatsuki: { x: 44.5, y: 26, w: 15, r: 1.6, z: 0.55 },
  ronin: { x: 4.5, y: 36, w: 12.5, r: -2, z: 0.5 },
  classmates: { x: 84, y: 51, w: 12.5, r: 1.4, z: 0.45 },
  kaneki: { x: 4, y: 60.5, w: 14, r: 1.2, z: 0.42 },
  dish: { x: 20.5, y: 64, w: 14.5, r: -1.1, z: 0.4 },
  violet: { x: 36.5, y: 64.5, w: 9.5, r: 1.8, z: 0.36 },
  kimono: { x: 85.5, y: 64.5, w: 9.5, r: -1.5, z: 0.33 },
  grin: { x: 9, y: 77, w: 9, r: 1.3, z: 0.3 },
  power: { x: 29, y: 75.5, w: 7.6, r: -1.8, z: 0.27 },
  six: { x: 51, y: 78, w: 10.5, r: 1, z: 0.24 },
  profile: { x: 76, y: 76.5, w: 7.2, r: -1.2, z: 0.2 },
};
const WALL_H = 92; // vw

/** Tape colours: indigo, sakura, gold and sage washi. */
const TAPE = ["#5a5a9a", "#d9a3ab", "#c9a55c", "#9db39a"];

/**
 * The rest of the drawings, hung on one wall instead of lined up: sized by my own ranking, so the five I'd show anyone
 * are big across the top and the rest get smaller and quieter as they go down. They land in order as the wall comes
 * into view, sit at different depths as you scroll, and the one you point at comes forward.
 */
function Wall({ onOpen, offset }: { onOpen: Open; offset: number }) {
  const sec = useRef<HTMLElement>(null);
  const items = [...favourites, ...more];

  useEffect(() => {
    const s = sec.current;
    if (!s) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          s.setAttribute("data-landed", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(s);
    if (reduce) return () => io.disconnect();
    let raf = 0;
    let depth = "";
    let near = false;
    const update = () => {
      raf = 0;
      const r = s.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height); // 0 entering .. 1 leaving
      const v = (Math.max(0, Math.min(1, p)) - 0.5).toFixed(3);
      if (v !== depth) s.style.setProperty("--depth", (depth = v));
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const nio = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      update();
    });
    nio.observe(s);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      nio.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section ref={sec} className={d.wallSec} aria-labelledby="wall-title">
      <div className={d.wallHead}>
        <h3 id="wall-title" className={d.h3}>
          More drawings
        </h3>
        <p className={d.sub}>Sized by how much I like them: my own ranking, biggest first.</p>
      </div>
      <ol className={d.wall} style={{ ["--wall-h" as string]: `${WALL_H}vw` } as React.CSSProperties}>
        {items.map((it, i) => {
          const h = HANG[it.id];
          const fav = i < favourites.length;
          return (
            <li
              key={it.id}
              className={d.pin}
              data-fav={fav ? "" : undefined}
              style={
                {
                  "--x": `${h.x}vw`,
                  "--y": `${h.y}vw`,
                  "--w": `${h.w}vw`,
                  "--r": `${h.r}deg`,
                  "--z": h.z,
                  "--k": i,
                  "--tape": TAPE[i % TAPE.length],
                  "--tape2": TAPE[(i + 2) % TAPE.length],
                  zIndex: Math.round(h.z * 20) + 1,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                className={d.pinBtn}
                onClick={(e) => onOpen(offset + i, e)}
                aria-label={`${it.who ? `${it.who}, from ` : ""}${it.title}: open the drawing`}
              >
                <span className={d.pinPic} style={{ aspectRatio: `${it.w} / ${it.h}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={wallSrc(it.id)} alt="" loading="lazy" decoding="async" />
                </span>
                <span className={d.pinCap}>
                  <span className={d.pinTitle}>{it.title}</span>
                  {it.who && <span className={d.pinWho}>{it.who}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Drawings: Kazuha first, then the five favourites on the scroll, then the rest. Any of them opens close up. */
export function Drawings() {
  const [open, setOpen] = useState<Opening | null>(null);
  const onOpen: Open = (i, e) => {
    const target = e.currentTarget as HTMLElement;
    const img = target.querySelector("img") ?? target;
    const r = img.getBoundingClientRect();
    const pointer = "clientX" in e && e.clientX ? [e.clientX, e.clientY] : [r.left + r.width / 2, r.top + r.height / 2];
    playSample("page-turn", 0.25);
    setOpen({ index: i, from: r, origin: pointer as [number, number] });
  };

  return (
    <section id="drawings" className={d.chapter} aria-labelledby="drawings-title">
      <header className={d.head}>
        <h2 id="drawings-title" className={d.h2}>
          Drawings
        </h2>
        <p className={d.lede}>Pencil on paper, mostly anime. Ranked by me, best first.</p>
      </header>
      <Kazuha onOpen={onOpen} />
      <Wall onOpen={onOpen} offset={1} />
      <Lightbox
        key={open ? `${open.index}:${open.origin.join(",")}` : "closed"}
        items={all}
        open={open}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
