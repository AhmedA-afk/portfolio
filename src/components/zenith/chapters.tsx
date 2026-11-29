"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "@/lib/use-focus-trap";
import {
  books,
  poemNights,
  poems,
  shelf,
  sketches,
  links,
  type Sketch,
} from "./zenith-data";
import { playSample, tick } from "@/lib/sound";
import { Words } from "./words";
import z from "./zenith.module.css";

// ------------------------------------------------------------------ 19:00 · prologue

/** Dusk. A round window onto the other half, set in a dial of the night's hours, and an invitation to draw. */
export function Prologue({ stars }: { stars: number }) {
  return (
    <section
      id="top"
      className={z.prologue}
      data-hour="19:00"
      aria-labelledby="zenith-title"
    >
      <div className={z.dial} aria-hidden="true">
        <svg viewBox="-110 -110 220 220" className={z.dialRing}>
          <circle r="104" className={z.dialOuter} />
          <circle r="96" className={z.dialInner} />
          {Array.from({ length: 48 }, (_, i) => (
            <line
              key={i}
              x1="0"
              y1={i % 4 === 0 ? -104 : -101}
              x2="0"
              y2="-96"
              transform={`rotate(${i * 7.5})`}
            />
          ))}
          {["19", "21", "23", "01", "03", "05"].map((h, i) => (
            <text
              key={h}
              transform={`rotate(${i * 60 - 60}) translate(0 -88)`}
              textAnchor="middle"
            >
              {h}
            </text>
          ))}
          <path d="M0 -114 L3 -107 L0 -100 L-3 -107 Z" className={z.dialStar} />
        </svg>
        <div className={z.window}>
          <Image
            src="/media/sides/zenith.png"
            alt=""
            fill
            sizes="(max-width: 760px) 70vw, 34vw"
            priority
          />
        </div>
      </div>

      <div className={z.prologueText}>
        <p className={z.hour}>
          <span>19:00</span> Dusk
        </p>
        <h1 id="zenith-title" className={z.zenithTitle}>
          Zenith
        </h1>
        <p className={z.define}>
          <em>noun</em> · the point in the sky directly above you
        </p>
        <p className={z.lede}>
          The other half of Ahmed: what he draws, writes, reads and plays once
          the code is done. One night, dusk to dawn. Scroll, and let it pass.
        </p>
        <p className={z.invite} aria-live="polite">
          {stars === 0
            ? "While you're here: click a star, then another, to draw your own constellation."
            : stars === 1
              ? "One line drawn. Keep going: click empty sky to start a new one."
              : `${stars} lines in your sky. They'll stay there all night.`}
        </p>
      </div>
      <p className={z.scrollCue} aria-hidden="true">
        <span>Scroll</span>
        <i />
      </p>
    </section>
  );
}

// ------------------------------------------------------------------ 22:00 · the sketchbook

