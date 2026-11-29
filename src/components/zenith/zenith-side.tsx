"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { Glitch } from "@/components/glitch";
import { SoundToggle } from "@/components/sound-toggle";
import {
  enter as enterSound,
  tick,
  unlock,
  playSample,
  preloadSamples,
} from "@/lib/sound";
import { NightSky, type SkyApi } from "./night-sky";
import { Kazuha } from "./kazuha";
import { Prologue, Sketchbook, Poems, Books } from "./chapters";
import { Radio, Frames, Chess, Letters } from "./chapters-two";
import { DawnFooter } from "./dawn-footer";
import { Firefly } from "./firefly";
import { findSecret } from "@/lib/secrets";
import z from "./zenith.module.css";

const NAV = [
  { id: "sketches", label: "Sketches" },
  { id: "poems", label: "Poems" },
  { id: "books", label: "Books" },
  { id: "music", label: "Music" },
  { id: "frames", label: "Frames" },
  { id: "chess", label: "Chess" },
  { id: "letters", label: "Letters" },
];

/** the chapters by the hour they fall, for the clock's list */
const HOURS = [
  { id: "top", hour: "19:00", label: "Dusk" },
  { id: "sketches", hour: "21:00", label: "Kazuha" },
  { id: "sketchbook", hour: "22:00", label: "The sketchbook" },
  { id: "poems", hour: "23:00", label: "Poems" },
  { id: "books", hour: "01:00", label: "Books" },
  { id: "music", hour: "02:00", label: "Night radio" },
  { id: "frames", hour: "03:00", label: "Frames" },
  { id: "chess", hour: "05:00", label: "Chess" },
  { id: "letters", hour: "06:00", label: "Letters" },
];

/** "21:00" → minutes after 19:00, running past midnight */
function mins(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const t = h * 60 + m;
  return (t < 19 * 60 ? t + 24 * 60 : t) - 19 * 60;
}
const NIGHT = mins("06:30"); // 690 minutes from dusk to dawn

/** a word from Zenbot, if it's out */
function zenbotSay(text: string, gesture: string) {
  window.dispatchEvent(
    new CustomEvent("zenbot:say", { detail: { text, gesture } }),
  );
}

/** names for the visitor's constellations, from lines of his poems */
const CONSTELLATIONS = [
  "the scarlet shadow",
  "the fleeting moment",
  "the stars we were among",
  "a person, then a poem",
  "the rose-tinted clouds",
  "a caressing tulip",
  "the brightest flames",
];

