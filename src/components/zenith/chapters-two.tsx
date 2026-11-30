"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess as ChessJs } from "chess.js";
import { HoldButton } from "@/components/sides/hold-button";
import { chess, email, frames, links, playlists } from "./zenith-data";
import { playSample, tick } from "@/lib/sound";
import { Words } from "./words";
import z from "./zenith.module.css";

// ------------------------------------------------------------------ 02:00 · a radio for the night

const LANGS = ["Japanese", "Korean", "Malaysian", "Filipino", "Indian"];

/** His twenty public playlists as stations on a dial. Tune with the needle, the arrows or a click; play inside. */
export function Radio() {
  const [st, setSt] = useState(0);
  const [on, setOn] = useState(false);
  const band = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  // on touch: a tap tunes, a sideways drag tunes as it goes, an up-and-down swipe is just the page scrolling
  const touch = useRef<{ x: number; y: number } | null>(null);
  const p = playlists[st];
  const N = playlists.length;

  const tune = (n: number) => {
    const k = Math.max(0, Math.min(N - 1, n));
    setSt((cur) => {
      if (cur !== k) tick(0.6 + k * 0.03);
      return k;
    });
  };
  const fromX = (clientX: number) => {
    const r = band.current?.getBoundingClientRect();
    if (!r) return;
    tune(Math.round(((clientX - r.left) / r.width) * (N - 1)));
  };

  return (
    <section
      id="music"
      className={z.chapter}
      data-hour="02:00"
      aria-labelledby="music-title"
    >
      <header className={z.chapterHead} data-reveal>
        <p className={z.hour}>
          <span>02:00</span> Music
        </p>
        <h2 id="music-title" className={z.chapterTitle}>
          <Words text="Night / radio" />
        </h2>
        <p className={z.lede}>
          Twenty playlists on his Spotify, in five languages and a few moods.
          Tune the dial; when one sounds right, press play.
        </p>
      </header>

      <div className={z.radio} data-reveal>
        <div className={z.record} data-on={on ? "" : undefined}>
          <div className={z.vinyl} aria-hidden="true">
            <div className={z.label}>
              <Image
                src={`/zenith/playlists/${p.id}.jpg`}
                alt=""
                fill
                sizes="180px"
              />
            </div>
          </div>
        </div>
        <div className={z.station}>
          <p className={z.freq} aria-hidden="true">
            {(88 + st * 0.9).toFixed(1)}{" "}
            <span>
              FM · station {String(st + 1).padStart(2, "0")} of {N}
            </span>
          </p>
          <p className={z.stationName}>
            {p.name}
            {on && (
              <span className={z.eq} aria-hidden="true">
                {[0, 1, 2, 3, 4].map((n) => (
                  <i key={n} style={{ "--n": n } as React.CSSProperties} />
                ))}
              </span>
            )}
          </p>
          <div className={z.radioActions}>
            <button
              type="button"
              className={z.play}
              onClick={() => {
                setOn(true);
                playSample("whoosh", 0.25);
              }}
            >
              {on ? "Playing below" : "Tune in ▶"}
            </button>
            <a
              href={`https://open.spotify.com/playlist/${p.id}`}
              target="_blank"
              rel="noreferrer"
              className={z.ext}
            >
              Open in Spotify ↗
            </a>
          </div>
          <div className={z.langs}>
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => tune(playlists.findIndex((x) => x.name === l))}
                aria-pressed={p.name === l}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={band}
          className={z.band}
          role="slider"
          tabIndex={0}
          aria-label="Station"
          aria-valuemin={1}
          aria-valuemax={N}
          aria-valuenow={st + 1}
          aria-valuetext={p.name}
          style={{ "--st": st / (N - 1) } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") {
              touch.current = { x: e.clientX, y: e.clientY };
              return;
            }
            drag.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            fromX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              fromX(e.clientX);
              return;
            }
            const t = touch.current;
            if (!t) return;
            const dx = Math.abs(e.clientX - t.x);
            if (dx > 8 && dx > Math.abs(e.clientY - t.y)) {
              drag.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              fromX(e.clientX);
            }
          }}
          onPointerUp={(e) => {
            const t = touch.current;
            if (
              t &&
              !drag.current &&
              Math.abs(e.clientX - t.x) < 8 &&
              Math.abs(e.clientY - t.y) < 8
            )
              fromX(e.clientX);
            touch.current = null;
            drag.current = false;
          }}
          onPointerCancel={() => {
            touch.current = null;
            drag.current = false;
          }}
          onKeyDown={(e) => {
            const step = {
              ArrowRight: 1,
              ArrowUp: 1,
              ArrowLeft: -1,
              ArrowDown: -1,
            }[e.key];
            if (!step) return;
            e.preventDefault();
            tune(st + step);
          }}
        >
          <div className={z.ticks} aria-hidden="true">
            {playlists.map((x, n) => (
              <i key={x.id} data-on={n === st ? "" : undefined} />
            ))}
          </div>
          <span className={z.needle} aria-hidden="true" />
        </div>

        {on && (
          <div className={z.player}>
            <iframe
              key={p.id}
              title={`Spotify player: ${p.name}`}
              src={`https://open.spotify.com/embed/playlist/${p.id}?theme=0`}
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />
          </div>
        )}
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ 03:00 · frames

