"use client";

import { useEffect, useRef, useState } from "react";
import { playSample, tick } from "@/lib/sound";
import { links, playlists } from "@/components/zenith/zenith-data";
import m from "./music.module.css";

/** What kind of playlist each one is, so the crate can be sorted the way I'd sort it. */
const GROUP: Record<string, string> = {
  "Reason I keep falling in love with Anime again and again": "Anime and games",
  "Death Stranding": "Anime and games",
  Japanese: "From around the world",
  Korean: "From around the world",
  Malaysian: "From around the world",
  Filipino: "From around the world",
  Indian: "From around the world",
  Reading: "Moods",
  "Wrench the heart dry": "Moods",
  "The process called Moving On": "Moods",
  "Curated BGM": "Moods",
  "Mood Uplifters": "Moods",
  "narcc era": "Moods",
  Wreckkk: "Moods",
  "[REDACTED]": "Moods",
  "25 🦅": "Years",
  "My 2024 Playlist in a Bottle": "Years",
  "Best of my '24": "Years",
  "Songs I'll be listening in 2024": "Years",
  "The daily playlist that was awesome": "Years",
};
const SHELVES = ["All", "From around the world", "Moods", "Anime and games", "Years"];

/**
 * Music: my Spotify playlists, as records in a crate you flip through. Pick one and it plays here (Spotify's own
 * player, loaded only when you ask for it).
 */
export function Music() {
  const [shelf, setShelf] = useState("All");
  const list = playlists.filter((p) => shelf === "All" || GROUP[p.name] === shelf);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const crate = useRef<HTMLDivElement>(null);
  const cur = list[Math.min(at, list.length - 1)];

  const flip = (dir: number) => {
    setAt((a) => {
      const n = Math.max(0, Math.min(list.length - 1, a + dir));
      if (n !== a) tick(0.75 + n * 0.01);
      return n;
    });
  };

  // a flick of the wheel over the crate flips through it (the page doesn't scroll while you're digging)
  useEffect(() => {
    const el = crate.current;
    if (!el) return;
    let lock = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      // let the page carry on scrolling past the ends of the crate
      if ((dir > 0 && at >= list.length - 1) || (dir < 0 && at <= 0)) return;
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - lock < 180) return;
      lock = now;
      flip(dir);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  });

  return (
    <section id="music" className={m.chapter} aria-labelledby="music-title">
      <header className={m.head}>
        <h2 id="music-title" className={m.h2}>
          Music
        </h2>
        <p className={m.lede}>
          {playlists.length} playlists I made on{" "}
          <a href={links.spotify.href} target="_blank" rel="noreferrer">
            Spotify
          </a>
          : songs from around the world, moods, a year at a time, and one for Death Stranding.
        </p>
      </header>

      <div className={m.shelves} role="group" aria-label="Sort the crate">
        {SHELVES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={shelf === s}
            onClick={() => {
              setShelf(s);
              setAt(0);
              playSample("page-turn", 0.2);
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <div className={m.room}>
        <div ref={crate} className={m.crate} aria-label="Playlists in the crate">
          <div className={m.records}>
            {list.map((p, i) => {
              const d = i - at;
              if (d < -2 || d > 9) return null;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={m.rec}
                  data-d={d}
                  style={{ ["--d" as string]: d, zIndex: 100 - Math.abs(d) * 2 + (d < 0 ? -50 : 0) } as React.CSSProperties}
                  tabIndex={d === 0 ? 0 : -1}
                  aria-hidden={d !== 0}
                  aria-label={d === 0 ? `Play ${p.name}` : undefined}
                  onClick={() => (d === 0 ? setPlaying(p.id) : flip(d))}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/zenith/playlists/${p.id}.jpg`} alt="" loading="lazy" decoding="async" />
                </button>
              );
            })}
          </div>
          {/* the crate, in pencil */}
          <svg className={m.box} viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 40 L 22 196 L 378 194 L 392 38" />
            <path d="M2 44 C 120 46, 280 42, 398 40" />
            <path d="M22 196 L 40 120 M 378 194 L 360 118 M 40 120 C 160 122, 240 118, 360 118" className={m.inner} />
            <path d="M140 110 C 170 104, 230 104, 260 110 C 252 128, 148 128, 140 110 Z" className={m.inner} />
          </svg>
          <div className={m.flip}>
            <button type="button" onClick={() => flip(-1)} disabled={at === 0} aria-label="Previous playlist">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M25 9 Q17 15 11.5 20.2 Q17.5 25.6 25.5 31.2" />
              </svg>
            </button>
            <span>
              {Math.min(at, list.length - 1) + 1} of {list.length}
            </span>
            <button type="button" onClick={() => flip(1)} disabled={at >= list.length - 1} aria-label="Next playlist">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M15 9 Q23 15 28.5 20.2 Q22.5 25.6 14.5 31.2" />
              </svg>
            </button>
          </div>
        </div>

        <div className={m.card} aria-live="polite">
          {cur && (
            <>
              <p className={m.kind}>{GROUP[cur.name]}</p>
              <h3 key={cur.id} className={m.name}>
                {cur.name}
              </h3>
              {playing === cur.id ? (
                <iframe
                  key={`player-${cur.id}`}
                  className={m.player}
                  title={`Spotify playlist: ${cur.name}`}
                  src={`https://open.spotify.com/embed/playlist/${cur.id}?utm_source=generator&theme=0`}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              ) : (
                <button type="button" className={m.play} onClick={() => setPlaying(cur.id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5 L18.5 12 L8 18.5 Z" />
                  </svg>
                  Play it here
                </button>
              )}
              <a className={m.open} href={`https://open.spotify.com/playlist/${cur.id}`} target="_blank" rel="noreferrer">
                Open in Spotify
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