function fmt(m: number) {
  const t = (19 * 60 + Math.round(m)) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/**
 * Zenith, the creative side: one night, dusk to dawn. Scrolling is the clock. Each chapter happens at an hour of the
 * night (sketches at nine, poems before midnight, books at one, music, anime and games in the small hours, one more
 * game of chess at five, letters at first light), and the sky behind it all keeps time: the colour of the hour, the
 * moon crossing, the stars drifting west.
 */
export function ZenithSide() {
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<SkyApi | null>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  const [cut, setCut] = useState<"in" | "out">("in");
  const [section, setSection] = useState("top");
  // the clock opens the night's hours: every chapter by the time it falls
  const [hoursOpen, setHoursOpen] = useState(false);
  const hoursBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hoursOpen) return;
    const away = (e: PointerEvent) => {
      if (!hoursBox.current?.contains(e.target as Node)) setHoursOpen(false);
    };
    const box = hoursBox.current;
    // Escape closes it and hands focus back to the clock; tabbing out of the list closes it too
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const inside = box?.contains(document.activeElement);
      setHoursOpen(false);
      if (inside) box?.querySelector("button")?.focus();
    };
    const out = (e: FocusEvent) => {
      if (!box?.contains(e.relatedTarget as Node | null)) setHoursOpen(false);
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", key);
    box?.addEventListener("focusout", out);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", key);
      box?.removeEventListener("focusout", out);
    };
  }, [hoursOpen]);
  const [stars, setStars] = useState(0);
  const [wish, setWish] = useState(0);
  const scrollM = useRef(0);
  const lapsing = useRef(false);
  const [named, setNamed] = useState<string | null>(null);
  const dest = useRef("/");

  // sound needs a gesture first; then the night is quietly there (crickets, air), under everything
  useEffect(() => {
    let stopNight: (() => void) | null = null;
    const go = () => {
      unlock();
      preloadSamples(["page-turn", "chime", "leaves", "chess-move", "whoosh"]);
      if (!stopNight) stopNight = playSample("night-loop", 0.07, true);
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go);
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("keydown", go);
      stopNight?.();
    };
  }, []);

  // night background on the document, so overscroll never flashes white
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.backgroundColor;
    html.style.backgroundColor = "#0a0714";
    html.setAttribute("data-js", "");
    return () => {
      html.style.backgroundColor = prev;
    };
  }, []);

  // smooth scroll, and the clock: where you are in the page is what time it is
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const lenis = reduce ? null : new Lenis({ anchors: true, lerp: 0.085 });
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);

    let anchors: { top: number; m: number }[] = [];
    const measure = () => {
      anchors = [...el.querySelectorAll<HTMLElement>("[data-hour]")]
        .map((s) => ({
          top: s.getBoundingClientRect().top + window.scrollY,
          m: mins(s.dataset.hour!),
        }))
        .sort((a, b) => a.top - b.top);
    };
    let lastShown = "";
    const onScroll = () => {
      if (!anchors.length) measure();
      const y = window.scrollY + window.innerHeight * 0.45;
      let m = 0;
      if (y <= anchors[0].top) m = anchors[0].m;
      else if (y >= anchors[anchors.length - 1].top) {
        const lastA = anchors[anchors.length - 1];
        const end =
          document.documentElement.scrollHeight - window.innerHeight * 0.55;
        m =
          lastA.m +
          (NIGHT - lastA.m) *
            Math.min(1, (y - lastA.top) / Math.max(1, end - lastA.top));
      } else {
        for (let i = 0; i < anchors.length - 1; i++) {
          const a = anchors[i];
          const b = anchors[i + 1];
          if (y >= a.top && y < b.top) {
            m = a.m + (b.m - a.m) * ((y - a.top) / (b.top - a.top));
            break;
          }
        }
      }
      sky.current?.setTime(m / NIGHT);
      scrollM.current = m;
      // the land sinks away as the dawn footer rises with its own horizon
      // the dawn footer (the chess quote has a <footer> of its own, earlier on the page)
      const foot = el.querySelector("footer[data-hour]");
      if (foot) {
        const top = foot.getBoundingClientRect().top;
        const vh = window.innerHeight;
        sky.current?.setLand(
          Math.min(1, Math.max(0, (top - vh * 0.35) / (vh * 0.5))),
        );
      }
      el.style.setProperty("--night", (m / NIGHT).toFixed(4));
      const label = fmt(m);
      if (label !== lastShown && clock.current) {
        lastShown = label;
        clock.current.textContent = label;
      }
      el.setAttribute("data-scrolled", String(window.scrollY > 8));
    };
    measure();
    onScroll();
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // reveal on scroll, and which chapter is in view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-shown", "");
          reveal.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    el.querySelectorAll("[data-reveal]").forEach((n) => reveal.observe(n));
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setSection(e.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    // every chapter the clock's list knows, the sketchbook included
    HOURS.map((h) => h.id).forEach((id) => {
      const s = document.getElementById(id);
      if (s) spy.observe(s);
    });
    return () => {
      reveal.disconnect();
      spy.disconnect();
    };
  }, []);

  const leave = (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    if (cut === "out") return;
    dest.current = href;
    unlock();
    enterSound();
    setCut("out");
  };

  return (
    <div ref={root} className={z.root}>
      <NightSky
        api={sky}
        className={z.sky}
        onStar={(n) => {
          setStars(n);
          playSample("chime", 0.35);
          // every third line, the sky names what you drew, after a phrase from his poems
          if (n % 3 === 0) {
            setNamed(CONSTELLATIONS[(n / 3 - 1) % CONSTELLATIONS.length]);
            zenbotSay(
              "Ooh. I'd name a star after you, but they're taken.",
              "wink",
            );
            findSecret("constellation");
          }
        }}
        onRestore={() => setNamed("__back")}
        onLapse={(v) => {
          if (v !== null && !lapsing.current) {
            lapsing.current = true;
            zenbotSay("Whoa, whoa! The whole night is going by!", "shock");
            findSecret("moon");
          } else if (v === null) lapsing.current = false;
          // the clock and the dial run with the held night, then hand back to the scroll
          const m = v === null ? scrollM.current : v * NIGHT;
          if (clock.current) clock.current.textContent = fmt(m);
          root.current?.style.setProperty("--night", (m / NIGHT).toFixed(4));
        }}
        onWish={() => {
          setWish((w) => w + 1);
          playSample("chime", 0.6);
          zenbotSay("You caught one! Wish for something good.", "love");
          findSecret("wish");
        }}
      />
      {named && (
        <p key={named} className={z.wish} role="status">
          {named === "__back" ? (
            "Your constellation from last time is still up there."
          ) : (
            <>
              You drew <em>{named}</em>.
            </>
          )}
        </p>
      )}
      {wish > 0 && (
        <p key={wish} className={z.wish} role="status">
          You caught a shooting star. Make a wish.
        </p>
      )}
      <Glitch
        key={cut}
        mode={cut}
        onCovered={() => router.push(dest.current)}
        seed={cut === "out" ? 41 : 19}
        palette="art"
      />

      <a className={z.skip} href="#sketches">
        Skip to content
      </a>

      <header className={z.top}>
        <Link
          href="/"
          className={z.mark}
          onClick={leave("/")}
          aria-label="Zenith, the creative side. Back to the two sides"
        >
          Zenith
        </Link>
        <div className={z.clock} ref={hoursBox}>
          <i className={z.moonDot} aria-hidden="true" />
          <button
            type="button"
            className={z.clockBtn}
            aria-expanded={hoursOpen}
            aria-controls="night-hours"
            aria-label="The night's hours: jump to a chapter"
            onClick={() => {
              setHoursOpen((o) => !o);
              tick(1.1);
            }}
          >
            <span ref={clock}>19:00</span>
          </button>
          {hoursOpen && (
            <ol id="night-hours" className={z.hours}>
              {HOURS.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    aria-current={section === h.id ? "true" : undefined}
                    onClick={() => {
                      setHoursOpen(false);
                      playSample("page-turn", 0.25);
                    }}
                  >
                    {h.hour}
                    <span>{h.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
        <nav className={z.nav} aria-label="Chapters">
          <ol>
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  aria-current={
                    section === n.id ||
                    (n.id === "sketches" && section === "sketchbook")
                      ? "true"
                      : undefined
                  }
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
            Ahmed <span aria-hidden="true">→</span>
          </a>
        </div>
      </header>

      <main>
        <Prologue stars={stars} />
        <Kazuha />
        <Sketchbook />
        <Poems />
        <Books />
        <Radio />
        <Frames />
        <Chess />
        <Letters />
      </main>
      <DawnFooter onLeave={leave} />
      <Firefly />
    </div>
  );
}
