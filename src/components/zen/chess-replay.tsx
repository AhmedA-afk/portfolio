"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Chess as ChessJs } from "chess.js";
import { playSample } from "@/lib/sound";
import { findSecret } from "@/lib/secrets";
import { chess, links } from "@/components/zenith/zenith-data";
import g from "./games.module.css";

// ------------------------------------------------------------------ chess

type Pc = { id: string; t: string; c: "w" | "b"; sq: string };
const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

/** Every position of the game, each piece keeping its identity so moves can animate. */
function replay(movesText: string) {
  const sans = movesText
    .replace(/\d+\.\s*/g, " ")
    .trim()
    .split(/\s+/)
    .filter((m) => m && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(m));
  const game = new ChessJs();
  const start: Pc[] = [];
  const files = "abcdefgh";
  const back = ["r", "n", "b", "q", "k", "b", "n", "r"];
  for (let f = 0; f < 8; f++) {
    start.push({ id: `w${back[f]}${f}`, t: back[f], c: "w", sq: `${files[f]}1` });
    start.push({ id: `wp${f}`, t: "p", c: "w", sq: `${files[f]}2` });
    start.push({ id: `bp${f}`, t: "p", c: "b", sq: `${files[f]}7` });
    start.push({ id: `b${back[f]}${f}`, t: back[f], c: "b", sq: `${files[f]}8` });
  }
  const frames: { pcs: Pc[]; san: string; from?: string; to?: string; mate: boolean }[] = [
    { pcs: start, san: "", mate: false },
  ];
  let cur = start;
  for (const san of sans) {
    const mv = game.move(san);
    let next = cur.filter((p) => !(p.sq === mv.to && p.c !== mv.color));
    if (mv.flags.includes("e")) {
      const capSq = `${mv.to[0]}${mv.from[1]}`;
      next = next.filter((p) => p.sq !== capSq);
    }
    next = next.map((p) => {
      if (p.sq === mv.from) return { ...p, sq: mv.to, t: mv.promotion ?? p.t };
      if (mv.flags.includes("k") && p.t === "r" && p.c === mv.color && p.sq === `h${mv.from[1]}`)
        return { ...p, sq: `f${mv.from[1]}` };
      if (mv.flags.includes("q") && p.t === "r" && p.c === mv.color && p.sq === `a${mv.from[1]}`)
        return { ...p, sq: `d${mv.from[1]}` };
      return p;
    });
    cur = next;
    frames.push({ pcs: next, san: mv.san, from: mv.from, to: mv.to, mate: game.isCheckmate() });
  }
  return frames;
}

/**
 * A real game of mine, replayed the way a chess book prints one: a diagram with the dark squares hatched in pencil,
 * the moves written beside it. Rapid, ten minutes, won by checkmate, seen from my side of the board.
 */
