"use client";

import { useRef } from "react";
import type { gsap } from "gsap";
import { chars, useLoop } from "./use-loop";
import a from "./rx-art.module.css";

/**
 * What ReticulOS keeps, as detail drawings: each a small, looping engineering drawing of one thing it does, framed and
 * lettered like the detail views on a drawing sheet. Without motion each shows its finished state.
 */

const type = (tl: gsap.core.Timeline, el: Element, at?: string | number, each = 0.045) =>
  tl.to(el.querySelectorAll("tspan"), { opacity: 1, duration: 0.01, stagger: each, ease: "none" }, at);

// ------------------------------------------------------------------ A. notes that tidy themselves

function NotesArt() {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const raw = q("[data-raw]")[0];
    const done = q("[data-done]")[0];
    const rows = q("[data-row]");
    const tick = q("[data-tick]")[0] as SVGPathElement;
    const strike = q("[data-strike]")[0] as SVGPathElement;
    const faded = q("[data-faded]")[0] as SVGTextElement;
    // the strike-through is fitted to the word each time round, once its font has loaded and at whatever size it's set
    const fit = () => {
      const w = faded.getBBox();
      strike.setAttribute("d", `M${w.x - 2} ${w.y + w.height * 0.58} H${w.x + w.width + 2}`);
    };
    const tl1 = tick.getTotalLength();
    tl.call(fit, [], 0)
      .set(raw, { autoAlpha: 1 }, 0)
      .set(raw.querySelectorAll("tspan"), { opacity: 0 }, 0)
      .set(done, { autoAlpha: 0 }, 0)
      .set(rows, { autoAlpha: 0, x: -8 }, 0)
      .set(tick, { strokeDasharray: tl1, strokeDashoffset: tl1 }, 0)
      .set(strike, { strokeDasharray: 1, strokeDashoffset: 1 }, 0)
      .set(q("[data-faded]"), { opacity: 1 }, 0);
    type(tl, raw, 0.5, 0.07);
    tl.to(raw, { autoAlpha: 0, duration: 0.2 }, "+=0.35")
      .fromTo(done, { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.35 }, "<")
      .to(rows, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.3 }, "+=0.2")
      .to(tick, { strokeDashoffset: 0, duration: 0.3, ease: "power2.inOut" }, "+=0.5")
      .to(strike, { strokeDashoffset: 0, duration: 0.35, ease: "power2.inOut" }, "<0.1")
      .to(q("[data-faded]"), { opacity: 0.45, duration: 0.3 }, "<")
      .to({}, { duration: 1.6 });
  });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      <rect x="70" y="26" width="340" height="250" rx="6" className={`${a.ln} ${a.card}`} />
      <path d="M70 92 H410" className={`${a.ln} ${a.thin} ${a.faint}`} />
      <text x="96" y="70" className={a.noteHead}>
        Packing list
      </text>
      {/* typed as plain text… */}
      <text data-raw x="96" y="128" className={a.mono} opacity="0">
        {chars("[ ] Passport")}
      </text>
      {/* …and tidied into a to-do */}
      <g data-done>
        <rect x="96" y="114" width="16" height="16" rx="3" className={a.ln} />
        <path data-tick d="M99 122 L103.5 126.5 L110 117.5" className={a.tick} />
        <text data-faded x="124" y="128" className={a.noteText}>
          Passport
        </text>
        <path data-strike pathLength={1} style={{ strokeLinecap: "butt" }} d="M122 123 H192" className={`${a.ln} ${a.thin}`} />
      </g>
      {["Rail pass", "Warm jacket"].map((t, i) => (
        <g key={t} data-row>
          <rect x="96" y={152 + i * 38} width="16" height="16" rx="3" className={a.ln} />
          <text x="124" y={166 + i * 38} className={a.noteText}>
            {t}
          </text>
        </g>
      ))}
      <text x="70" y="294" className={a.figure}>
        [ ] becomes a to-do as you type
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ B. a collection for each part of life

const BINS = ["Trip", "Thesis", "Home"];
const ITEMS: { bin: number; kind: string }[] = [
  { bin: 0, kind: "ticket" },
  { bin: 1, kind: "notes" },
  { bin: 2, kind: "swatch" },
  { bin: 0, kind: "photo" },
];

