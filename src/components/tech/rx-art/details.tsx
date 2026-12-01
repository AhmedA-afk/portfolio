"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { gsap } from "gsap";
import { chars, useLoop } from "./use-loop";
import a from "./rx-art.module.css";

/**
 * What ReticulOS does, as drawings: each a small, looping engineering drawing of one of its biggest features (checked
 * against RETICULOS-FEATURES.md). Without motion each shows its finished state.
 */

type Turn = { active?: boolean; onDone?: () => void };

const type = (tl: gsap.core.Timeline, el: Element, at?: string | number, each = 0.045) =>
  tl.to(el.querySelectorAll("tspan"), { opacity: 1, duration: 0.01, stagger: each, ease: "none" }, at);


// ------------------------------------------------------------------ Ret Agent: it works your browser for you

const STEPS = ["Open the booking page", "Fill in the traveller", "Pick the 9:40 train", "Pay: waits for you"];

function AgentArt({ active, onDone }: Turn) {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const cur = q("[data-cur]")[0];
    const checks = q("[data-check]");
    const rows = q("[data-step]");
    const fields = q("[data-field] tspan");
    const pick = q("[data-pick]")[0];
    const card = q("[data-card]")[0];
    tl.set(cur, { x: 300, y: 70 }, 0)
      .set(checks, { autoAlpha: 0 }, 0)
      .set(rows, { opacity: 0.4 }, 0)
      .set(fields, { opacity: 0 }, 0)
      .set(pick, { autoAlpha: 0 }, 0)
      .set(card, { autoAlpha: 0, y: 10 }, 0)
      // 1. the page opens
      .to(rows[0], { opacity: 1, duration: 0.2 }, 0.4)
      .to(checks[0], { autoAlpha: 1, duration: 0.2 }, 0.9)
      // 2. its own cursor goes to the name field and types
      .to(rows[1], { opacity: 1, duration: 0.2 }, 1.0)
      .to(cur, { x: 230, y: 96, duration: 0.6, ease: "power2.inOut" }, 1.0)
      .to(fields, { opacity: 1, duration: 0.01, stagger: 0.05, ease: "none" }, 1.7)
      .to(checks[1], { autoAlpha: 1, duration: 0.2 }, "+=0.15")
      // 3. it picks the train
      .to(rows[2], { opacity: 1, duration: 0.2 })
      .to(cur, { x: 360, y: 156, duration: 0.6, ease: "power2.inOut" }, "<")
      .to(pick, { autoAlpha: 1, duration: 0.2 }, "+=0.05")
      .to(checks[2], { autoAlpha: 1, duration: 0.2 }, "+=0.2")
      // 4. paying can't be undone: it stops and asks
      .to(rows[3], { opacity: 1, duration: 0.2 })
      .to(cur, { x: 392, y: 214, duration: 0.5, ease: "power2.inOut" }, "<")
      .to(card, { autoAlpha: 1, y: 0, duration: 0.4 }, "+=0.15")
      .to({}, { duration: 2.2 });
  }, { active, onDone });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* its live checklist */}
      <text x="14" y="40" className={a.label}>
        Task
      </text>
      {STEPS.map((st, i) => (
        <g key={st} data-step>
          <rect x="14" y={54 + i * 34} width="14" height="14" rx="3" className={`${a.ln} ${a.thin}`} />
          <path data-check d={`M17 ${61 + i * 34} l3.5 3.5 l5.5 -7`} className={a.tick} />
          <text x="36" y={66 + i * 34} className={a.cardMeta}>
            {st}
          </text>
        </g>
      ))}
      {/* the browser it works in */}
      <rect x="170" y="26" width="296" height="248" rx="6" className={`${a.ln} ${a.card}`} />
      <path d="M170 48 H466" className={a.ln} />
      <rect x="206" y="32" width="200" height="10" rx="5" className={`${a.ln} ${a.thin}`} />
      <text x="186" y="80" className={a.pageHead}>
        Traveller
      </text>
      <rect x="186" y="88" width="190" height="22" rx="3" className={`${a.ln} ${a.thin}`} />
      <text data-field x="194" y="103" className={a.cardMeta}>
        {chars("Ahmed Raza Ansari")}
      </text>
      <text x="186" y="140" className={a.pageHead}>
        Train
      </text>
      {["7:15", "9:40", "13:05"].map((t, i) => (
        <g key={t}>
          <rect x={186 + i * 94} y="148" width="86" height="24" rx="3" className={`${a.ln} ${a.thin}`} />
          <text x={198 + i * 94} y="164" className={a.cardMeta}>
            {t}
          </text>
        </g>
      ))}
      <rect data-pick x="280" y="148" width="86" height="24" rx="3" className={a.found} />
      <rect x="350" y="198" width="100" height="30" rx="4" className={a.inkFill} />
      <text x="400" y="218" textAnchor="middle" className={a.chipText}>
        Pay
      </text>
      {/* the approval card: anything it can't undo waits for you */}
      <g data-card>
        <rect x="190" y="182" width="150" height="80" rx="6" className={`${a.ln} ${a.card}`} />
        <text x="202" y="202" className={a.cardTitle}>
          Pay for the ticket?
        </text>
        <text x="202" y="218" className={a.cardMeta}>
          Can&rsquo;t be undone.
        </text>
        <rect x="202" y="228" width="72" height="22" rx="4" className={a.vioFill} />
        <text x="238" y="243" textAnchor="middle" className={a.chipText}>
          Approve once
        </text>
        <text x="300" y="243" textAnchor="middle" className={a.cardMeta}>
          Reject
        </text>
      </g>
      {/* its own cursor: it never moves yours */}
      <g data-cur transform="translate(392 214)">
        <path d="M0 0 L0 17 L5 12.5 L8.5 20 L11.5 18.5 L8 11.5 L14 11 Z" className={a.vioFill} />
        <rect x="14" y="16" width="26" height="14" rx="3" className={a.vioFill} />
        <text x="27" y="26" textAnchor="middle" className={a.chipText}>
          Ret
        </text>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ form fill: from what it already knows