export function Chess() {
  const plies = useMemo(() => replay(chess.game.moves), []);
  const last = plies.length - 1;
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const moves = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        setPlaying((p) => p || k === 0);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    if (k >= last) {
      const t = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setK((n) => Math.min(last, n + 1));
      playSample("chess-move", 0.3);
    }, k === 0 ? 800 : 1000);
    return () => window.clearTimeout(t);
  }, [playing, inView, k, last]);

  // a secret: staying for the checkmate
  useEffect(() => {
    if (k >= last && last > 0) findSecret("checkmate");
  }, [k, last]);

  // keep the current move in sight inside the list (the list scrolls, never the page)
  useEffect(() => {
    const list = moves.current;
    const onEl = list?.querySelector<HTMLElement>("[data-on]");
    if (!list || !onEl) return;
    const lr = list.getBoundingClientRect();
    const r = onEl.getBoundingClientRect();
    if (r.top < lr.top) list.scrollTop -= lr.top - r.top + 6;
    else if (r.bottom > lr.bottom) list.scrollTop += r.bottom - lr.bottom + 6;
  }, [k]);

  const f = plies[k];
  const flip = chess.game.side === "black";
  const xy = (sq: string) => {
    const file = sq.charCodeAt(0) - 97;
    const rank = Number(sq[1]) - 1;
    return flip ? { x: 7 - file, y: rank } : { x: file, y: 7 - rank };
  };
  const kingSq = f.mate ? f.pcs.find((p) => p.t === "k" && p.c === (k % 2 === 1 ? "b" : "w"))?.sq : undefined;
  const pairs = useMemo(() => {
    const out: { n: number; w?: number; b?: number }[] = [];
    for (let i = 1; i <= last; i += 2) out.push({ n: (i + 1) / 2, w: i, b: i + 1 <= last ? i + 1 : undefined });
    return out;
  }, [last]);

  return (
    <div className={g.chess}>
      <div className={g.chessHead}>
        <h3 className={g.h3}>Chess</h3>
        <p className={g.sub}>
          {chess.rapidGames.toLocaleString("en-IN")} rapid games on{" "}
          <a href={links.chess.href} target="_blank" rel="noreferrer">
            chess.com
          </a>{" "}
          since {chess.since}. Here is one of them, from my side of the board.
        </p>
      </div>
      <div className={g.chessRow}>
        <div ref={board} className={g.board} role="img" aria-label={`Chess board after ${k === 0 ? "no moves" : f.san}`}>
          {Array.from({ length: 64 }, (_, n) => {
            const x = n % 8;
            const y = Math.floor(n / 8);
            const dark = (x + y) % 2 === 1;
            const file = flip ? 7 - x : x;
            const rank = flip ? y : 7 - y;
            const sq = `${String.fromCharCode(97 + file)}${rank + 1}`;
            return (
              <span
                key={sq}
                className={g.sq}
                data-dark={dark ? "" : undefined}
                data-hi={sq === f.from || sq === f.to ? "" : undefined}
                data-mate={sq === kingSq ? "" : undefined}
              />
            );
          })}
          {f.pcs.map((pc) => {
            const { x, y } = xy(pc.sq);
            return (
              <span key={pc.id} className={g.piece} data-c={pc.c} style={{ "--x": x, "--y": y } as React.CSSProperties}>
                {GLYPH[pc.t]}
              </span>
            );
          })}
        </div>

        <div className={g.score}>
          <p className={g.meta}>
            {chess.game.opening}. {chess.game.format}, {chess.game.date}. I had Black.
          </p>
          <ol ref={moves} className={g.moves}>
            {pairs.map((p) => (
              <li key={p.n}>
                <span className={g.moveNo}>{p.n}.</span>
                {p.w && (
                  <button type="button" data-on={k === p.w ? "" : undefined} onClick={() => (setPlaying(false), setK(p.w!))}>
                    {plies[p.w].san}
                  </button>
                )}
                {p.b && (
                  <button type="button" data-on={k === p.b ? "" : undefined} onClick={() => (setPlaying(false), setK(p.b!))}>
                    {plies[p.b].san}
                  </button>
                )}
              </li>
            ))}
          </ol>
          <div className={g.controls}>
            <button type="button" onClick={() => (setPlaying(false), setK((n) => Math.max(0, n - 1)))} aria-label="Previous move">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M25 9 Q17 15 11.5 20.2 Q17.5 25.6 25.5 31.2" />
              </svg>
            </button>
            <button
              type="button"
              className={g.playBtn}
              onClick={() => {
                if (k >= last) setK(0);
                setPlaying((p) => !p || k >= last);
              }}
            >
              {playing ? "Pause" : k >= last ? "Play it again" : "Play"}
            </button>
            <button type="button" onClick={() => (setPlaying(false), setK((n) => Math.min(last, n + 1)))} aria-label="Next move">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M15 9 Q23 15 28.5 20.2 Q22.5 25.6 14.5 31.2" />
              </svg>
            </button>
          </div>
          <p className={g.result} aria-live="polite">
            {k >= last ? `${chess.game.result}.` : " "}
          </p>
        </div>
      </div>
    </div>
  );
}