function ItemGlyph({ kind }: { kind: string }) {
  if (kind === "ticket")
    return <path d="M-20 -8 H20 V-3 a4 4 0 0 0 0 8 V8 H-20 V3 a4 4 0 0 0 0 -8 Z M-8 -8 V8" className={`${a.ln} ${a.thin}`} />;
  if (kind === "notes") return <path d="M-14 -7 H14 M-14 -1 H14 M-14 5 H6" className={`${a.ln} ${a.thin}`} />;
  if (kind === "swatch")
    return (
      <g>
        <rect x="-18" y="-8" width="10" height="16" className={a.inkFill} />
        <rect x="-5" y="-8" width="10" height="16" className={`${a.ln} ${a.thin} ${a.hatch}`} />
        <rect x="8" y="-8" width="10" height="16" className={a.vioFill} />
      </g>
    );
  return <path d="M-16 8 L-6 -4 L2 4 L7 -1 L16 8 M10 -6 a2.5 2.5 0 1 0 0.1 0" className={`${a.ln} ${a.thin}`} />;
}

function SortArt() {
  const root = useRef<SVGSVGElement>(null);
  const binX = (b: number) => 96 + b * 144;
  const dest = (i: number) => {
    const b = ITEMS[i].bin;
    const k = ITEMS.slice(0, i).filter((x) => x.bin === b).length;
    return { x: binX(b), y: 214 - k * 22 };
  };
  useLoop(root, (tl, q) => {
    const items = q("[data-item]");
    const bins = q("[data-bin]");
    const names = q("[data-name]");
    const open = (b: number) => () => bins.forEach((el, k) => (k === b ? el.setAttribute("data-on", "") : el.removeAttribute("data-on")));
    tl.set(items, { autoAlpha: 0, x: 240, y: 104 }, 0).set(names, { autoAlpha: 0 }, 0).call(open(-1), [], 0);
    items.forEach((it, i) => {
      const b = ITEMS[i].bin;
      const d = dest(i);
      // switch to the collection it belongs in, then save: it goes into the one that's open
      if (i === 0 || ITEMS[i - 1].bin !== b) {
        tl.to(names, { autoAlpha: 0, duration: 0.15 }, i === 0 ? 0.4 : "+=0.4")
          .to(names[b], { autoAlpha: 1, duration: 0.2 })
          .call(open(b));
      } else tl.to({}, { duration: 0.4 });
      tl.to(it, { autoAlpha: 1, duration: 0.25 }, "+=0.35")
        .to(it, { x: d.x, duration: 0.7, ease: "power2.inOut" }, "+=0.2")
        .to(it, { y: d.y, duration: 0.7, ease: "back.in(1.1)" }, "<");
    });
    tl.to({}, { duration: 1.4 });
  });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* the collection picker */}
      <rect x="170" y="26" width="140" height="34" rx="6" className={`${a.ln} ${a.card}`} />
      {BINS.map((name, b) => (
        <text key={name} data-name={b} x="186" y="48" className={a.cardTitle} opacity={b === 0 ? 1 : 0}>
          {name}
        </text>
      ))}
      <path d="M288 40 L293 45 L298 40" className={`${a.ln} ${a.thin}`} />
      <text x="240" y="16" textAnchor="middle" className={a.figure}>
        Open collection
      </text>
      {BINS.map((name, b) => (
        <g key={name} data-bin={b} className={a.bin} data-on={b === 0 ? "" : undefined}>
          <path d={`M${binX(b) - 56} 160 V236 H${binX(b) + 56} V160`} className={a.ln} />
          <path d={`M${binX(b) - 56} 236 l10 10 H${binX(b) + 66} l-10 -10 M${binX(b) + 56} 160 l10 10 V246`} className={`${a.ln} ${a.thin}`} />
          <text x={binX(b)} y="270" textAnchor="middle" className={a.label}>
            {name}
          </text>
        </g>
      ))}
      {ITEMS.map((it, i) => {
        const d = dest(i);
        return (
          <g key={i} data-item transform={`translate(${d.x} ${d.y})`}>
            <rect x="-28" y="-14" width="56" height="28" rx="4" className={`${a.ln} ${a.card}`} />
            <ItemGlyph kind={it.kind} />
          </g>
        );
      })}
      <text x="240" y="294" textAnchor="middle" className={a.figure}>
        Saved into the collection that&rsquo;s open
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ C. PDFs, page by page