const FIELDS: [string, string, boolean][] = [
  ["Full name", "Ahmed Raza Ansari", true],
  ["City", "Ahmedabad", true],
  ["Job title", "AI engineer", true],
  ["Password", "never touched", false],
];

function FormArt({ active, onDone }: Turn) {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const lines = q("[data-flow]") as SVGPathElement[];
    const vals = q("[data-val]");
    const tags = q("[data-src]");
    const skip = q("[data-skip]")[0];
    tl.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, 0)
      .set(vals, { autoAlpha: 0 }, 0)
      .set(tags, { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" }, 0)
      .set(skip, { autoAlpha: 0 }, 0);
    vals.forEach((v, i) => {
      tl.to(lines[i], { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut" }, 0.5 + i * 0.5)
        .to(v, { autoAlpha: 1, duration: 0.3 }, ">-0.1")
        .to(tags[i], { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, "<");
    });
    tl.to(skip, { autoAlpha: 1, duration: 0.3 }, "+=0.2").to({}, { duration: 2.4 });
  }, { active, onDone });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* what it knows: a note you saved */}
      <rect x="14" y="40" width="140" height="150" rx="6" className={`${a.ln} ${a.card}`} />
      <text x="26" y="62" className={a.pageHead}>
        About me
      </text>
      {["Ahmed Raza Ansari", "Ahmedabad", "AI engineer"].map((t, i) => (
        <text key={t} x="26" y={92 + i * 30} className={a.cardMeta}>
          {t}
        </text>
      ))}
      {/* the form on a web page */}
      <rect x="220" y="24" width="246" height="236" rx="6" className={`${a.ln} ${a.card}`} />
      {FIELDS.map(([label, value, ok], i) => (
        <g key={label}>
          <text x="236" y={52 + i * 50} className={a.figure}>
            {label}
          </text>
          <rect x="236" y={58 + i * 50} width="214" height="24" rx="3" className={`${a.ln} ${a.thin}`} />
          {ok ? (
            <>
              <path data-flow d={`M154 ${88 + i * 30} C 190 ${88 + i * 30}, 200 ${70 + i * 50}, 236 ${70 + i * 50}`} className={a.cite} pathLength={1} />
              <text data-val x="246" y={74 + i * 50} className={a.cardTitle}>
                {value}
              </text>
              <g data-src>
                <rect x="414" y={63 + i * 50} width="28" height="14" rx="3" className={a.vioFill} />
                <text x="428" y={73.5 + i * 50} textAnchor="middle" className={a.chipText}>
                  #1
                </text>
              </g>
            </>
          ) : (
            <text data-skip x="246" y={74 + i * 50} className={a.figure}>
              {value}
            </text>
          )}
        </g>
      ))}
      <text x="14" y="214" className={a.figure}>
        Only what&rsquo;s word for word
      </text>
      <text x="14" y="230" className={a.figure}>
        in your notes, with its source.
      </text>
      <text x="14" y="252" className={a.figure}>
        Never guessed.
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ search by meaning: a photo, a page, a moment

function SearchArt({ active, onDone }: Turn) {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const qt = q("[data-q]")[0];
    const res = q("[data-res]");
    tl.set(qt.querySelectorAll("tspan"), { opacity: 0 }, 0).set(res, { autoAlpha: 0, x: -8 }, 0);
    tl.to(qt.querySelectorAll("tspan"), { opacity: 1, duration: 0.01, stagger: 0.045, ease: "none" }, 0.4)
      .to(res, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.2 }, "+=0.25")
      .to({}, { duration: 2.2 });
  }, { active, onDone });
  const RES: [string, string, string][] = [
    ["photo", "IMG_2041", "Picture · matched by what’s in it"],
    ["pdf", "Hotel bill.pdf", "Page 3 · the line about the deposit"],
    ["sound", "Call with the hotel", "Matched at 4:12–4:18"],
  ];
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      <rect x="40" y="22" width="400" height="38" rx="6" className={`${a.ln} ${a.card}`} />
      <circle cx="60" cy="41" r="6" className={`${a.ln} ${a.thin}`} />
      <path d="M64.5 45.5 L69 50" className={`${a.ln} ${a.thin}`} />
      <text data-q x="78" y="46" className={a.question}>
        {chars("the deposit from the Kyoto hotel")}
      </text>
      <text x="40" y="86" className={a.label}>
        By meaning
      </text>
      {RES.map(([kind, title, meta], i) => (
        <g key={title} data-res>
          <rect x="40" y={98 + i * 62} width="400" height="52" rx="6" className={`${a.ln} ${a.card}`} />
          <rect x="52" y={108 + i * 62} width="40" height="32" rx="3" className={`${a.ln} ${a.thin}`} />
          {kind === "photo" && (
            <path d={`M55 ${136 + i * 62} L67 ${122 + i * 62} L75 ${130 + i * 62} L80 ${125 + i * 62} L89 ${136 + i * 62}`} className={`${a.ln} ${a.thin}`} />
          )}
          {kind === "pdf" && <path d={`M58 ${117 + i * 62} H86 M58 ${123 + i * 62} H86 M58 ${129 + i * 62} H78`} className={`${a.ln} ${a.thin}`} />}
          {kind === "sound" && (
            <path d={`M58 ${124 + i * 62} V${124 + i * 62} M63 ${118 + i * 62} V${130 + i * 62} M68 ${114 + i * 62} V${134 + i * 62} M73 ${119 + i * 62} V${129 + i * 62} M78 ${116 + i * 62} V${132 + i * 62} M83 ${121 + i * 62} V${127 + i * 62}`} className={`${a.ln} ${a.thin}`} />
          )}
          <text x="106" y={121 + i * 62} className={a.cardTitle}>
            {title}
          </text>
          <text x="106" y={139 + i * 62} className={kind === "sound" ? a.labelVio : a.cardMeta}>
            {meta}
          </text>
        </g>
      ))}
      <text x="440" y="292" textAnchor="end" className={a.figure}>
        On your computer, offline
      </text>
    </svg>
  );
}

