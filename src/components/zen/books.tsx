"use client";

import { useEffect, useRef, useState } from "react";
import { whenNear } from "@/lib/when-near";
import { playSample, tick } from "@/lib/sound";
import { links, shelf } from "@/components/zenith/zenith-data";
import b from "./books.module.css";

type Book = {
  id: string;
  title: string;
  author: string;
  /** a photo of the cover in /zenith/books, or none (then the cover is set in type) */
  cover?: string;
  reading?: boolean;
  /** the spine: height as a share of the shelf, thickness in px, colours and the kind of type it's set in */
  h: number;
  t: number;
  bg: string;
  ink: string;
  face: "serif" | "sans" | "slab" | "mono";
};

// What's on my Goodreads shelf that I'd pull out first. Full titles, always.
const BOOKS: Book[] = [
  { id: "prophet", title: "The Prophet", author: "Kahlil Gibran", cover: "prophet", h: 80, t: 40, bg: "#1f4e5a", ink: "#e9c77b", face: "serif" },
  { id: "time-machine", title: "The Time Machine", author: "H. G. Wells", cover: "time-machine", h: 88, t: 46, bg: "#b5642f", ink: "#f6e7cf", face: "slab" },
  { id: "plath", title: "Sylvia Plath: Poems", author: "Sylvia Plath", h: 76, t: 35, bg: "#efe6d4", ink: "#b3261e", face: "serif" },
  { id: "tokyo-ghoul", title: "Tokyo Ghoul, vol. 1", author: "Sui Ishida", cover: "tokyo-ghoul", h: 72, t: 40, bg: "#151217", ink: "#e0353d", face: "sans" },
  { id: "sam", title: "You've Reached Sam", author: "Dustin Thao", cover: "sam", h: 86, t: 54, bg: "#8fb7d9", ink: "#1d2d44", face: "sans" },
  { id: "kafka", title: "Kafka on the Shore", author: "Haruki Murakami", cover: "kafka", reading: true, h: 96, t: 62, bg: "#1d1f2b", ink: "#f2eefc", face: "serif" },
  { id: "nietzsche", title: "Beyond Good and Evil", author: "Friedrich Nietzsche", cover: "nietzsche", reading: true, h: 90, t: 46, bg: "#2a2a2a", ink: "#d8d3c8", face: "mono" },
];

/**
 * Books, on a shelf drawn in pencil: the spines are the only colour on it. Click one and it comes off the shelf and
 * turns to show its cover.
 */
export function Books() {
  const [open, setOpen] = useState("kafka");
  const current = BOOKS.find((x) => x.id === open) ?? BOOKS[0];
  // the covers are CSS backgrounds, which a browser can't lazy-load: they're attached as the shelf comes near
  const room = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = room.current;
    if (el) return whenNear(el, () => setNear(true));
  }, []);

  return (
    <section ref={room} id="books" className={b.chapter} aria-labelledby="books-title">
      <header className={b.head}>
        <h2 id="books-title" className={b.h2}>
          Books
        </h2>
        <p className={b.lede}>
          What I&rsquo;m reading, and what I keep near. {shelf.total} on my{" "}
          <a href={links.goodreads.href} target="_blank" rel="noreferrer">
            Goodreads
          </a>{" "}
          shelf, {shelf.read} of them read.
        </p>
      </header>

      <div className={b.room}>
        <div className={b.shelfWrap}>
          <ol className={b.shelf} aria-label="Books on the shelf">
            {BOOKS.map((x) => (
              <li
                key={x.id}
                className={b.slot}
                style={
                  {
                    "--hn": x.h / 100,
                    "--t": `${x.t}px`,
                    "--bg": x.bg,
                    "--ink": x.ink,
                  } as React.CSSProperties
                }
                data-open={open === x.id ? "" : undefined}
              >
                <button
                  type="button"
                  className={b.book}
                  aria-pressed={open === x.id}
                  aria-label={`${x.title} by ${x.author}`}
                  onClick={() => {
                    if (open === x.id) return;
                    setOpen(x.id);
                    playSample("page-turn", 0.22);
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && tick(0.85)}
                >
                  <span className={b.box}>
                    <span className={`${b.spine} ${b[x.face]}`}>
                      <span className={b.spineTitle}>{x.title}</span>
                      <span className={b.spineAuthor}>{x.author.split(" ").slice(-1)[0]}</span>
                    </span>
                    <span
                      className={b.front}
                      style={x.cover && near ? { backgroundImage: `url(/zenith/books/${x.cover}.jpg)` } : undefined}
                    >
                      {!x.cover && (
                        <span className={b.typeCover}>
                          <span>{x.author}</span>
                          <b>Poems</b>
                        </span>
                      )}
                    </span>
                    <span className={b.edge} />
                    <span className={b.top} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {/* the shelf itself, in pencil */}
          <svg className={b.plank} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-6 6 C 300 4.6, 700 7.4, 1006 5.4" />
            <path d="M2 18 C 320 17, 680 19.4, 998 17.6" />
            <path d="M8 6.4 L 4 18.4 M 992 5.6 L 996 17.8" />
            <path d="M40 22 C 300 26, 700 24, 960 27" className={b.shade} />
          </svg>
        </div>

        <div className={b.card} aria-live="polite">
          <p className={b.status} data-reading={current.reading ? "" : undefined}>
            {current.reading ? "Reading now" : "On my shelf"}
          </p>
          <h3 key={current.id} className={b.bookTitle}>
            {current.title}
          </h3>
          <p className={b.author}>{current.author}</p>
        </div>
      </div>
    </section>
  );
}
