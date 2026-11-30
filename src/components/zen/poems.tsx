"use client";

import { useEffect, useRef, useState } from "react";
import { playSample, tick } from "@/lib/sound";
import { poems, links } from "@/components/zenith/zenith-data";
import p from "./poems.module.css";

/**
 * A pencil doodle in the margin for each poem, drawn the way I'd scribble one next to it. Each path draws itself when
 * its poem opens. (viewBox 0 0 120 120)
 */
const DOODLES: Record<string, string[]> = {
  // Pivot: the rose, and the thorns she admired
  pivot: [
    "M60 30 C52 30 47 37 50 44 C53 51 63 51 66 44 C69 37 63 33 58 36 C54 39 56 45 60 44",
    "M50 44 C42 40 40 31 47 25 C53 20 64 20 71 26 C77 32 76 42 66 44",
    "M60 50 C59 64 61 80 58 104",
    "M59 66 L52 62 M60 78 L67 74 M59 90 L52 87",
    "M58 82 C50 78 43 80 40 86 C47 89 54 88 58 84",
  ],
  // Genre: two songs playing at once
  genre: [
    "M40 84 C40 78 50 76 52 82 C54 88 44 92 40 88",
    "M52 82 L52 40 L84 32 L84 72",
    "M72 76 C72 70 82 68 84 74 C86 80 76 84 72 80",
    "M52 50 L84 42",
    "M26 40 C30 36 34 44 38 40 M90 92 C94 88 98 96 102 92",
  ],
  // In the past you belong: the pictures of the stars we were among
  young: [
    "M28 52 L92 52 L92 92 L28 92 Z",
    "M44 52 L50 42 L70 42 L76 52",
    "M60 60 C50 60 46 68 48 74 C50 82 62 84 68 78 C74 72 72 60 60 60",
    "M60 66 C56 66 54 70 55 73 C56 77 62 78 64 75",
    "M84 24 L86 30 L92 30 L87 34 L89 40 L84 36 L79 40 L81 34 L76 30 L82 30 Z",
    "M30 26 L31 29 L34 29 L32 31 L33 34 L30 32 L27 34 L28 31 L26 29 L29 29 Z",
  ],
  // Why is that I wouldn't think twice: the brightest flames
  etched: [
    "M60 100 C40 98 34 80 42 66 C46 58 50 56 50 46 C58 52 60 60 58 68 C64 62 68 52 64 38 C78 48 88 66 82 82 C78 94 70 100 60 100",
    "M60 96 C52 94 50 86 54 80 C56 76 58 74 58 70 C64 76 68 84 66 90",
  ],
  // Her Brown Eyes
  eyes: [
    "M20 62 C36 40 84 40 100 62 C84 82 36 82 20 62",
    "M60 48 C51 48 46 55 47 62 C48 70 56 75 63 73 C70 71 74 63 72 56 C70 51 66 48 60 48",
    "M58 56 C55 57 54 61 56 63",
    "M30 46 L26 40 M42 40 L40 33 M60 37 L60 30 M78 40 L80 33 M90 46 L95 40",
  ],
  // longing for a meaning: broken glass, the pieces of my feelings
  pieces: [
    "M30 40 L52 34 L46 58 Z",
    "M58 30 L84 44 L62 52 Z",
    "M36 66 L60 60 L54 88 L30 82 Z",
    "M66 62 L90 70 L76 92 Z",
    "M48 96 L56 92 L54 102 Z M84 30 L90 26 L88 34 Z",
  ],
  // driven to find the right words: a caressing tulip
  bubble: [
    "M60 30 C50 34 46 46 48 56 C50 64 56 68 60 68 C64 68 70 64 72 56 C74 46 70 34 60 30",
    "M48 40 C54 44 56 52 60 60 M72 40 C66 44 64 52 60 60",
    "M60 68 C60 80 58 92 60 104",
    "M60 88 C50 80 40 80 34 86 C42 92 52 92 60 88",
    "M86 40 C86 34 94 34 94 40 C94 46 86 46 86 40 M96 26 C96 23 100 23 100 26 C100 29 96 29 96 26",
  ],
};

/**
 * Poems, in a notebook. The left page is the contents; the right page holds one poem at a time, and its buttons stay
 * exactly where they are whatever the length of the poem. Turning to another poem turns the page; the lines are
 * written in one after another, with the doodle I'd put beside it.
 */
