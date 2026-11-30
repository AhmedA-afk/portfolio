"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { isLite } from "@/components/perf-tier";
import { Glitch } from "@/components/glitch";
import { SoundToggle } from "@/components/sound-toggle";
import { enter as enterSound, tick, unlock, playSample, preloadSamples } from "@/lib/sound";
import { Opening } from "./opening";
import { Drawings } from "./drawings";
import { Poems } from "./poems";
import { Books } from "./books";
import { Music } from "./music";
import { Games } from "./games";
import { ZenFooter } from "./zen-footer";
import { SealInk } from "./pencil-frame";
import z from "./zen.module.css";

const NAV = [
  { id: "drawings", label: "Drawings" },
  { id: "poems", label: "Poems" },
  { id: "books", label: "Books" },
  { id: "music", label: "Music" },
  { id: "games", label: "Games" },
];

/**
 * Zenith, the creative side, drawn on a sketchbook page. Every scene starts as pencil on the paper, the paint floods in
 * after the lines, and then it comes alive.
 */
export function ZenSide() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [cut, setCut] = useState<"in" | "out">("in");
  const [section, setSection] = useState("top");
  const dest = useRef("/");

  // sound waits for a first gesture
  useEffect(() => {
    const go = () => {
      unlock();
      preloadSamples(["page-turn", "chime", "leaves", "whoosh"]);
    };
    window.addEventListener("pointerdown", go, { once: true });
    window.addEventListener("keydown", go, { once: true });
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
    };
  }, []);

  // the paper runs under the overscroll too
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.backgroundColor;
    html.style.backgroundColor = "#e6e2e9";
    html.setAttribute("data-js", "");
    return () => {
      html.style.backgroundColor = prev;
    };
  }, []);

  // smooth scroll; the header reads light over the painting and graphite over the paper
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // smooth scrolling, except on the lighter version, which scrolls natively (off the main thread)
    let lenis = reduce || isLite() ? null : new Lenis({ anchors: true, lerp: 0.09 });
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);
    const goNative = () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
    window.addEventListener("perf:lite", goNative);
    // the close-up stops the page scrolling underneath it
    const lock = (e: Event) => {
      const on = (e as CustomEvent<boolean>).detail;
      if (on) lenis?.stop();
      else lenis?.start();
      document.documentElement.style.overflow = on ? "hidden" : "";
    };
    window.addEventListener("zen:lock", lock);
    // over a painting (the opening, or the footer once you reach it) the header reads light. Watched by observers
    // rather than measured on every scroll, and written only when it changes.
    let overTop = true;
    let overEnd = false;
    let shown = "";
    const write = () => {
      const v = String(overTop || overEnd);
      if (v !== shown) el.setAttribute("data-over", (shown = v));
    };
    const top = document.getElementById("top");
    const end = document.getElementById("end");
    let ios: IntersectionObserver[] = [];
    const watch = () => {
      ios.forEach((io) => io.disconnect());
      const h = window.innerHeight;
      // the opening still shows below the header's 64px band; the footer has reached the top 40px
      const a = new IntersectionObserver(([e]) => ((overTop = e.isIntersecting), write()), {
        rootMargin: `-64px 0px ${-(h - 65)}px 0px`,
      });
      const b = new IntersectionObserver(([e]) => ((overEnd = e.isIntersecting), write()), {
        rootMargin: `0px 0px ${-(h - 40)}px 0px`,
      });
      if (top) a.observe(top);
      if (end) b.observe(end);
      ios = [a, b];
    };
    let lastH = window.innerHeight;
    const onResize = () => {
      if (window.innerHeight === lastH) return;
      lastH = window.innerHeight;
      watch();
    };
    watch();
    write();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      window.removeEventListener("zen:lock", lock);
      window.removeEventListener("perf:lite", goNative);
      window.removeEventListener("resize", onResize);
      ios.forEach((io) => io.disconnect());
    };
  }, []);

  // which chapter is in view, for the header
  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSection(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["top", ...NAV.map((n) => n.id)].forEach((id) => {
      const s = document.getElementById(id);
      if (s) spy.observe(s);
    });
    return () => spy.disconnect();
  }, []);

  const leave = (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (cut === "out") return;
    dest.current = href;
    unlock();
    enterSound();
    setCut("out");
  };

  return (
    <div ref={root} className={z.root} data-over="true">
      <SealInk />
      <Glitch
        key={cut}
        mode={cut}
        onCovered={() => router.push(dest.current)}
        seed={cut === "out" ? 41 : 19}
        palette="art"
      />
      <a className={z.skip} href="#drawings">
        Skip to content
      </a>

      <header className={z.top}>
        <Link href="/" className={z.mark} onClick={leave("/")} aria-label="Zenith, creative side. Back to the two sides">
          Zenith
          {/* the name is the way home: said so, with the two halves it goes back to */}
          <span className={z.markHome}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="1.5" y="1.5" width="17" height="17" rx="1.5" />
              <path d="M10 1.5 V18.5" />
              <path d="M1.5 1.5 H10 V18.5 H1.5 Z" className={z.markHomeHalf} />
            </svg>
            <span className={z.markHomeText}>Both sides</span>
          </span>
        </Link>
        <nav aria-label="Chapters">
          <ol className={z.nav}>
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  aria-current={section === n.id ? "true" : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && tick(0.9)}
                  onClick={() => playSample("page-turn", 0.25)}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={z.topRight}>
          <SoundToggle />
          <a href="/ahmed" className={z.switch} onClick={leave("/ahmed")}>
            Ahmed
          </a>
        </div>
      </header>

      <main>
        <Opening />
        <Drawings />
        <Poems />
        <Books />
        <Music />
        <Games />
      </main>
      <ZenFooter onLeave={leave} />
    </div>
  );
}
