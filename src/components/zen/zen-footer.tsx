"use client";

import { whenNear } from "@/lib/when-near";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { email, links } from "@/components/zenith/zenith-data";
import { createScene, type Scene } from "./scene-gl";
import { PAPER } from "./opening";
import f from "./zen-footer.module.css";

const SRC = {
  paint: "/zenith/scenes/footer.webp",
  ink: "/zenith/scenes/footer-ink.webp",
  order: "/zenith/scenes/footer-order.webp",
  life: "/zenith/scenes/footer-life.png",
  size: [1672, 941] as [number, number],
};

/** the road down the valley, far end first */
const ROAD: [number, number][] = [
  [0.4137, 0.8077],
  [0.4007, 0.8165],
  [0.3907, 0.8307],
  [0.3947, 0.8449],
  [0.4147, 0.8573],
  [0.4386, 0.8679],
  [0.4545, 0.8856],
  [0.4625, 0.9104],
  [0.4585, 0.9352],
  [0.4466, 0.9635],
];

const ELSEWHERE = [
  { ...links.instagram, logo: "instagram", what: "Photos" },
  { ...links.poetry, logo: "instagram", what: "Poems" },
  { ...links.pinterest, logo: "pinterest", what: "Drawings" },
  { ...links.spotify, logo: "spotify", what: "Playlists" },
  { ...links.goodreads, logo: "goodreads", what: "Books" },
  { ...links.chess, logo: "chess-com", what: "Chess" },
];

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

/**
 * The end of the night: the same arches from the opening, later, with nobody there now. It draws itself in pencil
 * when you reach it, the paint comes in, and the valley carries on without me: headlights down the road, the
 * lantern, fireflies over the fields. Where to find me is written in the sky.
 */
export function ZenFooter({ onLeave }: { onLeave: (href: string) => (e: React.MouseEvent) => void }) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"paper" | "drawing" | "painted" | "fallback">("paper");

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
        scene.set({ draw: 1.1, wash: 2.2, alive: 0, night: 0 });
        setPhase("painted");
        return;
      }
      setPhase("drawing");
      scene.start();
      const t0 = performance.now();
      const run = () => {
        const t = (performance.now() - t0) / 1000;
        if (!scene) return;
        scene.state.draw = 1.04 * inOut(t / 2.6);
        scene.state.wash = 2 * out((t - 1.9) / 2.6);
        scene.state.alive = clamp((t - 3.6) / 1.5);
        if (t > 3.6) setPhase("painted");
        if (t < 6) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    };

    let visible = false;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && e.intersectionRatio > 0.35) start();
        if (!scene || reduce || !started) return;
        if (visible) scene.start();
        else scene.stop();
      },
      { threshold: [0, 0.35, 0.6] },
    );
    io.observe(sec);

    // built (textures fetched, shader compiled) only as the footer comes near
    const build = () => createScene(canvas, SRC, { focus: [0.86, 0.5], lamp: [0.841, 0.436], road: ROAD, paper: PAPER, fireflies: [0.74, 0.97] })
      .then((s) => {
        if (dead) return s?.destroy();
        if (!s) return setPhase("fallback");
        scene = s;
        s.set({ draw: 0, wash: 0, alive: 0, night: 0 });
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
    <footer ref={root} id="end" className={f.foot} data-phase={phase} aria-labelledby="end-title">
      <div ref={host} className={f.plate}>
        {phase === "fallback" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={f.img} src={SRC.paint} alt="" />
        )}
        <span className={f.scrim} aria-hidden="true" />
        <div className={f.content}>
          <h2 id="end-title" className={f.title}>
            Write to me
          </h2>
          <a className={f.mail} href={`mailto:${email}`}>
            {email}
          </a>
          <p className={f.where}>Or find me where I keep these things:</p>
          <ul className={f.links}>
            {ELSEWHERE.map((l) => (
              <li key={`${l.href}`}>
                <a href={l.href} target="_blank" rel="noreferrer">
                  <Logo slug={l.logo} className={f.logo} />
                  <span className={f.what}>{l.what}</span>
                  <span className={f.handle}>{l.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* the way across, as a card you can't miss: the other side's portrait, its name, and where it goes */}
        <a href="/ahmed" className={f.other} onClick={onLeave("/ahmed")}>
          <span className={f.otherFace}>
            <span className={f.otherPic} aria-hidden="true" />
            <span className={f.otherBody}>
              <span className={f.otherKicker}>There&rsquo;s another side to me</span>
              <span className={f.otherName}>Ahmed</span>
              <span className={f.otherWhat}>The AI engineer: ReticulOS, agents, production AI</span>
            </span>
            <span className={f.otherGo}>
              Visit the technical side
              <svg viewBox="0 0 24 12" aria-hidden="true">
                <path d="M0 6 H21 M16 1 L22 6 L16 11" />
              </svg>
            </span>
          </span>
        </a>
        <p className={f.small}>
          <span>© 2026 Ahmed Raza Ansari</span>
          <a href="#top">Back to the start</a>
        </p>
        <p className={f.sr}>
          A painting of the same arches from the top of the page, later that night with nobody there, over a valley
          with a town, a road, a viaduct and the bay under a crescent moon.
        </p>
      </div>
    </footer>
  );
}
