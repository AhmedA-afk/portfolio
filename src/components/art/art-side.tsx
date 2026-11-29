"use client";

import { useCycle } from "@/components/use-cycle";
import { StarTrails } from "./star-trails";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Glitch } from "@/components/glitch";
import { HoldButton } from "@/components/sides/hold-button";
import { SoundToggle } from "@/components/sound-toggle";
import { enter as enterSound, knock, rustle, tick, unlock } from "@/lib/sound";
import {
  chapters,
  cover,
  email,
  epigraph,
  links,
  opening,
  reading,
} from "./art-data";
import a from "./art.module.css";

const STAR =
  "M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z";

/** Seeded noise, so the server and the browser draw the same shelf. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** The creative side: a book. A cover, a contents page, four chapters on paper, and a back cover. */
export function ArtSide() {
  const root = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState<"in" | "out">("in");
  const [chapter, setChapter] = useState("");
  const dest = useRef("/");
  const router = useRouter();

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.backgroundColor;
    html.style.backgroundColor = "#0e0a16";
    document.body.style.backgroundColor = "#0e0a16";
    html.setAttribute("data-js", "");
    router.prefetch("/ahmed");
    return () => {
      html.style.backgroundColor = prev;
      document.body.style.backgroundColor = "";
    };
  }, [router]);

  // gestures unlock sound; the cover follows the pointer a little; the bar goes solid once the page moves
  useEffect(() => {
    const go = () => unlock();
    // the bar goes solid once the page moves; the bookmark ribbon grows as you read
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.current?.setAttribute("data-scrolled", String(window.scrollY > 8));
      root.current?.style.setProperty(
        "--progress",
        (max > 0 ? window.scrollY / max : 0).toFixed(4),
      );
    };
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        root.current?.style.setProperty(
          "--px",
          ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3),
        );
        root.current?.style.setProperty(
          "--py",
          ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3),
        );
      });
    };
    window.addEventListener("pointerdown", go);
    window.addEventListener("click", go);
    window.addEventListener("touchend", go);
    window.addEventListener("keydown", go);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("click", go);
      window.removeEventListener("touchend", go);
      window.removeEventListener("keydown", go);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // pages settle onto the desk the first time they come into view, with a rustle
  useEffect(() => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-shown", "true");
          if (e.target.getAttribute("data-reveal") === "page") rustle();
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -14% 0px" },
    );
    els.forEach((el) => io.observe(el));

    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setChapter(e.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) spy.observe(el);
    });
    return () => {
      io.disconnect();
      spy.disconnect();
    };
  }, []);

  // smooth scroll, and the poetry year that fills in with the scroll
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // chapter numerals drift a little slower than the page, for depth
      document.querySelectorAll<HTMLElement>(`.${a.chapterN}`).forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 18 },
          {
            yPercent: -14,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      const year = document.querySelector<HTMLElement>("[data-year]");
      if (year) {
        ScrollTrigger.create({
          trigger: year,
          start: "top 85%",
          end: "bottom 35%",
          scrub: true,
          onUpdate: (self) =>
            year.style.setProperty("--inked", (self.progress * 366).toFixed(1)),
        });
      }
      // the cover dims into a night desk as the contents page slides over it, and its words step aside
      gsap.to(`.${a.coverArt}`, {
        yPercent: 6,
        scale: 1.06,
        filter: "brightness(0.34) saturate(0.8)",
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: () => window.innerHeight * 1.1,
          scrub: true,
        },
      });
      gsap.to(`.${a.coverFade}`, {
        opacity: 0,
        y: -90,
        ease: "none",
        scrollTrigger: {
          start: 0,
          end: () => window.innerHeight * 0.55,
          scrub: true,
        },
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const year = document.querySelector<HTMLElement>("[data-year]");
      year?.style.setProperty("--inked", "366");
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      mm.revert();
      gsap.ticker.remove(raf);
      lenis?.destroy();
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
  const covered = () => router.push(dest.current);

  return (
    <div ref={root} className={a.root}>
      <span id="top" className={a.topAnchor} aria-hidden="true" />
      <Glitch
        key={cut}
        mode={cut}
        onCovered={covered}
        seed={cut === "out" ? 41 : 19}
        palette="art"
      />

      <span className={a.ribbon} aria-hidden="true" />

      <a className={a.skip} href="#contents">
        Skip to contents
      </a>
      <header className={a.top}>
        <Link
          href="/"
          className={a.mark}
          onClick={leave("/")}
          aria-label="Zenith, creative side. Back to the two sides"
        >
          <span className={a.markName}>Zenith</span>
          <span className={a.markSide}>Creative</span>
        </Link>
        <nav className={a.nav} aria-label="Chapters">
          <ol>
            {chapters.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  aria-current={chapter === c.id ? "true" : undefined}
                  onPointerEnter={() => tick(0.72)}
                  onClick={() => rustle()}
                >
                  <span className={a.navN}>{c.n}</span>
                  {c.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={a.topRight}>
          <SoundToggle />
          <Link
            href="/ahmed"
            className={a.switch}
            onClick={leave("/ahmed")}
            onPointerEnter={() => tick(1)}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d={STAR} />
            </svg>
            Ahmed
          </Link>
        </div>
      </header>

      {/* phones: the chapters as a paper label at the bottom */}
      <label className={a.jump}>
        <span className="sr-only">Jump to a chapter</span>
        <select
          value={chapter || "cover"}
          onChange={(e) =>
            document
              .querySelector<HTMLAnchorElement>(
                `a[href="#${e.target.value === "cover" ? "top" : e.target.value}"]`,
              )
              ?.click()
          }
        >
          <option value="cover">Cover</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.n}. {c.title}
            </option>
          ))}
        </select>
      </label>

      <main>
        <Cover />
        <Contents />
        <Poetry />
        <Reading />
        <Play />
        <Letters />
      </main>

      <footer className={a.back}>
        <StarTrails className={a.trails} />
        <svg className={a.backWord} viewBox="0 0 1000 250" aria-hidden="true">
          <text x="10" y="200" textLength="980" lengthAdjust="spacingAndGlyphs">
            Zenith
          </text>
        </svg>
        <p className={a.theEnd}>the end, for now.</p>
        <div className={a.backRow}>
          <span>© 2026 Ahmed Raza Ansari</span>
          <a href="#top">Back to the cover ↑</a>
          <a href="/ahmed" onClick={leave("/ahmed")} className={a.toAhmed}>
            The other side: Ahmed ›
          </a>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ the cover */

function Cover() {
  return (
    <section id="cover" className={a.cover} aria-labelledby="cover-title">
      <div className={a.coverSticky}>
        <div className={a.coverArt}>
          <div className={a.coverArtIn}>
            <Image
              src="/media/sides/zenith.png"
              alt="Illustration of Zenith at night, in violet light"
              width={1064}
              height={720}
              sizes="100vw"
              priority
            />
          </div>
        </div>
        <div className={a.coverShade} aria-hidden="true" />
        <div className={a.coverFade}>
          <div className={a.coverText}>
            <p className={a.kicker}>
              <span>Side B</span> the {cover.side.toLowerCase()} side
            </p>
            <h1 id="cover-title" className={a.coverTitle}>
              <span className={a.coverMask}>
                <span>{cover.title}</span>
              </span>
            </h1>
            <p className={a.coverTag}>{cover.tagline}</p>
          </div>

          <ul className={a.coverNotes} aria-label="Margin notes">
            {cover.notes.map((n, i) => (
              <li key={n} style={{ "--i": i } as React.CSSProperties}>
                <svg viewBox="0 0 40 20" aria-hidden="true">
                  <path d="M2 14 C 12 4, 24 4, 36 10 M30 5 L36 10 L29 13" />
                </svg>
                {n}
              </li>
            ))}
          </ul>

          <p className={a.turn} aria-hidden="true">
            Turn the page
            <span />
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ contents */

function Contents() {
  return (
    <section
      id="contents"
      className={a.spread}
      aria-labelledby="contents-title"
    >
      <article className={`${a.page} ${a.contents}`} data-reveal="page">
        <p className={a.folio} aria-hidden="true">
          <span>Zenith</span>
          <span>1</span>
        </p>
        <div className={a.front}>
          {/* a frontispiece in pencil: what the name means */}
          <figure className={a.sketch}>
            <div className={a.sketchArt}>
              <svg viewBox="0 0 320 190" aria-hidden="true">
                <path
                  className={a.sk}
                  style={{ "--k": 0 } as React.CSSProperties}
                  pathLength={1}
                  d="M12 168 C 80 165, 240 171, 308 167"
                />
                <path
                  className={`${a.sk} ${a.skDome}`}
                  style={{ "--k": 1 } as React.CSSProperties}
                  pathLength={1}
                  d="M34 168 C 36 3, 284 3, 286 168"
                />
                <path
                  className={a.sk}
                  style={{ "--k": 2 } as React.CSSProperties}
                  pathLength={1}
                  d="M160 165 L160 58"
                />
                <path
                  className={a.sk}
                  style={{ "--k": 3 } as React.CSSProperties}
                  pathLength={1}
                  d="M154 66 L160 57 L166 66"
                />
                <path
                  className={a.skStar}
                  d="M160 32 L162.6 41.4 L172 44 L162.6 46.6 L160 56 L157.4 46.6 L148 44 L157.4 41.4 Z"
                />
                <circle className={a.skYou} cx="160" cy="168" r="3.4" />
              </svg>
              <span className={a.lZenith} aria-hidden="true">
                zenith
              </span>
              <span className={a.lHorizon} aria-hidden="true">
                horizon
              </span>
              <span className={a.lYou} aria-hidden="true">
                you
              </span>
            </div>
            <figcaption>
              The zenith: the point in the sky directly above you.
            </figcaption>
          </figure>

          <blockquote className={a.epigraph}>
            <p>{epigraph.text}</p>
            <footer>— {epigraph.source}</footer>
          </blockquote>
        </div>
        <h2 id="contents-title" className={a.contentsTitle}>
          Contents
        </h2>
        <ol className={a.toc}>
          {chapters.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onPointerEnter={() => tick(0.7)}
                onClick={() => rustle()}
              >
                <span className={a.tocN}>{c.n}.</span>
                <span className={a.tocTitle}>{c.title}</span>
                <span className={a.leader} aria-hidden="true" />
                <span className={a.tocPage}>{c.page}</span>
              </a>
            </li>
          ))}
        </ol>
      </article>
    </section>
  );
}

/* ------------------------------------------------------------------ chapter openers */

function Opener({
  n,
  title,
  sub,
  id,
}: {
  n: string;
  title: string;
  sub: string;
  id: string;
}) {
  return (
    <header className={a.opener}>
      <p className={a.chapterN} aria-hidden="true">
        {n}.
      </p>
      <h2 id={`${id}-title`} className={a.chapterTitle}>
        <span className={a.visuallyHidden}>Chapter {n}: </span>
        {title}
      </h2>
      <svg className={a.flourish} viewBox="0 0 300 24" aria-hidden="true">
        <path d="M2 14 C 40 2, 70 22, 110 12 S 180 4, 220 14 S 270 20, 298 8" />
      </svg>
      <p className={a.chapterSub}>{sub}</p>
    </header>
  );
}

/* ------------------------------------------------------------------ i. poetry */

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function Poetry() {
  // hovering a dot shows its day of 2023
  const [day, setDay] = useState<{ d: number; x: number; y: number } | null>(
    null,
  );
  const onOver = (e: React.PointerEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.tagName !== "I") return;
    const d = Number(t.dataset.d);
    const box = e.currentTarget.getBoundingClientRect();
    const r = t.getBoundingClientRect();
    setDay({ d, x: r.left - box.left + r.width / 2, y: r.top - box.top });
  };

  return (
    <section id="poetry" className={a.spread} aria-labelledby="poetry-title">
      <article className={a.page} data-reveal="page">
        <p className={a.folio} aria-hidden="true">
          <span>i. Poetry</span>
          <span>3</span>
        </p>
        <Opener id="poetry" n="i" title="Poetry" sub="@apoetry_aday" />
        <div className={a.poetryBody}>
          <p className={a.lede}>
            <span className={a.dropcap}>I</span>n 2023 I wrote a poem a day, and
            posted them on{" "}
            <a href={links.poems.href} target="_blank" rel="noreferrer">
              {links.poems.label}
            </a>
            .
          </p>

          <figure className={a.yearFig}>
            {/* 2023 began on a Sunday, so day d sits in week d / 7, row d % 7 */}
            <div
              className={a.year}
              data-year
              aria-hidden="true"
              onPointerOver={onOver}
              onPointerLeave={() => setDay(null)}
            >
              <div className={a.months}>
                {MONTHS.map((m, i) => (
                  <span
                    key={i}
                    style={{ gridColumn: Math.floor(MONTH_START[i] / 7) + 1 }}
                  >
                    {m}
                  </span>
                ))}
              </div>
              <div className={a.days}>
                {Array.from({ length: 365 }, (_, d) => (
                  <i
                    key={d}
                    data-d={d}
                    style={
                      {
                        "--d": d,
                        gridColumn: Math.floor(d / 7) + 1,
                        gridRow: (d % 7) + 1,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              {day && (
                <span className={a.dayTip} style={{ left: day.x, top: day.y }}>
                  day {day.d + 1} · {DAY.format(Date.UTC(2023, 0, 1 + day.d))}
                </span>
              )}
            </div>
            <figcaption>2023, one day at a time.</figcaption>
          </figure>

          <a
            className={a.inkLink}
            href={links.poems.href}
            target="_blank"
            rel="noreferrer"
          >
            Read them on Instagram ↗
          </a>
        </div>
      </article>
    </section>
  );
}

/* ------------------------------------------------------------------ ii. reading */

const SPINES = [
  "#3b2f4f",
  "#5c2f36",
  "#2f3e5c",
  "#45502f",
  "#7a5a2e",
  "#26222b",
  "#6a4f7d",
  "#8a3b2f",
  "#2e4a48",
  "#5b4a3a",
];

function Reading() {
  const books = useMemo(() => {
    const r = rand(61);
    const list = Array.from(
      { length: reading.count - reading.now.length },
      (_, i) => ({
        key: `b${i}`,
        w: 14 + Math.round(r() * 16),
        h: 72 + Math.round(r() * 26),
        tone: SPINES[Math.floor(r() * SPINES.length)],
        bands: Math.floor(r() * 3),
        lean: r() > 0.93 ? (r() > 0.5 ? 4 : -4) : 0,
        title: "",
        author: "",
      }),
    );
    // the two on the nightstand are on the shelf too, marked with a ribbon
    reading.now.forEach((b, i) =>
      list.splice(17 + i * 23, 0, {
        key: b.title,
        w: 30,
        h: 96,
        tone: b.tone,
        bands: 1,
        lean: 0,
        title: b.title,
        author: b.author,
      }),
    );
    return list;
  }, []);

  return (
    <section id="reading" className={a.spread} aria-labelledby="reading-title">
      <article className={a.page} data-reveal="page">
        <p className={a.folio} aria-hidden="true">
          <span>ii. Reading</span>
          <span>9</span>
        </p>
        <Opener
          id="reading"
          n="ii"
          title="Reading"
          sub={`${reading.count} books & counting`}
        />

        <div className={a.readingBody}>
          <p className={a.lede}>
            Mostly classics and sci-fi. {reading.count} on the shelf,{" "}
            {reading.rated} of them rated. On the nightstand right now:
          </p>

          <ul className={a.nightstand}>
            {reading.now.map((b, i) => (
              <li
                key={b.title}
                style={{ "--tone": b.tone, "--i": i } as React.CSSProperties}
              >
                <span className={a.bookCover}>
                  <span className={a.bookTitle}>{b.title}</span>
                  <span className={a.bookRule} aria-hidden="true" />
                  <span className={a.bookAuthor}>{b.author}</span>
                </span>
                <span className={a.bookNow}>reading now</span>
              </li>
            ))}
          </ul>
        </div>

        <figure className={a.shelfFig}>
          <div
            className={a.shelf}
            role="img"
            aria-label={`A shelf of ${reading.count} books`}
          >
            {[books.slice(0, 31), books.slice(31)].map((row, r) => (
              <div key={r} className={a.planks}>
                <div className={a.plank}>
                  {row.map((b) => (
                    <span
                      key={b.key}
                      className={`${a.spine} ${b.title ? a.spineNow : ""}`}
                      style={
                        {
                          "--w": `${b.w}px`,
                          "--h": `${b.h}%`,
                          "--tone": b.tone,
                          "--lean": `${b.lean}deg`,
                        } as React.CSSProperties
                      }
                      data-bands={b.bands}
                      onPointerEnter={() => tick(0.62 + (b.h - 70) / 200)}
                    >
                      {b.title && (
                        <span className={a.spineTitle}>{b.title}</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <figcaption>
            {reading.count} on the shelf ·{" "}
            <a href={links.goodreads.href} target="_blank" rel="noreferrer">
              the full list on Goodreads ↗
            </a>
          </figcaption>
        </figure>
      </article>
    </section>
  );
}

/* ------------------------------------------------------------------ iii. sketches & games */

type Piece = { id: string; g: string; sq: string; white: boolean };

const START: Piece[] = (() => {
  const back = ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"];
  const files = "abcdefgh";
  const list: Piece[] = [];
  for (let f = 0; f < 8; f++) {
    list.push({
      id: `w${f}`,
      g: back[f]
        .replace("♜", "♖")
        .replace("♞", "♘")
        .replace("♝", "♗")
        .replace("♛", "♕")
        .replace("♚", "♔"),
      sq: `${files[f]}1`,
      white: true,
    });
    list.push({ id: `wp${f}`, g: "♙", sq: `${files[f]}2`, white: true });
    list.push({ id: `bp${f}`, g: "♟", sq: `${files[f]}7`, white: false });
    list.push({ id: `b${f}`, g: back[f], sq: `${files[f]}8`, white: false });
  }
  return list;
})();

const sqPos = (sq: string) => ({
  x: sq.charCodeAt(0) - 97,
  y: 8 - Number(sq[1]),
});

function Play() {
  const [ply, setPly] = useState(0);
  const board = useRef<HTMLDivElement>(null);

  // the opening plays itself while the board is on screen, then sets up again
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      const t = window.setTimeout(() => setPly(opening.length), 0);
      return () => window.clearTimeout(t);
    }
    let timer = 0;
    let visible = false;
    let at = 0;
    const step = () => {
      at = at >= opening.length + 2 ? 0 : at + 1;
      setPly(at);
      if (at > 0 && at <= opening.length) knock();
      timer = window.setTimeout(step, 1150);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) {
        visible = true;
        timer = window.setTimeout(step, 600);
      } else if (!e.isIntersecting && visible) {
        visible = false;
        window.clearTimeout(timer);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const pieces = useMemo(() => {
    const pos = START.map((p) => ({ ...p }));
    opening.slice(0, Math.min(ply, opening.length)).forEach(([from, to]) => {
      const p = pos.find((q) => q.sq === from);
      if (p) p.sq = to;
    });
    return pos;
  }, [ply]);

  const last = ply > 0 && ply <= opening.length ? opening[ply - 1] : null;

  return (
    <section id="play" className={a.spread} aria-labelledby="play-title">
      <article className={a.page} data-reveal="page">
        <p className={a.folio} aria-hidden="true">
          <span>iii. Sketches & games</span>
          <span>15</span>
        </p>
        <Opener
          id="play"
          n="iii"
          title="Sketches & games"
          sub={links.chess.label}
        />

        <div className={a.playBody}>
          <div className={a.playText}>
            <p className={a.lede}>
              Poetry and sketches, and then another game of chess. On Chess.com
              I play as{" "}
              <a href={links.chess.href} target="_blank" rel="noreferrer">
                zenith1g
              </a>
              .
            </p>
            <ol className={a.moves} aria-label="The Giuoco Piano, move by move">
              {Array.from({ length: opening.length / 2 }, (_, i) => (
                <li key={i}>
                  <span className={a.moveN}>{i + 1}.</span>
                  {[0, 1].map((k) => {
                    const idx = i * 2 + k;
                    return (
                      <span
                        key={k}
                        className={a.move}
                        data-on={idx === ply - 1}
                        data-done={idx < ply}
                      >
                        {opening[idx][2]}
                      </span>
                    );
                  })}
                </li>
              ))}
            </ol>
            <p className={a.moveCap}>
              An opening, sketched: the Giuoco Piano, “the quiet game”.
            </p>
          </div>

          <div ref={board} className={a.board} aria-hidden="true">
            {Array.from({ length: 64 }, (_, i) => {
              const x = i % 8;
              const y = Math.floor(i / 8);
              const sq = `${String.fromCharCode(97 + x)}${8 - y}`;
              const hit = last && (last[0] === sq || last[1] === sq);
              return (
                <span
                  key={i}
                  className={a.sq}
                  data-dark={(x + y) % 2 === 1}
                  data-hit={!!hit}
                />
              );
            })}
            {pieces.map((p) => {
              const { x, y } = sqPos(p.sq);
              return (
                <span
                  key={p.id}
                  className={a.piece}
                  data-white={p.white}
                  style={{ transform: `translate(${x * 100}%, ${y * 100}%)` }}
                >
                  {p.g}
                  {"︎"}
                </span>
              );
            })}
            <span className={a.files}>
              {"abcdefgh".split("").map((f) => (
                <span key={f}>{f}</span>
              ))}
            </span>
            {/* a chess-book note in pencil: once the bishop lands on c4, it is looking at f7 */}
            <svg
              className={a.annot}
              viewBox="0 0 8 8"
              data-show={ply >= 5 && ply <= opening.length + 2}
            >
              <path
                pathLength={1}
                d="M2.5 4.45 C 3.1 3.2, 4.1 2.1, 5.35 1.62"
              />
              <path pathLength={1} d="M5.05 1.42 L5.42 1.6 L5.2 1.95" />
            </svg>
            <span
              className={a.annotNote}
              data-show={ply >= 5 && ply <= opening.length + 2}
            >
              aims at f7
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}

/* ------------------------------------------------------------------ iv. letters */

const LETTER_HINTS = [
  "A book I should read…",
  "A poem you liked…",
  "A game, maybe…",
];

function Letters() {
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "empty">("idle");
  const [postedOn, setPostedOn] = useState("");
  const hint = useCycle(LETTER_HINTS);
  const [round, setRound] = useState(0);

  const post = () => {
    if (!msg.trim()) {
      setState("empty");
      setRound((r) => r + 1);
      return;
    }
    const subject = `A letter for Zenith${name.trim() ? `, from ${name.trim()}` : ""}`;
    const body = `Dear Zenith,\n\n${msg.trim()}\n\nYours,\n${name.trim() || "a reader"}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setPostedOn(
      new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    );
    knock();
    setState("sent");
    setRound((r) => r + 1);
  };

  return (
    <section id="letters" className={a.spread} aria-labelledby="letters-title">
      <article className={`${a.page} ${a.lettersPage}`} data-reveal="page">
        <p className={a.folio} aria-hidden="true">
          <span>iv. Letters</span>
          <span>21</span>
        </p>
        <Opener id="letters" n="iv" title="Letters" sub="write to Zenith" />

        <form
          className={a.postcard}
          onSubmit={(e) => {
            e.preventDefault();
            post();
          }}
          aria-label="A postcard to Zenith"
        >
          <div className={a.pcWrite}>
            <p className={a.pcDear} aria-hidden="true">
              Dear Zenith,
            </p>
            <label className={a.visuallyHidden} htmlFor="pc-msg">
              Your letter
            </label>
            <textarea
              data-lenis-prevent
              id="pc-msg"
              className={a.pcText}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder={hint}
              rows={6}
            />
            <label className={a.pcSign}>
              <span>Yours,</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="your name"
                autoComplete="name"
              />
            </label>
          </div>

          <div className={a.pcAddress}>
            {state === "sent" && (
              <span key={round} className={a.posted} aria-hidden="true">
                <span>Posted</span>
                <span>{postedOn}</span>
              </span>
            )}
            <span className={a.stamp} aria-hidden="true">
              <svg viewBox="0 0 40 40">
                <path d={STAR} />
              </svg>
              <small>Side B</small>
            </span>
            <span className={a.postmark} aria-hidden="true">
              <span>Ahmedabad</span>
              <span>2026</span>
            </span>
            <p className={a.addr}>
              <span>Zenith</span>
              <span>{email}</span>
              <span>Ahmedabad, India</span>
            </p>
          </div>
        </form>

        <div className={a.pcSend}>
          <HoldButton
            key={round}
            label="Post it"
            micro="Hold to send"
            tone="art"
            onComplete={post}
          />
          <p className={a.pcState} role="status">
            {state === "sent" &&
              "It’s on its way: your mail app should open with your letter."}
            {state === "empty" && "The card is blank. Write a line first."}
            {state === "idle" &&
              "It opens your mail app with the letter written out."}
          </p>
        </div>

        <ul className={a.elsewhere}>
          <li>
            <span>Poems</span>
            <a href={links.poems.href} target="_blank" rel="noreferrer">
              {links.poems.label} ↗
            </a>
          </li>
          <li>
            <span>Books</span>
            <a href={links.goodreads.href} target="_blank" rel="noreferrer">
              {links.goodreads.label} ↗
            </a>
          </li>
          <li>
            <span>Chess</span>
            <a href={links.chess.href} target="_blank" rel="noreferrer">
              {links.chess.label} ↗
            </a>
          </li>
          <li>
            <span>Music</span>
            <a href={links.spotify.href} target="_blank" rel="noreferrer">
              {links.spotify.label} ↗
            </a>
          </li>
          <li>
            <span>Photos</span>
            <a href={links.instagram.href} target="_blank" rel="noreferrer">
              {links.instagram.label} ↗
            </a>
          </li>
        </ul>
      </article>
    </section>
  );
}