/** Anime, games and film that stay with him: a film strip, each frame with the thing that ties it to him. */
export function Frames() {
  const reel = [...frames, ...frames];
  return (
    <section
      id="frames"
      className={z.chapter}
      data-hour="03:00"
      aria-labelledby="frames-title"
    >
      <div className={z.headRow}>
        <header className={z.chapterHead} data-reveal>
          <p className={z.hour}>
            <span>03:00</span> Frames
          </p>
          <h2 id="frames-title" className={z.chapterTitle}>
            <Words text="The frames / that stay" />
          </h2>
          <p className={z.lede}>
            Anime, manga, games and film: storytelling he keeps coming back to,
            each one traced to something he drew, played or said.
          </p>
        </header>
        <figure className={z.scene} data-reveal>
          <Image
            src="/zenith/scenes/gaming.webp"
            alt="Illustration of Ahmed laughing with a game controller in front of a screen, his drone floating above."
            fill
            sizes="(max-width: 860px) 80vw, 380px"
          />
          <figcaption>Player one, at three in the morning.</figcaption>
        </figure>
      </div>
      <div className={z.film} data-reveal>
        <ul className={z.reel}>
          {reel.map((f, n) => (
            <li
              key={`${f.title}-${n}`}
              className={z.frame}
              aria-hidden={n >= frames.length ? "true" : undefined}
            >
              <div className={z.frameShot}>
                {f.sketch ? (
                  <Image
                    src={`/zenith/sketches/${f.sketch}-ink.webp`}
                    alt=""
                    fill
                    sizes="280px"
                  />
                ) : (
                  <span
                    className={z.frameJp}
                    data-script={f.jp ? "jp" : "latin"}
                  >
                    {f.jp ?? f.title}
                  </span>
                )}
                {/* the spaces don't render (grid items, block boundaries); they keep words apart for crawlers */}{" "}
                <span className={z.frameKind}>{f.kind}</span>
              </div>{" "}
              <p className={z.frameTitle}>{f.title}</p>{" "}
              <p className={z.frameTrace}>{f.trace}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ 05:00 · one more game

type Pc = { id: string; t: string; c: "w" | "b"; sq: string };
const GLYPH: Record<string, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

/** Every position of the game, with each piece keeping its identity so moves can animate. */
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
    start.push({
      id: `w${back[f]}${f}`,
      t: back[f],
      c: "w",
      sq: `${files[f]}1`,
    });
    start.push({ id: `wp${f}`, t: "p", c: "w", sq: `${files[f]}2` });
    start.push({ id: `bp${f}`, t: "p", c: "b", sq: `${files[f]}7` });
    start.push({
      id: `b${back[f]}${f}`,
      t: back[f],
      c: "b",
      sq: `${files[f]}8`,
    });
  }
  const frames: {
    pcs: Pc[];
    san: string;
    from?: string;
    to?: string;
    check: boolean;
    mate: boolean;
  }[] = [{ pcs: start, san: "", check: false, mate: false }];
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
      if (
        mv.flags.includes("k") &&
        p.t === "r" &&
        p.c === mv.color &&
        p.sq === `h${mv.from[1]}`
      )
        return { ...p, sq: `f${mv.from[1]}` };
      if (
        mv.flags.includes("q") &&
        p.t === "r" &&
        p.c === mv.color &&
        p.sq === `a${mv.from[1]}`
      )
        return { ...p, sq: `d${mv.from[1]}` };
      return p;
    });
    cur = next;
    frames.push({
      pcs: next,
      san: mv.san,
      from: mv.from,
      to: mv.to,
      check: game.inCheck(),
      mate: game.isCheckmate(),
    });
  }
  return frames;
}