// ------------------------------------------------------------------ plugs into your other AI tools (MCP)

const APPS = ["Claude Code", "Cursor", "Claude Desktop"];

function McpArt({ active, onDone }: Turn) {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const links = q("[data-link]") as SVGPathElement[];
    const pulses = q("[data-pulse]");
    const ask = q("[data-ask]")[0];
    tl.set(links, { strokeDasharray: 1, strokeDashoffset: 1 }, 0)
      .set(pulses, { autoAlpha: 0 }, 0)
      .set(ask, { autoAlpha: 0, y: 8 }, 0)
      .to(links, { strokeDashoffset: 0, duration: 0.6, stagger: 0.15, ease: "power2.inOut" }, 0.3);
    pulses.forEach((pl, i) => {
      tl.fromTo(
        pl,
        { autoAlpha: 1, attr: { cx: 180, cy: 70 + i * 70 } },
        { attr: { cx: 300, cy: 150 }, duration: 0.7, ease: "power1.in" },
        1.1 + i * 0.35,
      ).to(pl, { autoAlpha: 0, duration: 0.15 });
    });
    tl.to(ask, { autoAlpha: 1, y: 0, duration: 0.4 }, "+=0.2").to({}, { duration: 2.2 });
  }, { active, onDone });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {APPS.map((app, i) => (
        <g key={app}>
          <rect x="8" y={50 + i * 70} width="172" height="40" rx="6" className={`${a.ln} ${a.card}`} />
          <path d={`M18 ${64 + i * 70} l6 6 l-6 6 M28 ${78 + i * 70} H36`} className={`${a.ln} ${a.thin}`} />
          <text x="44" y={75 + i * 70} className={a.cardTitle}>
            {app}
          </text>
          <path data-link d={`M180 ${70 + i * 70} C 236 ${70 + i * 70}, 250 150, 300 150`} className={a.cite} pathLength={1} />
          <circle data-pulse cx="180" cy={70 + i * 70} r="4" className={a.vioFill} />
        </g>
      ))}
      {/* your notes, in ReticulOS */}
      <rect x="300" y="104" width="160" height="92" rx="6" className={`${a.ln} ${a.windowFill}`} />
      <image href="/logos/reticulos.svg" x="312" y="114" width="20" height="20" />
      <text x="338" y="129" className={a.cardTitle}>
        Your notes
      </text>
      <path d="M312 146 H446 M312 158 H432 M312 170 H440 M312 182 H420" className={`${a.ln} ${a.thin} ${a.faint}`} />
      {/* a change asks you first */}
      <g data-ask>
        <rect x="244" y="210" width="222" height="70" rx="6" className={`${a.ln} ${a.card}`} />
        <text x="256" y="232" className={a.cardTitle}>
          Cursor wants to edit a note
        </text>
        <rect x="256" y="244" width="58" height="22" rx="4" className={a.vioFill} />
        <text x="285" y="259" textAnchor="middle" className={a.chipText}>
          Allow
        </text>
        <text x="342" y="259" textAnchor="middle" className={a.cardMeta}>
          Deny
        </text>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ recordings you can search

