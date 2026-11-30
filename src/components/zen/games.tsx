"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { tick } from "@/lib/sound";
import g from "./games.module.css";

type Game = {
  id: string;
  title: string;
  /** one true line about it and me */
  line: string;
  art: string;
  /** where the subject sits in the key art, for the narrow strip */
  focus: string;
  /** the colours the section takes on while it's open */
  tint: string;
  ink: string;
  cutout?: boolean;
  credit: string;
};

// Official key art: Steam's library art for the three on Steam; Riot's media kit for VALORANT ("if you see it here it's
// yours to use"); HoYoverse's character art for Genshin Impact.
const GAMES: Game[] = [
  {
    id: "genshin",
    title: "Genshin Impact",
    line: "Kazuha is the best drawing I've done.",
    art: "/zenith/games/genshin-kazuha.webp",
    focus: "70% 30%",
    tint: "#2d2140",
    ink: "#f4ead7",
    cutout: true,
    credit: "Art: HoYoverse",
  },
  {
    id: "cyberpunk",
    title: "Cyberpunk 2077",
    line: "The game, and Edgerunners after it.",
    art: "/zenith/games/cyberpunk.webp",
    focus: "72% 40%",
    tint: "#f3e600",
    ink: "#111",
    credit: "Art: CD PROJEKT RED",
  },
  {
    id: "valorant",
    title: "VALORANT",
    line: "Iso's “RENEGADE” video was on the mood board for this site.",
    art: "/zenith/games/valorant.webp",
    focus: "40% 30%",
    tint: "#1e1a4a",
    ink: "#f2f0ff",
    credit: "Art: Riot Games",
  },
  {
    id: "death-stranding",
    title: "Death Stranding",
    line: "It has a playlist of its own on my Spotify.",
    art: "/zenith/games/death-stranding.webp",
    focus: "50% 30%",
    tint: "#2a2a24",
    ink: "#f1e3bd",
    credit: "Art: KOJIMA PRODUCTIONS",
  },
  {
    id: "peak",
    title: "PEAK",
    line: "“Just finished PEAK and it's PEAK!” Me, on X.",
    art: "/zenith/games/peak.webp",
    focus: "22% 40%",
    tint: "#6b4fc8",
    ink: "#fff4ec",
    credit: "Art: Aggro Crab & Landfall",
  },
];

/** Games: the ones I play, as strips of their key art. Point at one and it opens, and the room takes its colour. */
export function Games() {
  const [on, setOn] = useState(0);
  const cur = GAMES[on];

  return (
    <section
      id="games"
      className={g.chapter}
      aria-labelledby="games-title"
      style={{ ["--tint" as string]: cur.tint, ["--tint-ink" as string]: cur.ink } as React.CSSProperties}
    >
      <header className={g.head}>
        <h2 id="games-title" className={g.h2}>
          Games
        </h2>
        <p className={g.lede}>What I play when I&rsquo;m not building. Pick one.</p>
      </header>

      <div className={g.band}>
        <ul className={g.strips}>
          {GAMES.map((x, i) => (
            <li key={x.id} className={g.strip} data-on={i === on ? "" : undefined} data-id={x.id}>
              <button
                type="button"
                className={g.stripBtn}
                aria-expanded={i === on}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse" || i === on) return;
                  setOn(i);
                  tick(0.8 + i * 0.06);
                }}
                onFocus={() => setOn(i)}
                onClick={() => setOn(i)}
              >
                <span className={g.artWrap} data-cutout={x.cutout ? "" : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.art} alt="" loading="lazy" decoding="async" style={{ objectPosition: x.focus }} />
                </span>
                <span className={g.vert} aria-hidden="true">
                  {x.title}
                </span>
                <span className={g.info}>
                  <span className={g.title}>{x.title}</span>
                  <span className={g.line}>{x.line}</span>
                  <span className={g.credit}>{x.credit}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <ChessWhenNear />
    </section>
  );
}

// ------------------------------------------------------------------ chess, loaded as it comes near

// chess.js and the replay are fetched only when the board is about to be seen: the page doesn't wait on them
const Chess = lazy(() => import("./chess-replay").then((m) => ({ default: m.Chess })));

function ChessWhenNear() {
  const slot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "150% 0px 150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={slot} className={near ? undefined : g.chessSlot}>
      {near && (
        <Suspense fallback={<div className={g.chessSlot} />}>
          <Chess />
        </Suspense>
      )}
    </div>
  );
}
