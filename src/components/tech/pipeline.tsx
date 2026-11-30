"use client";

import { useEffect, useRef, useState } from "react";
import p from "./pipeline.module.css";

// From the ReticulOS code (see RETICULOS-FEATURES.md): what happens to a note, and to a question, one step at a time.
const STEPS = [
  { k: "Drop", d: "Anything you save: notes, PDF pages, pictures, sound and video." },
  { k: "Chunk", d: "Cut into pieces of about 512 tokens, never in the middle of a block." },
  { k: "Embed", d: "Turned into meaning on your own computer, with EmbeddingGemma. It works offline." },
  { k: "Store", d: "Kept in an encrypted database. The key stays in your system's keyring." },
  { k: "Rank", d: "A question is matched by meaning and by keywords together, recent notes nudged up." },
  { k: "Cite", d: "The answer tags every claim with the note it came from, like [#1]." },
];

/** A small drawing of each step, in the sheet's ink. */
function Art({ i }: { i: number }) {
  switch (i) {
    case 0:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          <path d="M40 92 H200 M48 92 L40 110 H200 L192 92" className={p.ln} />
          <g className={p.fall} style={{ "--d": "0s" } as React.CSSProperties}>
            <path d="M70 20 H92 L100 28 V58 H70 Z M92 20 V28 H100 M76 38 H94 M76 46 H94" className={p.ln} />
          </g>
          <g className={p.fall} style={{ "--d": ".25s" } as React.CSSProperties}>
            <rect x="108" y="26" width="34" height="28" rx="2" className={p.ln} />
            <path d="M112 50 L122 38 L130 46 L134 42 L140 50" className={p.ln} />
          </g>
          <g className={p.fall} style={{ "--d": ".5s" } as React.CSSProperties}>
            <path d="M152 40 V40 M158 33 V47 M164 28 V52 M170 35 V45 M176 30 V50" className={p.ln} />
          </g>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          {[0, 1, 2, 3].map((k) => (
            <g key={k} className={p.split} style={{ "--k": k } as React.CSSProperties}>
              <rect x="80" y={14 + k * 24} width="80" height="20" className={p.ln} />
              <path d={`M88 ${21 + k * 24} H148 M88 ${27 + k * 24} H136`} className={`${p.ln} ${p.thin}`} />
            </g>
          ))}
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          <rect x="30" y="40" width="56" height="40" className={p.ln} />
          <path d="M38 52 H78 M38 60 H70 M38 68 H74" className={`${p.ln} ${p.thin}`} />
          <path d="M96 60 H130 M124 54 L131 60 L124 66" className={p.ln} />
          {[
            [150, 34], [170, 52], [188, 30], [160, 76], [200, 66], [178, 88], [210, 44], [146, 58],
          ].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="3.5" className={p.dot} style={{ "--k": k } as React.CSSProperties} />
          ))}
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          <ellipse cx="120" cy="26" rx="44" ry="12" className={p.ln} />
          <path d="M76 26 V90 A44 12 0 0 0 164 90 V26" className={p.ln} />
          <path d="M76 50 A44 12 0 0 0 164 50 M76 70 A44 12 0 0 0 164 70" className={`${p.ln} ${p.thin}`} />
          <g className={p.lock}>
            <rect x="108" y="58" width="24" height="20" rx="3" className={p.fill} />
            <path d="M112 58 V52 A8 8 0 0 1 128 52 V58" className={p.ln} />
          </g>
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          {[150, 118, 92, 64].map((w, k) => (
            <g key={k}>
              <rect
                x="50"
                y={18 + k * 24}
                width={w}
                height="14"
                className={k === 0 ? p.barTop : p.bar}
                style={{ "--k": k } as React.CSSProperties}
              />
            </g>
          ))}
          <path d="M40 14 V112" className={`${p.ln} ${p.thin}`} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 120" className={p.art} aria-hidden="true">
          <path d="M24 34 H150 M24 50 H132" className={p.ln} />
          <g className={p.chip}>
            <rect x="140" y="40" width="30" height="18" rx="4" className={p.fill} />
            <text x="155" y="53" textAnchor="middle" className={p.chipText}>
              #1
            </text>
          </g>
          <path d="M155 58 C155 76, 172 78, 172 88" className={p.cite} pathLength={1} />
          <rect x="150" y="88" width="70" height="24" rx="3" className={p.ln} />
          <path d="M158 97 H210 M158 104 H196" className={`${p.ln} ${p.thin}`} />
        </svg>
      );
  }
}

/** How the AI lives inside ReticulOS: six steps, one at a time, that move on by themselves while on screen. */
export function Pipeline() {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setAt((n) => (n + 1) % STEPS.length), 3400);
    return () => window.clearTimeout(t);
  }, [at, seen, held]);

  const s = STEPS[at];
  return (
    <div
      ref={root}
      className={p.root}
      style={{ "--at": at, "--n": STEPS.length } as React.CSSProperties}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <ol className={p.steps} role="tablist" aria-label="Steps">
        {STEPS.map((x, i) => (
          <li key={x.k} role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={i === at}
              aria-controls="pipeline-panel"
              className={p.stepBtn}
              data-state={i === at ? "on" : i < at ? "past" : "ahead"}
              onClick={() => setAt(i)}
              onFocus={() => {
                setHeld(true);
                setAt(i);
              }}
              onBlur={() => setHeld(false)}
            >
              <span className={p.num}>{String(i + 1).padStart(2, "0")}</span>
              <span className={p.name}>{x.k}</span>
            </button>
          </li>
        ))}
      </ol>
      <div id="pipeline-panel" role="tabpanel" className={p.panel} key={at}>
        <Art i={at} />
        <div className={p.copy}>
          <p className={p.panelNum}>
            Step {at + 1} of {STEPS.length}
          </p>
          <p className={p.panelName}>{s.k}</p>
          <p className={p.panelText}>{s.d}</p>
        </div>
      </div>
    </div>
  );
}