export function Poems() {
  const [i, setI] = useState(0);
  const [turn, setTurn] = useState(0); // bumps to replay the page-turn
  const [dir, setDir] = useState(1);
  const book = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = book.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (n: number) => {
    const next = (n + poems.length) % poems.length;
    if (next === i) return;
    setDir(next > i ? 1 : -1);
    setI(next);
    setTurn((t) => t + 1);
    playSample("page-turn", 0.3);
  };

  // a long poem gets a slightly smaller hand so it always fits its page (the controls never move)
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const art = page.current?.querySelector<HTMLElement>("[data-poem]");
    if (!art) return;
    const lines = art.querySelector<HTMLElement>("[data-lines]");
    const handle = art.querySelector<HTMLElement>("[data-handle]");
    if (!lines || !handle) return;
    // too long when the last line runs into the handle at the foot of the page
    const over = () => lines.getBoundingClientRect().bottom > handle.getBoundingClientRect().top - 12;
    const fit = () => {
      art.style.removeProperty("--fs");
      let fs = parseFloat(getComputedStyle(lines).fontSize) || 19;
      while (over() && fs > 13) {
        fs -= 0.5;
        art.style.setProperty("--fs", `${fs}px`);
      }
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [i, turn]);

  const poem = poems[i];
  const doodle = DOODLES[poem.id] ?? [];

  return (
    <section id="poems" className={p.chapter} aria-labelledby="poems-title">
      <header className={p.head}>
        <h2 id="poems-title" className={p.h2}>
          Poems
        </h2>
        <p className={p.lede}>
          From{" "}
          <a href={links.poetry.href} target="_blank" rel="noreferrer">
            {links.poetry.handle}
          </a>
          , where I posted a poem a day for a month. Seven of them, here.
        </p>
      </header>

      <div ref={book} className={p.book} data-seen={seen ? "" : undefined}>
        {/* the contents */}
        <nav className={`${p.page} ${p.left}`} aria-label="Poems">
          <p className={p.pageHead}>Contents</p>
          <ol className={p.toc}>
            {poems.map((po, n) => (
              <li key={po.id}>
                <button
                  type="button"
                  aria-current={n === i ? "true" : undefined}
                  onClick={() => go(n)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && tick(0.95)}
                >
                  <span className={po.titled ? p.tocTitled : p.tocLine}>{po.title}</span>
                  <span className={p.tocNo}>{n + 1}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className={p.untitled}>Untitled poems go by their first line.</p>
          {/* a doodle for the poem that's open, sketched on the facing page */}
          <svg key={`${poem.id}-${turn}`} className={p.doodle} viewBox="0 0 120 120" aria-hidden="true">
            {doodle.map((d, n) => (
              <path key={n} d={d} pathLength={1} style={{ ["--n" as string]: n } as React.CSSProperties} />
            ))}
          </svg>
        </nav>

        {/* the poem */}
        <article ref={page} className={`${p.page} ${p.right}`} aria-live="polite" aria-labelledby="poem-title">
          <div key={`${poem.id}-${turn}`} data-poem className={p.poem}>
            <h3 id="poem-title" className={poem.titled ? p.poemTitle : p.poemFirst}>
              {poem.titled ? poem.title : "Untitled"}
            </h3>
            <div data-lines className={p.lines}>
              {poem.lines.map((l, n) => (
                <p key={n} style={{ ["--n" as string]: n } as React.CSSProperties}>
                  {l}
                </p>
              ))}
            </div>
            <p data-handle className={p.handle}>
              {poem.handle}
            </p>
          </div>
          {/* the page that turns over when you change poems */}
          {turn > 0 && <span key={`leaf-${turn}`} className={p.leaf} data-dir={dir} aria-hidden="true" />}

          <div className={p.controls}>
            <button type="button" className={p.ctrl} onClick={() => go(i - 1)} aria-label="Previous poem">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M25 9 Q17 15 11.5 20.2 Q17.5 25.6 25.5 31.2" />
              </svg>
            </button>
            <span className={p.count}>
              {i + 1} of {poems.length}
            </span>
            <button type="button" className={p.ctrl} onClick={() => go(i + 1)} aria-label="Next poem">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M15 9 Q23 15 28.5 20.2 Q22.5 25.6 14.5 31.2" />
              </svg>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