function PdfArt() {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const qt = q("[data-q]")[0];
    const page = q("[data-page]")[0];
    const mark = q("[data-mark]")[0];
    const tag = q("[data-tag]")[0];
    tl.set(qt.querySelectorAll("tspan"), { opacity: 0 }, 0)
      .set(page, { x: 0, y: 0, scale: 1, transformOrigin: "50% 50%" }, 0)
      .set(mark, { scaleX: 0, transformOrigin: "0% 50%" }, 0)
      .set(tag, { autoAlpha: 0 }, 0);
    type(tl, qt, 0.4, 0.06);
    tl.to(page, { x: 168, y: -6, scale: 1.08, duration: 0.8, ease: "power3.inOut" }, "+=0.3")
      .to(mark, { scaleX: 1, duration: 0.45, ease: "power2.out" }, "-=0.1")
      .to(tag, { autoAlpha: 1, duration: 0.3 }, "<")
      .to({}, { duration: 1.8 });
  });
  const lines = (x: number, y: number) => (
    <path d={`M${x + 14} ${y + 30} H${x + 116} M${x + 14} ${y + 44} H${x + 120} M${x + 14} ${y + 58} H${x + 100}`} className={`${a.ln} ${a.thin} ${a.faint}`} />
  );
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      <rect x="60" y="20" width="360" height="36" rx="6" className={`${a.ln} ${a.card}`} />
      <circle cx="80" cy="38" r="6" className={`${a.ln} ${a.thin}`} />
      <path d="M84.5 42.5 L89 47" className={`${a.ln} ${a.thin}`} />
      <text data-q x="98" y="43" className={a.question}>
        {chars("When is rent due?")}
      </text>
      {[3, 2, 1].map((k) => (
        <g key={k} transform={`translate(${70 + k * 12} ${78 + k * 10})`}>
          <rect x="0" y="0" width="136" height="176" className={`${a.ln} ${a.card}`} />
          {lines(0, 0)}
          <text x="10" y="166" className={a.figure}>
            Page {k}
          </text>
        </g>
      ))}
      <g data-page transform="translate(168 -6) scale(1.08)">
        <g transform="translate(70 78)">
          <rect x="0" y="0" width="136" height="176" className={`${a.ln} ${a.card}`} />
          <text x="12" y="22" className={a.pageHead}>
            Rent and deposit
          </text>
          <rect data-mark x="11" y="66" width="114" height="12" className={a.mark} />
          <path d="M14 40 H118 M14 54 H120 M14 72 H116 M14 86 H104 M14 100 H118 M14 114 H90" className={`${a.ln} ${a.thin} ${a.faint}`} />
          <text data-tag x="12" y="166" className={a.label}>
            Page 4
          </text>
        </g>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ D. recordings you can search

const BARS = Array.from({ length: 46 }, (_, k) => 6 + Math.round(Math.abs(Math.sin(k * 0.9) * 26) + ((k * 7) % 9)));