/** A real game of his, replayed: rapid, ten minutes, won by checkmate. Seen from his side of the board. */
export function Chess() {
  const plies = useMemo(() => replay(chess.game.moves), []);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const moves = useRef<HTMLOListElement>(null);
  const last = plies.length - 1;

  // start the first time the board comes into view; afterwards it only moves while it can be seen
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    // with less motion it doesn't start by itself, but Play still works (it needs to know the board is in view)
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && !started && !reduce) {
          started = true;
          setPlaying(true);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the current move stays in sight inside its little list (the list scrolls, never the page)
  useEffect(() => {
    const list = moves.current;
    const on = list?.querySelector<HTMLElement>("li[data-on]");
    if (!list || !on) return;
    const lr = list.getBoundingClientRect();
    const r = on.getBoundingClientRect();
    if (r.top < lr.top) list.scrollTop -= lr.top - r.top + 6;
    else if (r.bottom > lr.bottom) list.scrollTop += r.bottom - lr.bottom + 6;
  }, [k]);

  useEffect(() => {
    // paused while the board is off screen, so the moves (and their sound) don't follow the visitor away
    if (!playing || !inView) return;
    if (k >= last) {
      const t = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(
      () => {
        setK((n) => Math.min(last, n + 1));
        playSample("chess-move", 0.35);
      },
      k === 0 ? 900 : 1050,
    );
    return () => window.clearTimeout(t);
  }, [playing, inView, k, last]);

  const f = plies[k];
  const flip = chess.game.side === "black";
  const xy = (sq: string) => {
    const file = sq.charCodeAt(0) - 97;
    const rank = Number(sq[1]) - 1;
    return flip ? { x: 7 - file, y: rank } : { x: file, y: 7 - rank };
  };
  const kingSq = f.mate
    ? f.pcs.find((p) => p.t === "k" && p.c === (k % 2 === 1 ? "b" : "w"))?.sq
    : undefined;

  return (
    <section
      id="chess"
      className={z.chapter}
      data-hour="05:00"
      aria-labelledby="chess-title"
    >
      <header className={z.chapterHead} data-reveal>
        <p className={z.hour}>
          <span>05:00</span> Chess
        </p>
        <h2 id="chess-title" className={z.chapterTitle}>
          <Words text="One more / game" />
        </h2>
        <p className={z.lede}>
          {chess.rapidGames.toLocaleString("en-IN")} rapid games on chess.com
          since {chess.since}. Here is one of them, move by move, from his side
          of the board.
        </p>
      </header>

      <div className={z.chessWrap} data-reveal>
        <div
          ref={board}
          className={z.board}
          role="img"
          aria-label={`Chess board after move ${Math.ceil(k / 2)} ${f.san}`}
        >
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
                className={z.sq}
                data-dark={dark ? "" : undefined}
                data-hi={sq === f.from || sq === f.to ? "" : undefined}
                data-mate={sq === kingSq ? "" : undefined}
              />
            );
          })}
          {f.pcs.map((pc) => {
            const { x, y } = xy(pc.sq);
            return (
              <span
                key={pc.id}
                className={z.piece}
                data-c={pc.c}
                style={{ "--x": x, "--y": y } as React.CSSProperties}
              >
                {GLYPH[pc.t]}
              </span>
            );
          })}
        </div>

        <div className={z.chessSide}>
          <p className={z.gameMeta}>
            {chess.game.format} · {chess.game.date} · {chess.game.opening} · as
            Black
          </p>
          <p className={z.gameState} aria-live="polite">
            {k === 0
              ? "The opening position."
              : f.mate
                ? `${Math.ceil(k / 2)}… ${f.san}. Checkmate.`
                : `${Math.ceil(k / 2)}${k % 2 ? "." : "…"} ${f.san}`}
          </p>
          <div className={z.chessControls}>
            <button
              type="button"
              onClick={() => (
                setPlaying(false),
                setK((n) => Math.max(0, n - 1))
              )}
              aria-label="Previous move"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => {
                if (k >= last) setK(0);
                setPlaying((p) => !p || k >= last);
              }}
            >
              {playing ? "Pause" : k >= last ? "Replay" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => (
                setPlaying(false),
                setK((n) => Math.min(last, n + 1))
              )}
              aria-label="Next move"
            >
              →
            </button>
          </div>
          <ol ref={moves} className={z.moves} data-lenis-prevent>
            {plies.slice(1).map((pl, n) =>
              n % 2 === 0 ? (
                <li
                  key={n}
                  data-on={k === n + 1 || k === n + 2 ? "" : undefined}
                >
                  <span>{n / 2 + 1}.</span> {pl.san} {plies[n + 2]?.san ?? ""}
                </li>
              ) : null,
            )}
          </ol>
          <dl className={z.chessStats}>
            <div>
              <dt>Rapid wins</dt>
              <dd>{chess.rapidWins}</dd>
            </div>
            <div>
              <dt>Best rapid</dt>
              <dd>{chess.rapidBest}</dd>
            </div>
            <div>
              <dt>Puzzles peak</dt>
              <dd>{chess.tacticsPeak.toLocaleString("en-IN")}</dd>
            </div>
          </dl>
          <blockquote className={z.quote}>
            <p>
              &ldquo;Adapting on the fly, make strategies and counter
              strategies, basically HLD and LLD both apply in chess.&rdquo;
            </p>
            <footer>On why chess is his benchmark for AI models, on X</footer>
          </blockquote>
          <p className={z.more}>
            Play him:{" "}
            <a href={links.chess.href} target="_blank" rel="noreferrer">
              {links.chess.handle} on chess.com ↗
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ 06:00 · letters

