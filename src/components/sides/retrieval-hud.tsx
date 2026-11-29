"use client";

import { useEffect, useRef, useState } from "react";
import s from "./side-select.module.css";

export type HudQuery = { q: string; hits: [text: string, score: number][] };

type Phase = "typing" | "search" | "results" | "out";

/**
 * The technical side's overview: a retrieval readout about Ahmed. A query types itself, three ranked
 * answers arrive with their similarity and a signal bar, then the next query. It is what he builds,
 * pointed at himself. Runs only while the half is at rest (level 2) and on screen; static otherwise.
 */
export function RetrievalHud({
  queries,
  running,
}: {
  queries: HudQuery[];
  running: boolean;
}) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(queries[0].q);
  const [phase, setPhase] = useState<Phase>("results");
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  useEffect(() => {
    if (!running || reduce.current) return;
    let alive = true;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

    (async () => {
      let k = i;
      // a restart can land mid-query: settle on the current one, complete with its results, before the pause
      await wait(0);
      if (!alive) return;
      setTyped(queries[k].q);
      setPhase("results");
      // let the current set breathe before moving on
      await wait(3400);
      while (alive) {
        setPhase("out");
        await wait(320);
        k = (k + 1) % queries.length;
        const q = queries[k].q;
        setI(k);
        setTyped("");
        setPhase("typing");
        for (let n = 1; n <= q.length && alive; n++) {
          setTyped(q.slice(0, n));
          await wait(34 + Math.random() * 40);
        }
        if (!alive) break;
        setPhase("search");
        await wait(420);
        setPhase("results");
        await wait(3600);
      }
    })();

    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
    // restart the loop whenever it is (re)started; i is read once as the starting point
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, queries]);

  const cur = queries[i];

  return (
    <div className={s.rx} data-phase={phase}>
      <i className={`${s.rxCorner} ${s.rxTL}`} aria-hidden="true" />
      <i className={`${s.rxCorner} ${s.rxTR}`} aria-hidden="true" />
      <i className={`${s.rxCorner} ${s.rxBL}`} aria-hidden="true" />
      <i className={`${s.rxCorner} ${s.rxBR}`} aria-hidden="true" />

      <div className={s.rxQuery}>
        <span className={s.rxTag}>query</span>
        <span className={s.rxQ}>
          <span aria-hidden="true">›</span> {typed}
          <i className={s.rxCaret} aria-hidden="true" />
        </span>
      </div>

      <ol className={s.rxHits} aria-label={`Results for ${cur.q}`}>
        {cur.hits.map(([text, score], n) => (
          <li
            key={`${i}-${text}`}
            style={{ "--n": n, "--score": score } as React.CSSProperties}
          >
            <span className={s.rxRank}>{String(n + 1).padStart(2, "0")}</span>
            <span className={s.rxText}>{text}</span>
            <span className={s.rxScore}>{score.toFixed(2)}</span>
            <span className={s.rxBar} aria-hidden="true" />
          </li>
        ))}
      </ol>

      <div className={s.rxFoot}>
        <span>
          {phase === "search" || phase === "typing"
            ? "searching…"
            : `${cur.hits.length} results · cited`}
        </span>
        <span className={s.rxLive}>
          <i className={s.dot} aria-hidden="true" /> live
        </span>
      </div>
    </div>
  );
}