function AudioArt() {
  const root = useRef<SVGSVGElement>(null);
  const AT = Math.round(60 + (1116 / 3130) * 360); // 18:36 of 52:10
  useLoop(root, (tl, q) => {
    const head = q("[data-head]")[0];
    const qt = q("[data-q]")[0];
    const found = q("[data-found]")[0];
    tl.set(head, { x: 0 }, 0)
      .set(qt.querySelectorAll("tspan"), { opacity: 0 }, 0)
      .set(found, { autoAlpha: 0 }, 0)
      .to(head, { x: 70, duration: 2.4, ease: "none" }, 0.2);
    type(tl, qt, 0.6, 0.04);
    tl.to(found, { autoAlpha: 1, duration: 0.3 }, "+=0.2")
      .to(head, { x: AT - 60, duration: 0.6, ease: "power3.inOut" }, "<")
      .to({}, { duration: 1.8 });
  });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      <circle cx="78" cy="44" r="16" className={a.ln} />
      <path d="M78 34 a4 4 0 0 1 4 4 V45 a4 4 0 0 1 -8 0 V38 a4 4 0 0 1 4 -4 Z M71 44.5 a7 7 0 0 0 14 0 M78 51.5 V55" className={`${a.ln} ${a.thin}`} />
      <text x="104" y="42" className={a.cardTitle}>
        Lecture, week 3
      </text>
      <text x="104" y="58" className={a.cardMeta}>
        Recording, 52:10
      </text>
      {BARS.map((h, k) => (
        <line key={k} x1={62 + k * 7.8} x2={62 + k * 7.8} y1={140 - h} y2={140 + h} className={`${a.ln} ${a.thin}`} />
      ))}
      <path d="M60 196 H420" className={`${a.ln} ${a.thin} ${a.faint}`} />
      <text x="60" y="212" className={a.figure}>
        0:00
      </text>
      <text x="420" y="212" textAnchor="end" className={a.figure}>
        52:10
      </text>
      <g data-found>
        <rect x={AT - 10} y="92" width="20" height="96" className={a.found} />
        <text x={AT} y="84" textAnchor="middle" className={a.labelVio}>
          Matched at 18:36–18:42
        </text>
      </g>
      <g data-head transform={`translate(${AT - 60} 0)`}>
        <path d="M60 96 V188" className={a.cite} />
        <circle cx="60" cy="96" r="3.5" className={a.vioFill} />
      </g>
      <rect x="60" y="232" width="360" height="36" rx="6" className={`${a.ln} ${a.card}`} />
      <text data-q x="76" y="255" className={a.question}>
        {chars("where she explains photosynthesis")}
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ E. a vault for passwords

function VaultArt() {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const dots = q("[data-dot]");
    const shackle = q("[data-shackle]")[0];
    const list = q("[data-entry]");
    const gate = q("[data-gate]")[0];
    tl.set(dots, { autoAlpha: 0 }, 0)
      .set(shackle, { y: 0, rotate: 0, transformOrigin: "100% 100%" }, 0)
      .set(list, { autoAlpha: 0, x: -6 }, 0)
      .set(gate, { autoAlpha: 1 }, 0)
      .to(dots, { autoAlpha: 1, duration: 0.01, stagger: 0.12 }, 0.5)
      .to(shackle, { y: -12, rotate: -18, duration: 0.45, ease: "back.out(2)" }, "+=0.25")
      .to(gate, { autoAlpha: 0, duration: 0.25 }, "<")
      .to(list, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.12 }, "<0.1")
      .to({}, { duration: 1.6 })
      .to(list, { autoAlpha: 0, duration: 0.3 })
      .to(shackle, { y: 0, rotate: 0, duration: 0.35, ease: "power3.in" }, "<")
      .to({}, { duration: 0.6 });
  });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* the lock, drawn in section: the body hatched, the shackle free to lift */}
      <path data-shackle d="M98 128 V104 a30 30 0 0 1 60 0 V128" className={a.shackle} transform="translate(0 -12) rotate(-18 158 128)" />
      <rect x="84" y="124" width="88" height="80" rx="8" className={`${a.ln} ${a.hatch}`} />
      <circle cx="128" cy="158" r="8" className={`${a.ln} ${a.card}`} />
      <path d="M128 166 V182" className={a.ln} strokeWidth="5" />
      <text x="128" y="234" textAnchor="middle" className={a.figure}>
        Its own password
      </text>
      <g data-gate opacity="0">
        <rect x="212" y="116" width="220" height="40" rx="6" className={`${a.ln} ${a.card}`} />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} data-dot cx={232 + i * 17} cy="136" r="4" className={a.inkFill} />
        ))}
      </g>
      {[
        ["Bank login", "••••••••••"],
        ["Home Wi-Fi", "••••••••"],
        ["Work email", "•••••••••"],
      ].map(([k, v], i) => (
        <g key={k} data-entry>
          <rect x="212" y={84 + i * 46} width="220" height="38" rx="6" className={`${a.ln} ${a.card}`} />
          <text x="226" y={108 + i * 46} className={a.noteText}>
            {k}
          </text>
          <text x="420" y={108 + i * 46} textAnchor="end" className={a.cardMeta}>
            {v}
          </text>
        </g>
      ))}
      <text x="84" y="268" className={a.figure}>
        Never searched, never read by an AI.
      </text>
      <text x="84" y="286" className={a.figure}>
        Locks itself after 5 minutes idle.
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ F. search that works offline