const BARS = Array.from({ length: 46 }, (_, k) => 6 + Math.round(Math.abs(Math.sin(k * 0.9) * 26) + ((k * 7) % 9)));

function AudioArt({ active, onDone }: Turn) {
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
  }, { active, onDone });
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

function VaultArt({ active, onDone }: Turn) {
  const root = useRef<SVGSVGElement>(null);
  useLoop(root, (tl, q) => {
    const dots = q("[data-dot]");
    const shackle = q("[data-shackle]")[0];
    const list = q("[data-entry]");
    const gate = q("[data-gate]")[0];
    tl.set(dots, { autoAlpha: 0 }, 0)
      .set(shackle, { y: 0 }, 0)
      .set(list, { autoAlpha: 0, x: -6 }, 0)
      .set(gate, { autoAlpha: 1 }, 0)
      .to(dots, { autoAlpha: 1, duration: 0.01, stagger: 0.12 }, 0.5)
      // the right password: the shackle lifts clear of the body on one side
      .to(shackle, { y: -16, duration: 0.4, ease: "back.out(2)" }, "+=0.25")
      .to(gate, { autoAlpha: 0, duration: 0.25 }, "<")
      .to(list, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.12 }, "<0.1")
      .to({}, { duration: 1.6 })
      // and it locks again
      .to(list, { autoAlpha: 0, duration: 0.3 })
      .to(shackle, { y: 0, duration: 0.3, ease: "power3.in" }, "<")
      .to(gate, { autoAlpha: 1, duration: 0.3 })
      .to({}, { duration: 0.6 });
  }, { active, onDone });
  return (
    <svg ref={root} viewBox="0 0 480 300" className={a.detailArt} aria-hidden="true">
      {/* the lock, drawn in section: the body hatched, the shackle free to lift */}
      {/* the shackle's legs run down into the body (its right leg deeper, so it stays held when it lifts) */}
      <path data-shackle d="M100 134 V106 a28 28 0 0 1 56 0 V152" className={a.shackle} />
      <rect x="84" y="124" width="88" height="80" rx="8" className={a.lockBody} />
      <rect x="84" y="124" width="88" height="80" rx="8" className={`${a.ln} ${a.hatch}`} />
      <circle cx="128" cy="158" r="8" className={`${a.ln} ${a.card}`} />
      <path d="M128 166 V182" className={a.ln} strokeWidth="5" />
      <text x="128" y="234" textAnchor="middle" className={a.figure}>
        Its own password
      </text>
      <g data-gate>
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

const DETAILS = [
  {
    kicker: "Ret Agent",
    title: "Does your work in your browser and apps",
    line: "Ask, and it opens the site, fills it in and clicks through, with its own cursor. Anything that can’t be undone waits for you.",
    Art: AgentArt,
  },
  {
    kicker: "Form fill",
    title: "Fills forms from what it knows about you",
    line: "Each value comes word for word from your notes, with its source. It never guesses, and never touches passwords or cards.",
    Art: FormArt,
  },
  {
    kicker: "Search",
    title: "Finds anything by describing it",
    line: "A photo by what’s in it, the page of a PDF, the moment in a recording.",
    Art: SearchArt,
  },
  {
    kicker: "Recordings",
    title: "Recordings you can search",
    line: "Describe a moment and it plays from there. Transcripts tell the speakers apart.",
    Art: AudioArt,
  },
  {
    kicker: "Your AI apps",
    title: "Plugs into the AI tools you already use",
    line: "Claude Code, Cursor and others can search your notes. Any change they want asks you first.",
    Art: McpArt,
  },
  {
    kicker: "Privacy",
    title: "Private by design",
    line: "Encrypted on your computer, a vault with its own password, and with a local model it all runs offline.",
    Art: VaultArt,
  },
]

/**
 * What ReticulOS does, as a reel: one feature on the stage at a time. Each one plays its drawing, then hands over to
 * the next; the tabs name all six and jump to any of them; pointing at the stage holds it. Without motion nothing
 * advances by itself, and each drawing shows its finished state.
 */
export function RxDetails() {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const pending = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((n: number) => {
    pending.current = false;
    setAt((n + DETAILS.length) % DETAILS.length);
  }, []);
  // when a drawing has played: on to the next, unless the visitor is looking at this one
  const done = useCallback(() => {
    if (held.current) pending.current = true;
    else setAt((n) => (n + 1) % DETAILS.length);
  }, []);

  const { kicker, title, line, Art } = DETAILS[at];
  return (
    <div
      ref={root}
      className={a.reel}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => {
        held.current = false;
        if (pending.current) go(at + 1);
      }}
    >
      <div className={a.tabs} role="tablist" aria-label="What ReticulOS does">
        {DETAILS.map((d, i) => (
          <button
            key={d.kicker}
            type="button"
            role="tab"
            id={`rx-tab-${i}`}
            aria-selected={i === at}
            aria-controls="rx-reel"
            className={a.tab}
            onClick={() => go(i)}
          >
            <span className={a.tabNo}>{i + 1}</span>
            {d.kicker}
          </button>
        ))}
      </div>

      <div id="rx-reel" role="tabpanel" aria-labelledby={`rx-tab-${at}`} className={a.reelBody}>
        <div key={at} className={a.reelStage}>
          <Art active={seen} onDone={done} />
        </div>
        <div key={`c${at}`} className={a.reelCaption}>
          <p className={a.reelNo}>
            <b>{String(at + 1).padStart(2, "0")}</b> / {String(DETAILS.length).padStart(2, "0")} · {kicker}
          </p>
          <h4 className={a.reelTitle}>{title}</h4>
          <p className={a.reelLine}>{line}</p>
          <div className={a.reelNav}>
            <button type="button" onClick={() => go(at - 1)} aria-label="Previous">
              <svg viewBox="0 0 24 12" aria-hidden="true">
                <path d="M24 6 H3 M8 1 L2 6 L8 11" />
              </svg>
            </button>
            <button type="button" onClick={() => go(at + 1)} aria-label="Next">
              <svg viewBox="0 0 24 12" aria-hidden="true">
                <path d="M0 6 H21 M16 1 L22 6 L16 11" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