/** The rest of the board on a moonlit wall: each sketch glows as ink; pointing at it shows the paper. */
export function Sketchbook() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight")
        setOpen((i) => (i === null ? i : (i + 1) % sketches.length));
      if (e.key === "ArrowLeft")
        setOpen((i) =>
          i === null ? i : (i - 1 + sketches.length) % sketches.length,
        );
    };
    window.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open, close]);

  return (
    <section
      id="sketchbook"
      className={z.chapter}
      data-hour="22:00"
      aria-labelledby="sketchbook-title"
    >
      <header className={z.chapterHead} data-reveal>
        <p className={z.hour}>
          <span>22:00</span> The rest of the sketchbook
        </p>
        <h2 id="sketchbook-title" className={z.chapterTitle}>
          <Words text="A wall of / late nights" />
        </h2>
        <p className={z.lede}>
          Sixteen more from the same board, in moonlight. Point at one to see
          the paper; open it to look closer.
        </p>
      </header>
      <ul className={z.wall}>
        {sketches.map((s, i) => (
          <li
            key={s.id}
            style={
              {
                "--i": i,
                "--r": `${((i * 37) % 7) - 3}deg`,
              } as React.CSSProperties
            }
            data-reveal
          >
            <button
              type="button"
              className={z.card}
              onClick={() => {
                setOpen(i);
                playSample("page-turn", 0.3);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && tick(1.1)}
              aria-label={`${s.title}: open the drawing`}
            >
              <span
                className={z.cardArt}
                style={{ aspectRatio: `${s.w} / ${s.h}` }}
              >
                <Image
                  className={z.cardInk}
                  src={`/zenith/sketches/${s.id}-ink.webp`}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 46vw, 24vw"
                />
                <Image
                  className={z.cardPaper}
                  src={`/zenith/sketches/${s.id}.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 46vw, 24vw"
                />
              </span>
              <span className={z.cardTitle}>{s.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={z.more} data-reveal>
        All of them, and the ones still in progress, live on{" "}
        <a href={links.pinterest.href} target="_blank" rel="noreferrer">
          Pinterest ↗
        </a>
      </p>
      {open !== null && (
        <Lightbox
          sketch={sketches[open]}
          onClose={close}
          onStep={(d) =>
            setOpen((i) =>
              i === null ? i : (i + d + sketches.length) % sketches.length,
            )
          }
        />
      )}
    </section>
  );
}

function Lightbox({
  sketch,
  onClose,
  onStep,
}: {
  sketch: Sketch;
  onClose: () => void;
  onStep: (d: number) => void;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box);
  useEffect(() => {
    // focus moves into the dialog, and back to the drawing that opened it on the way out
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    return () => opener?.focus?.({ preventScroll: true });
  }, []);
  // rendered outside <main>, whose z-index caps everything inside it below the header and Zenbot
  const host = document.querySelector("main")?.parentElement ?? document.body;
  return createPortal(
    <div
      ref={box}
      className={z.lightbox}
      role="dialog"
      aria-modal="true"
      aria-label={sketch.title}
      onClick={onClose}
      data-lenis-prevent
    >
      <figure className={z.lightFig} onClick={(e) => e.stopPropagation()}>
        <div
          className={z.lightArt}
          style={
            {
              aspectRatio: `${sketch.w} / ${sketch.h}`,
              "--ar": sketch.w / sketch.h,
            } as React.CSSProperties
          }
        >
          <Image
            src={`/zenith/sketches/${sketch.id}.jpg`}
            alt={`Ahmed's pencil drawing: ${sketch.title}. ${sketch.note}`}
            fill
            sizes="90vw"
          />
        </div>
        <figcaption>
          <strong>{sketch.title}</strong> {sketch.note}
        </figcaption>
      </figure>
      <div className={z.lightNav} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous drawing"
        >
          ←
        </button>
        <button type="button" ref={closeBtn} onClick={onClose}>
          Close
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next drawing"
        >
          →
        </button>
      </div>
    </div>,
    host,
  );
}

// ------------------------------------------------------------------ 23:00 · thirty-one nights

/** which of the thirty-one lanterns hold a poem shown here (spread along the string, not dated) */
const LIT = [2, 6, 10, 15, 19, 24, 28];

/** A month of poems as a string of lanterns. Seven are lit; each opens a poem, line by line. */
export function Poems() {
  const [i, setI] = useState(0);
  const poem = poems[i];
  const go = (n: number) => {
    setI((n + poems.length) % poems.length);
    playSample("chime", 0.2);
  };
  return (
    <section
      id="poems"
      className={z.chapter}
      data-hour="23:00"
      aria-labelledby="poems-title"
    >
      <div className={z.headRow}>
        <header className={z.chapterHead} data-reveal>
          <p className={z.hour}>
            <span>23:00</span> Poems
          </p>
          <h2 id="poems-title" className={z.chapterTitle}>
            <Words text="Thirty-one / nights" />
          </h2>
          <p className={z.lede}>
            For a month he wrote a poem a day and posted each one as{" "}
            <a href={links.poetry.href} target="_blank" rel="noreferrer">
              {links.poetry.handle}
            </a>
            . Seven of them are lit below.
          </p>
        </header>
        <figure className={z.scene} data-reveal>
          <Image
            src="/zenith/scenes/poetry.webp"
            alt="Illustration of Ahmed writing at a desk at night under a lamp, his drone beside him; on the window: Some thoughts never find words."
            fill
            sizes="(max-width: 860px) 80vw, 380px"
          />
          <figcaption>Some thoughts never find words.</figcaption>
        </figure>
      </div>

      <div className={z.lanterns} data-reveal>
        <svg
          className={z.string}
          viewBox="0 0 1000 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 10 Q500 90 1000 10" />
        </svg>
        <ol>
          {Array.from({ length: poemNights }, (_, n) => {
            const k = LIT.indexOf(n);
            const y = Math.pow((n / (poemNights - 1)) * 2 - 1, 2);
            return (
              <li key={n} style={{ "--n": n, "--y": y } as React.CSSProperties}>
                {k >= 0 ? (
                  <button
                    type="button"
                    className={z.lantern}
                    data-on={k === i ? "" : undefined}
                    aria-pressed={k === i}
                    aria-label={`Poem: ${poems[k].title}`}
                    onClick={() => go(k)}
                  />
                ) : (
                  <span className={z.lanternOff} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <article className={z.reader} aria-live="polite" key={poem.id}>
        <p className={z.poemMeta}>
          {poem.handle} · {i + 1} of {poems.length}
        </p>
        <h3
          className={poem.titled ? z.poemTitle : `${z.poemTitle} ${z.untitled}`}
        >
          {poem.title}
        </h3>
        <div className={z.poemLines}>
          {poem.lines.map((l, n) => (
            <p key={n} style={{ "--l": n } as React.CSSProperties}>
              {l.split(" ").map((w, k) => (
                <span key={k} className={z.word}>
                  {w}{" "}
                </span>
              ))}
            </p>
          ))}
        </div>
        <div className={z.poemNav}>
          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label="Previous poem"
          >
            ← Before
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            aria-label="Next poem"
          >
            After →
          </button>
        </div>
      </article>
    </section>
  );
}

// ------------------------------------------------------------------ 01:00 · books

/** A shelf: the books that are named on his Goodreads, each designed as its own spine, and the rest in outline. */
export function Books() {
  const [pick, setPick] = useState(5); // Kafka on the Shore: open on the nightstand
  const b = books[pick];
  const ghosts = shelf.total - books.length;
  return (
    <section
      id="books"
      className={z.chapter}
      data-hour="01:00"
      aria-labelledby="books-title"
    >
      <header className={z.chapterHead} data-reveal>
        <p className={z.hour}>
          <span>01:00</span> Books
        </p>
        <h2 id="books-title" className={z.chapterTitle}>
          <Words text="One more / chapter" />
        </h2>
        <p className={z.lede}>
          {shelf.total} books on his Goodreads shelf. Two are open on the
          nightstand right now: Kafka on the Shore and Beyond Good and Evil.
        </p>
      </header>

      <div className={z.shelfWrap} data-reveal>
        <div
          className={z.shelf}
          role="group"
          aria-label="Books named on his Goodreads"
        >
          {books.map((bk, n) => (
            <button
              key={bk.title}
              type="button"
              className={z.spine}
              data-face={bk.face}
              data-pick={n === pick ? "" : undefined}
              style={
                {
                  "--h": `${bk.h}%`,
                  "--w": `${bk.w}px`,
                  "--bg": bk.bg,
                  "--ink": bk.ink,
                } as React.CSSProperties
              }
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setPick(n);
                tick(0.7 + n * 0.05);
              }}
              onFocus={() => setPick(n)}
              onClick={() => setPick(n)}
              aria-label={`${bk.title} by ${bk.author}${bk.reading ? ", reading now" : ""}`}
            >
              <span className={z.spineTitle}>{bk.title}</span>
              {bk.sub && <span className={z.spineSub}>{bk.sub}</span>}
              {bk.mark && <span className={z.spineMark}>{bk.mark}</span>}
              <span className={z.spineAuthor}>{bk.author}</span>
              {bk.reading && <i className={z.ribbon} aria-hidden="true" />}
            </button>
          ))}
          {Array.from({ length: ghosts }, (_, n) => (
            <span
              key={n}
              className={z.ghostSpine}
              aria-hidden="true"
              style={
                {
                  "--h": `${62 + ((n * 37) % 33)}%`,
                  "--w": `${14 + ((n * 13) % 16)}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className={z.plank} aria-hidden="true" />
      </div>

      <div className={z.bookCard} aria-live="polite" data-reveal>
        <p className={z.bookStatus}>
          {b.reading ? "On the nightstand" : "On the shelf"}
        </p>
        <p className={z.bookName}>{b.title}</p>
        <p className={z.bookBy}>{b.author}</p>
      </div>

      <dl className={z.shelfStats} data-reveal>
        <div>
          <dt>Read</dt>
          <dd>{shelf.read}</dd>
        </div>
        <div>
          <dt>Reading</dt>
          <dd>{shelf.reading}</dd>
        </div>
        <div>
          <dt>Owned</dt>
          <dd>{shelf.owned}</dd>
        </div>
        <div>
          <dt>Want to read</dt>
          <dd>{shelf.toRead}</dd>
        </div>
      </dl>
      <p className={z.genres} data-reveal>
        {shelf.genres.join(" · ")}
      </p>
      <p className={z.more} data-reveal>
        The whole shelf, with ratings, is on{" "}
        <a href={links.goodreads.href} target="_blank" rel="noreferrer">
          Goodreads ↗
        </a>
      </p>
    </section>
  );
}