function OfflineArt() {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const slash = q("[data-slash]")[0] as SVGPathElement;
    const len = slash.getTotalLength();
    const qt = q("[data-q]")[0];
    const res = q("[data-res]");
    tl.set(slash, { strokeDasharray: len, strokeDashoffset: len }, 0)
      .set(q("[data-arc]"), { opacity: 1 }, 0)
      .set(qt.querySelectorAll("tspan"), { opacity: 0 }, 0)
      .set(res, { autoAlpha: 0, y: 6 }, 0)
      .to(q("[data-arc]"), { opacity: 0.25, duration: 0.3, stagger: 0.1 }, 0.4)
      .to(slash, { strokeDashoffset: 0, duration: 0.35, ease: "power2.inOut" }, "-=0.1");
    type(tl, qt, "+=0.3", 0.06);
    tl.to(res, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.15 }, "+=0.2").to({}, { duration: 1.8 });
  });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* the network, switched off */}
      <g transform="translate(70 58)">
        <path data-arc d="M-26 -6 a37 37 0 0 1 52 0" className={a.ln} />
        <path data-arc d="M-17 3 a24 24 0 0 1 34 0" className={a.ln} />
        <path data-arc d="M-8 12 a11 11 0 0 1 16 0" className={a.ln} />
        <circle cx="0" cy="20" r="3" className={a.inkFill} />
        <path data-slash d="M-24 28 L24 -20" className={a.cite} />
      </g>
      {/* the computer, with a dashed line around what never leaves it */}
      <rect x="128" y="22" width="320" height="256" rx="10" className={a.boundary} />
      <text x="436" y="44" textAnchor="end" className={a.label}>
        On this computer
      </text>
      <rect x="150" y="62" width="276" height="156" rx="6" className={`${a.ln} ${a.card}`} />
      <path d="M134 232 H442 L428 252 H148 Z" className={`${a.ln} ${a.hatch}`} />
      <rect x="164" y="76" width="248" height="30" rx="5" className={`${a.ln} ${a.thin}`} />
      <text data-q x="178" y="96" className={a.question}>
        {chars("the maple photo")}
      </text>
      {[
        ["Tōfuku-ji, November", "Photo"],
        ["Kyoto in autumn", "Text, from a web page"],
      ].map(([t, m], i) => (
        <g key={t} data-res>
          <rect x="164" y={116 + i * 50} width="248" height="44" rx="5" className={`${a.ln} ${a.thin}`} />
          <text x="176" y={134 + i * 50} className={a.cardTitle}>
            {t}
          </text>
          <text x="176" y={151 + i * 50} className={a.cardMeta}>
            {m}
          </text>
        </g>
      ))}
    </svg>
  );
}

const DETAILS = [
  { letter: "A", title: "Notes that tidy themselves", line: "Write the way you think; lists, to-dos and headings take shape as you type.", Art: NotesArt },
  { letter: "B", title: "A collection for each part of life", line: "A trip, a thesis, the house: what you save goes into the collection that’s open.", Art: SortArt },
  { letter: "C", title: "PDFs, page by page", line: "Ask a question and get the page that answers it.", Art: PdfArt },
  { letter: "D", title: "Recordings you can search", line: "Describe a moment and it jumps there.", Art: AudioArt },
  { letter: "E", title: "A vault for passwords", line: "A second lock with its own password. Nothing in it is searched or shown to any AI.", Art: VaultArt },
  { letter: "F", title: "Search that works offline", line: "Finding things runs on your computer, Wi-Fi or not.", Art: OfflineArt },
];

/** The six detail drawings, lettered like the detail views on a sheet. */
export function RxDetails() {
  return (
    <ul className={a.details}>
      {DETAILS.map(({ letter, title, line, Art }) => (
        <li key={letter} className={a.detail} data-reveal>
          <div className={a.detailHead}>
            <span className={a.bubble} aria-hidden="true">
              {letter}
            </span>
            <span className={a.detailNo}>Detail {letter}</span>
            <span className={a.detailScale}>Scale 2:1</span>
          </div>
          <Art />
          <h4 className={a.detailTitle}>{title}</h4>
          <p className={a.detailLine}>{line}</p>
        </li>
      ))}
    </ul>
  );
}