/** First light. Write something, hold to let it go as a lantern, and it opens as an email to him. */
export function Letters() {
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  // Zenbot's word about the lantern waits a moment; leaving the page first cancels it
  const lanternSay = useRef(0);
  useEffect(() => () => window.clearTimeout(lanternSay.current), []);
  const subject = "A lantern from the night side";
  const body = () =>
    `${msg.trim()}\n\n— ${name.trim() || "someone who passed by at dawn"}`;
  const release = () => {
    setSent(true);
    playSample("chime", 0.4);
    // the lantern joins the sky as a warm star (it stays there for next time), and Zenbot says where to look
    window.dispatchEvent(new CustomEvent("zenith:lantern"));
    lanternSay.current = window.setTimeout(
      () =>
        window.dispatchEvent(
          new CustomEvent("zenbot:say", {
            detail: {
              text: "Your lantern's up in the sky now. Scroll back into the night and look for the gold one.",
              gesture: "love",
              force: true,
            },
          }),
        ),
      2600,
    );
    const text = body();
    window.setTimeout(() => {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }, 1400);
  };
  // no mail app on this machine: the note goes to the clipboard instead, so it isn't lost
  const copyNote = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${email}\nSubject: ${subject}\n\n${body()}`,
      );
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const socials = [
    links.pinterest,
    links.instagram,
    links.poetry,
    links.spotify,
    links.goodreads,
    links.chess,
  ];
  return (
    <section
      id="letters"
      className={z.chapter}
      data-hour="06:00"
      aria-labelledby="letters-title"
    >
      <div className={z.headRow}>
        <header className={z.chapterHead} data-reveal>
          <p className={z.hour}>
            <span>06:00</span> Letters
          </p>
          <h2 id="letters-title" className={z.chapterTitle}>
            <Words text="Before the / sun is up" />
          </h2>
          <p className={z.lede}>
            Say something: about a drawing, a poem, a book he should read next.
            Hold to let it go; it reaches him as an email.
          </p>
        </header>
        <figure className={z.scene} data-reveal>
          <Image
            src="/zenith/scenes/explore.webp"
            alt="Illustration of Ahmed with a camera, photographing a floating city at dawn, his drone beside him."
            fill
            sizes="(max-width: 860px) 80vw, 380px"
          />
          <figcaption>Out early, camera first.</figcaption>
        </figure>
      </div>
      <div className={z.letters} data-reveal>
        <form
          className={z.lanternForm}
          data-sent={sent ? "" : undefined}
          onSubmit={(e) => e.preventDefault()}
        >
          <label className={z.field}>
            <span>Your note</span>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={4}
              placeholder="That Kazuha sketch is…"
              data-lenis-prevent
            />
          </label>
          <label className={z.field}>
            <span>Signed</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="your name"
              autoComplete="name"
            />
          </label>
          <div className={z.releaseRow}>
            <HoldButton
              label="Let it go"
              micro="Hold to release the lantern"
              tone="art"
              disabled={!msg.trim() || sent}
              onComplete={release}
            />
            <span className={z.flight} aria-hidden="true" />
          </div>
          <p className={z.sentNote} aria-live="polite">
            {sent && (
              <>
                {copied === null ? (
                  <>
                    It&apos;s on its way. Your mail app is opening with the
                    note.
                  </>
                ) : copied ? (
                  <>Copied. Paste it into a mail to {email}.</>
                ) : (
                  <>Couldn&apos;t copy. Write to {email}.</>
                )}{" "}
                {/* stays put after copying, so keyboard focus does too */}
                <button type="button" onClick={copyNote}>
                  {copied ? "Copy again" : "No mail app? Copy it"}
                </button>
              </>
            )}
          </p>
        </form>
        <ul className={z.socials}>
          {socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noreferrer">
                <span className={z.socialName}>{s.label}</span>
                <span className={z.socialHandle}>{s.handle}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${email}`}>
              <span className={z.socialName}>Email</span>
              <span className={z.socialHandle}>{email}</span>
              <span aria-hidden="true">→</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
