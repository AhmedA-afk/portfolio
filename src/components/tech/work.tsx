"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useEffect, useRef, useState } from "react";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { RetrievalCloud } from "./retrieval-cloud";
import { Decode } from "@/components/decode";
import { openSource, sheets } from "./expertise-data";
import t from "./tech.module.css";
import x from "./expertise.module.css";
import w from "./work.module.css";

/*
 * The work I did on the job, told in order, one piece at a time: the words scroll past while one large drawing stays
 * pinned beside them and redraws for whichever piece is in the middle of the screen. Every fact is from the résumé and
 * LinkedIn (Portfolio/profile/), or from what I said about KBCC myself.
 */

const D = (s: number) => ({ "--d": `${s.toFixed(2)}s` }) as React.CSSProperties;

// --- the drawings: all on the same 640 × 400 sheet, so the stage never changes size

/** A 7B model, quantised, packaged once, running offline on three systems. */
function LocalFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      <g className={w.pop} style={D(0)}>
        <rect x="40" y="36" width="200" height="72" rx="4" className={w.inkFill} />
        <text x="60" y="68" className={w.tW}>
          Mistral 7B v0.3
        </text>
        <text x="60" y="90" className={w.labW}>
          Instruct
        </text>
      </g>
      <path d="M140 108 V140 M133 133 L140 140 L147 133" className={`${w.ln} ${w.draw}`} style={D(0.35)} pathLength={1} />
      <g className={w.pop} style={D(0.6)}>
        <rect x="70" y="144" width="140" height="54" rx="4" className={w.card} />
        <text x="140" y="169" textAnchor="middle" className={w.t}>
          GGUF
        </text>
        <text x="140" y="187" textAnchor="middle" className={w.lab}>
          quantised
        </text>
      </g>
      <path d="M140 198 V226 M133 219 L140 226 L147 219" className={`${w.ln} ${w.draw}`} style={D(0.9)} pathLength={1} />
      <g className={w.pop} style={D(1.1)}>
        <rect x="40" y="230" width="200" height="126" className={w.card} />
        <rect x="40" y="230" width="200" height="28" className={w.inkFill} />
        <text x="56" y="249" className={w.labW}>
          Docker
        </text>
        <rect x="54" y="272" width="84" height="40" rx="3" className={w.card} />
        <text x="96" y="297" textAnchor="middle" className={w.tS}>
          Ollama
        </text>
        <rect x="144" y="272" width="84" height="40" rx="3" className={w.card} />
        <text x="186" y="297" textAnchor="middle" className={w.tS}>
          LM Studio
        </text>
        <text x="56" y="340" className={w.lab}>
          Offline inference
        </text>
      </g>
      {/* no network needed */}
      <g className={w.pop} style={D(2.7)}>
        <path d="M284 32 Q306 12 328 32 M292 40 Q306 28 320 40" className={w.lnVio} />
        <circle cx="306" cy="47" r="3" className={w.vioFill} />
        <path d="M288 14 L324 54" className={w.lnVio} />
        <text x="306" y="76" textAnchor="middle" className={w.labV}>
          Offline
        </text>
      </g>
      {["Windows", "Linux", "WSL"].map((os, i) => {
        const y = 36 + i * 116;
        return (
          <g key={os}>
            <path
              d={`M240 292 C 312 292, 300 ${y + 42}, 372 ${y + 42}`}
              className={`${w.thin} ${w.draw}`}
              style={D(1.5 + i * 0.15)}
              pathLength={1}
            />
            <g className={w.pop} style={D(1.7 + i * 0.15)}>
              <rect x="372" y={y} width="228" height="84" rx="4" className={w.card} />
              <path d={`M372 ${y + 24} H600`} className={w.thin} />
              <text x="386" y={y + 17} className={w.lab}>
                {os}
              </text>
              <text x="386" y={y + 46} className={w.mono}>
                &gt; hello
              </text>
              <rect x="386" y={y + 56} width="150" height="8" rx="2" className={`${w.vioFill} ${w.grow}`} style={D(2.2 + i * 0.15)} />
              <rect x="386" y={y + 70} width="96" height="6" rx="2" className={`${w.mute} ${w.grow}`} style={D(2.35 + i * 0.15)} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

const SQL: [string, boolean][][] = [
  [["SELECT", true], [" id, subject ", false], ["FROM", true], [" tickets", false]],
  [["WHERE", true], [" sla_breached = true", false]],
  [["  AND", true], [" closed_at > now() - interval '7 days';", false]],
];

/** A question in plain English, the SQL it becomes, and the evaluation that measured it. */
function SqlFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      <g className={w.pop} style={D(0)}>
        <rect x="40" y="28" width="560" height="50" rx="25" className={w.card} />
        <text x="66" y="59" className={w.ask}>
          Which tickets breached their SLA last week?
        </text>
      </g>
      <path d="M320 78 V102 M313 95 L320 102 L327 95" className={`${w.ln} ${w.draw}`} style={D(0.45)} pathLength={1} />
      <g className={w.pop} style={D(0.65)}>
        <rect x="40" y="106" width="560" height="112" rx="4" className={w.inkFill} />
      </g>
      {SQL.map((line, i) => (
        <g key={i}>
          <text x="62" y={140 + i * 28} className={w.monoW}>
            {line.map(([s, kw], k) => (
              <tspan key={k} className={kw ? w.kw : undefined}>
                {s}
              </tspan>
            ))}
          </text>
          {/* the line types itself out from under this */}
          <rect x="58" y={124 + i * 28} width="530" height="22" className={w.cover} style={D(0.95 + i * 0.6)} />
        </g>
      ))}
      <text x="40" y="252" className={w.lab}>
        100-prompt evaluation set
      </text>
      {Array.from({ length: 100 }, (_, i) => (
        <rect
          key={i}
          x={40 + (i % 25) * 22.4}
          y={262 + Math.floor(i / 25) * 22}
          width="18"
          height="16"
          rx="2"
          className={`${i < 50 ? w.inkFill : i < 80 ? w.vioFill : w.cellOff} ${w.pop}`}
          style={D(i < 50 ? 2.9 + i * 0.008 : i < 80 ? 3.4 + (i - 50) * 0.03 : 2.9)}
        />
      ))}
      <text x="40" y="372" className={w.lab}>
        ~50% before
      </text>
      <text x="600" y="372" textAnchor="end" className={w.labV}>
        ~80% after
      </text>
    </svg>
  );
}

// the knowledge map: where each node sits, and which nodes it's tied to
const MAP: [number, number][] = [
  [290, 112], [246, 70], [330, 64], [366, 112], [334, 160], [250, 158], [212, 112],
  [282, 34], [380, 40], [404, 150], [300, 196], [214, 196], [188, 60], [226, 30],
];
const TIES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1],
  [1, 7], [2, 7], [2, 8], [3, 8], [3, 9], [4, 9], [4, 10], [5, 10], [5, 11], [6, 11], [6, 12], [1, 13], [12, 13],
];
// the buttons on the product's screen the FKM goes through
const KEYS: [number, number][] = [
  [30, 140], [70, 140], [110, 140], [30, 166], [70, 166], [110, 166], [30, 192], [70, 192],
];

/** KBCC: the source code, the documentation and the Functional Knowledge Map, in one map an AI can use. */
function KbccFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      <g transform="translate(26 80) scale(1.05)">
        <g className={w.pop} style={D(0)}>
          <rect x="10" y="10" width="150" height="36" rx="3" className={w.card} />
          <path d="M26 22 l-6 6 l6 6 M40 22 l6 6 l-6 6" className={w.ln} />
          <text x="56" y="32" className={w.tS}>
            Source code
          </text>
        </g>
        <g className={w.pop} style={D(0.15)}>
          <rect x="10" y="58" width="150" height="36" rx="3" className={w.card} />
          <path d="M21 67 H35 L39 71 V85 H21 Z M24 75 H35 M24 80 H33" className={w.ln} />
          <text x="56" y="80" className={w.tS}>
            Documentation
          </text>
        </g>
        {/* the FKM: an AI going through the product, button by button */}
        <g className={w.pop} style={D(0.3)}>
          <rect x="10" y="108" width="150" height="114" rx="3" className={w.card} />
          <path d="M10 124 H160" className={w.ln} />
          <text x="18" y="120" className={w.labV}>
            FKM
          </text>
          {KEYS.map(([x0, y0], i) => (
            <g key={i} className={w.key} style={{ "--k": i } as React.CSSProperties}>
              <rect x={x0} y={y0} width="28" height="16" rx="2" />
              <path d={`M${x0 + 9} ${y0 + 8} l3.5 3.5 l6 -7`} />
            </g>
          ))}
          <g className={w.scan}>
            <path d="M0 0 L0 13 L3.6 9.6 L6.2 15.4 L8.4 14.4 L5.8 8.8 L10.4 8.6 Z" className={w.cursor} />
          </g>
        </g>
        <path d="M160 28 C 186 28, 186 74, 206 96" className={`${w.ln} ${w.draw}`} style={D(0.4)} pathLength={1} />
        <path d="M160 76 C 182 76, 188 102, 206 108" className={`${w.ln} ${w.draw}`} style={D(0.45)} pathLength={1} />
        <path d="M160 165 C 184 165, 188 130, 206 120" className={`${w.ln} ${w.draw}`} style={D(0.5)} pathLength={1} />
        {TIES.map(([a, b], i) => (
          <path
            key={i}
            d={`M${MAP[a][0]} ${MAP[a][1]} L${MAP[b][0]} ${MAP[b][1]}`}
            className={`${w.thin} ${w.draw}`}
            pathLength={1}
            style={D(0.6 + i * 0.03)}
          />
        ))}
        {MAP.map(([cx, cy], i) =>
          i === 0 ? null : (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={i < 7 ? 7 : 5}
              className={`${i < 7 ? w.vioFill : w.node} ${w.pop}`}
              style={D(0.5 + i * 0.05)}
            />
          ),
        )}
        <g className={w.pop} style={D(0.45)}>
          <circle cx={MAP[0][0]} cy={MAP[0][1]} r="24" className={w.inkFill} />
          <text x={MAP[0][0]} y={MAP[0][1] + 4.5} textAnchor="middle" className={w.hub}>
            KBCC
          </text>
        </g>
        <path d="M404 96 C 420 96, 420 56, 434 56" className={`${w.ln} ${w.draw}`} style={D(1.1)} pathLength={1} />
        <path d="M404 128 C 420 128, 420 168, 434 168" className={`${w.ln} ${w.draw}`} style={D(1.2)} pathLength={1} />
        <g className={w.pop} style={D(1.25)}>
          <rect x="434" y="34" width="130" height="44" rx="3" className={w.inkFill} />
          <text x="499" y="53" textAnchor="middle" className={w.tWS}>
            Agent tools
          </text>
          <text x="499" y="68" textAnchor="middle" className={w.labW}>
            4 MCP servers
          </text>
        </g>
        <g className={w.pop} style={D(1.4)}>
          <rect x="434" y="146" width="130" height="44" rx="3" className={w.card} />
          <text x="499" y="165" textAnchor="middle" className={w.tS}>
            Your Claude
          </text>
          <text x="499" y="180" textAnchor="middle" className={w.lab}>
            own subscription
          </text>
        </g>
      </g>
    </svg>
  );
}

const ATTACKS = ["Prompt injection", "Jailbreaks", "Scope escape", "Client-side exploits"];
const BROKEN = new Set([0, 2, 3, 5, 6, 8, 9, 11, 12, 14, 17, 18, 19, 21, 22, 24, 26, 27, 29, 31, 32, 34, 35, 37, 38]);

/** Four kinds of attack on one shipping feature; 25 of its 40 use cases broke. */
function BreakFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      {ATTACKS.map((a, i) => {
        const y = 96 + i * 62;
        return (
          <g key={a}>
            <text x="40" y={y} className={`${w.lab} ${w.pop}`} style={D(0.15 + i * 0.25)}>
              {a}
            </text>
            <path
              d={`M40 ${y + 12} H176 C 206 ${y + 12}, 206 200, 236 200`}
              className={`${w.thin} ${w.draw}`}
              style={D(0.3 + i * 0.25)}
              pathLength={1}
            />
          </g>
        );
      })}
      <g className={w.pop} style={D(0)}>
        <rect x="236" y="150" width="140" height="100" rx="4" className={w.inkFill} />
        <text x="306" y="196" textAnchor="middle" className={w.tW}>
          LLM feature
        </text>
        <text x="306" y="218" textAnchor="middle" className={w.labW}>
          Shipping
        </text>
      </g>
      <path d="M376 200 H396 M389 193 L396 200 L389 207" className={`${w.ln} ${w.draw}`} style={D(1.3)} pathLength={1} />
      {Array.from({ length: 40 }, (_, i) => {
        const x0 = 404 + (i % 8) * 28;
        const y0 = 130 + Math.floor(i / 8) * 28;
        const hit = BROKEN.has(i);
        return (
          <g key={i} className={w.pop} style={D(1.4 + i * 0.035)}>
            <rect x={x0} y={y0} width="22" height="22" rx="2" className={hit ? w.vioFill : w.cellOff} />
            {hit ? <path d={`M${x0 + 7} ${y0 + 7} l8 8 M${x0 + 15} ${y0 + 7} l-8 8`} className={w.xMark} /> : null}
          </g>
        );
      })}
      <g className={w.pop} style={D(3)}>
        <text x="404" y="306" className={w.big}>
          25 / 40
        </text>
        <text x="404" y="330" className={w.lab}>
          Broke · each reproducible
        </text>
      </g>
    </svg>
  );
}

const TOPICS: [string, number][] = [
  ["Prompting", 97],
  ["Agents", 74],
  ["Memory", 74],
  ["n8n automation", 136],
];
// each subject's box starts where the last one ended, 14 apart
const TOPIC_X = [108, 219, 307, 395];
const DEPTS = [15, 13, 12, 11, 11, 10, 10, 9, 9];

/** One programme, four subjects, about 200 people across nine departments and more. */
function PeopleFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      {TOPICS.map(([topic, wd], i) => (
        <g key={topic}>
          <g className={w.pop} style={D(i * 0.15)}>
            <rect x={TOPIC_X[i]} y="30" width={wd} height="32" rx="3" className={w.card} />
            <text x={TOPIC_X[i] + 14} y="51" className={w.labInk}>
              {topic}
            </text>
          </g>
          <path d={`M${TOPIC_X[i] + wd / 2} 62 V92`} className={`${w.thin} ${w.draw}`} style={D(0.5 + i * 0.1)} pathLength={1} />
        </g>
      ))}
      <g className={w.pop} style={D(0.8)}>
        <rect x="108" y="92" width="423" height="32" rx="3" className={w.inkFill} />
        <text x="320" y="113" textAnchor="middle" className={w.labW}>
          Enablement programme
        </text>
      </g>
      {DEPTS.map((h, c) =>
        Array.from({ length: h * 2 }, (_, i) => (
          <rect
            key={`${c}-${i}`}
            x={102 + c * 52 + (i % 2) * 11}
            y={322 - Math.floor(i / 2) * 11}
            width="8"
            height="8"
            rx="1"
            className={`${c === 0 ? w.vioFill : w.inkFill} ${w.pop}`}
            style={D(1.1 + c * 0.12 + Math.floor(i / 2) * 0.015)}
          />
        )),
      )}
      <path d="M96 340 H544" className={w.thin} />
      <text x="320" y="372" textAnchor="middle" className={w.lab}>
        ~200 people · 9+ departments
      </text>
    </svg>
  );
}

const FIELDS: [string, number][] = [
  ["Users", 120],
  ["Modules", 150],
  ["Retention", 90],
];
const ROWS: [string, number][] = [
  ["Servers", 60],
  ["CPU cores", 96],
  ["Memory", 116],
  ["Storage", 84],
];

/** Requirements in, a bill of quantities out: from about two days to about two hours, to scale. */
function BoqFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      <g className={w.pop} style={D(0)}>
        <rect x="40" y="36" width="236" height="184" rx="4" className={w.card} />
        <text x="56" y="60" className={w.labInk}>
          Requirements
        </text>
      </g>
      {FIELDS.map(([f, len], i) => (
        <g key={f}>
          <text x="56" y={88 + i * 44} className={w.lab}>
            {f}
          </text>
          <rect x="56" y={94 + i * 44} width="204" height="20" rx="2" className={w.cellOff} />
          <rect x="60" y={98 + i * 44} width={len} height="12" rx="1" className={`${w.mute} ${w.grow}`} style={D(0.3 + i * 0.2)} />
        </g>
      ))}
      <path d="M276 128 H322 M315 121 L322 128 L315 135" className={`${w.ln} ${w.draw}`} style={D(0.95)} pathLength={1} />
      <g className={w.pop} style={D(1.1)}>
        <rect x="330" y="36" width="270" height="184" rx="4" className={w.card} />
        <rect x="330" y="36" width="270" height="28" className={w.inkFill} />
        <text x="346" y="55" className={w.labW}>
          Bill of quantities
        </text>
      </g>
      {ROWS.map(([r, len], i) => (
        <g key={r}>
          <text x="346" y={92 + i * 34} className={w.lab}>
            {r}
          </text>
          <rect x="468" y={82 + i * 34} width={len} height="12" rx="1" className={`${w.vioFill} ${w.grow}`} style={D(1.3 + i * 0.15)} />
          {i < 3 && <path d={`M342 ${102 + i * 34} H588`} className={w.hair} />}
        </g>
      ))}
      <text x="40" y="262" className={w.lab}>
        Before · about 2 days
      </text>
      <rect x="40" y="272" width="560" height="18" className={`${w.inkFill} ${w.grow}`} style={D(2)} />
      <text x="40" y="322" className={w.labV}>
        After · about 2 hours
      </text>
      <rect x="40" y="332" width="23.3" height="18" className={`${w.vioFill} ${w.grow}`} style={D(2.8)} />
    </svg>
  );
}

const FLOW: [string, number, boolean][] = [
  ["Meta APIs", 90, false],
  ["n8n", 164, true],
  ["ServiceOps", 238, false],
];

/** Messages on WhatsApp become tickets in ServiceOps, with a sign-in token that renews itself. */
function TicketFig() {
  return (
    <svg viewBox="0 0 640 400" className={w.fig} aria-hidden="true">
      <g className={w.pop} style={D(0)}>
        <rect x="40" y="30" width="150" height="320" rx="20" className={w.card} />
        <path d="M96 46 H134" className={w.ln} />
      </g>
      {[112, 96, 118].map((wd, i) => (
        <g key={i} className={w.pop} style={D(0.3 + i * 0.3)}>
          <rect x="54" y={80 + i * 52} width={wd} height="38" rx="16" className={w.card} />
          <path d={`M70 ${94 + i * 52} H${40 + wd} M70 ${104 + i * 52} H${20 + wd}`} className={w.thin} />
        </g>
      ))}
      <path d="M190 150 C 214 150, 208 110, 232 110" className={`${w.ln} ${w.draw}`} style={D(1.1)} pathLength={1} />
      {/* the sign-in token that renews itself */}
      <g className={w.pop} style={D(1.3)}>
        <g className={w.spin} style={D(1.6)}>
          <path d="M258 58 a10 10 0 1 1 -9.4 -6.6" className={w.lnVio} />
          <path d="M245 48 L249 52 L254 47.5" className={w.lnVio} />
        </g>
        <text x="276" y="62" className={w.labV}>
          Token refresh · self-healing
        </text>
      </g>
      {FLOW.map(([label, y, dark], i) => (
        <g key={label}>
          {i > 0 && (
            <path
              d={`M302 ${y - 34} V${y} M295 ${y - 7} L302 ${y} L309 ${y - 7}`}
              className={`${w.ln} ${w.draw}`}
              style={D(1.3 + i * 0.3)}
              pathLength={1}
            />
          )}
          <g className={w.pop} style={D(1.2 + i * 0.3)}>
            <rect x="232" y={y} width="140" height="40" rx="3" className={dark ? w.inkFill : w.card} />
            <text x="302" y={y + 25} textAnchor="middle" className={dark ? w.tWS : w.tS}>
              {label}
            </text>
          </g>
        </g>
      ))}
      <path d="M372 258 H412 M405 251 L412 258 L405 265" className={`${w.ln} ${w.draw}`} style={D(2.1)} pathLength={1} />
      <g className={w.pop} style={D(2.2)}>
        <rect x="420" y="90" width="180" height="260" className={w.card} />
        <rect x="420" y="90" width="180" height="28" className={w.inkFill} />
        <text x="436" y="109" className={w.labW}>
          Tickets
        </text>
      </g>
      {[0, 1, 2, 3].map((k) => (
        <g key={k} className={w.pop} style={D(2.4 + k * 0.2)}>
          <rect x="432" y={130 + k * 52} width="156" height="40" rx="3" className={w.cellOff} />
          <rect x="444" y={142 + k * 52} width="90" height="6" rx="1" className={w.inkFill} />
          <rect x="444" y={154 + k * 52} width="60" height="5" rx="1" className={w.mute} />
          <rect x="566" y={144 + k * 52} width="10" height="10" rx="2" className={w.vioFill} />
        </g>
      ))}
    </svg>
  );
}

type Order = {
  no: string;
  where: string;
  title: string;
  line: string;
  result: [string, string][];
  Fig: () => React.ReactElement;
};

// in the order it happened
const ORDERS: Order[] = [
  {
    no: "WO-01",
    where: "Trionic · intern, 2024",
    title: "A local LLM, offline",
    line: "In mid-2024, as an intern, before running models locally was routine: Mistral 7B v0.3 Instruct converted to GGUF, served with Ollama and LM Studio, and packaged in Docker to run offline on Windows, Linux and WSL.",
    result: [
      ["7B", "model, offline"],
      ["3", "systems"],
    ],
    Fig: LocalFig,
  },
  {
    no: "WO-02",
    where: "Motadata · intern, 2024–25",
    title: "Text-to-SQL, from scratch",
    line: "Questions in plain English turned into SQL for the ITSM product. I built the 100-prompt evaluation set to measure it, then better schema context and few-shot examples took it from about 50% to 80%.",
    result: [
      ["50→80%", "accuracy"],
      ["100", "prompt eval set"],
    ],
    Fig: SqlFig,
  },
  {
    no: "WO-03",
    where: "Motadata · 2025–26",
    title: "KBCC, the Knowledge Base Command Center",
    line: "Motadata’s ITSM and ServiceOps products in one place an AI can use: the source code, the documentation and my Functional Knowledge Map, an AI’s walk through every screen and button. People plugged it into their own Claude, and colleagues left their own AI tools for it.",
    result: [
      ["41", "modules mapped"],
      ["8", "daily users"],
    ],
    Fig: KbccFig,
  },
  {
    no: "WO-04",
    where: "Motadata · 2025–26",
    title: "Red-teaming a shipping LLM feature",
    line: "The only adversarial tester, for about a month: prompt injection, jailbreaks, scope escape and client-side exploits. It broke in about 25 of 40 use cases, each one reproducible.",
    result: [
      ["25 / 40", "use cases broken"],
      ["1", "tester"],
    ],
    Fig: BreakFig,
  },
  {
    no: "WO-05",
    where: "Motadata · 2025–26",
    title: "An AI programme for 200 people",
    line: "A CEO-initiated enablement programme I designed for about 200 people across 9+ departments: prompting, agents, memory and n8n automation. The materials were mine; delivery was shared with a senior colleague.",
    result: [
      ["~200", "people"],
      ["9+", "departments"],
    ],
    Fig: PeopleFig,
  },
  {
    no: "WO-06",
    where: "Motadata · 2025–26",
    title: "Hardware and BOQ sizing",
    line: "A tool for Sales and Presales to size hardware for non-linear combinations of resources. Precomputed models and role-based access took an estimate from about two days to about two hours.",
    result: [
      ["2 days", "before"],
      ["2 hours", "after"],
    ],
    Fig: BoqFig,
  },
  {
    no: "WO-07",
    where: "Motadata · 2025–26",
    title: "Support tickets from WhatsApp",
    line: "Customers raise support tickets on WhatsApp, through Meta’s APIs and n8n. Hundreds of customers use it every day, and a token refresh that heals itself ended the recurring sign-in outages.",
    result: [
      ["100s", "customers a day"],
      ["Self-healing", "token refresh"],
    ],
    Fig: TicketFig,
  },
];

const count = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const root = useRef<HTMLElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  // the pinned drawing is drawn afresh each time a new piece reaches the middle of the screen
  const [arrived, setArrived] = useState(false);

  // which piece is in the middle of the screen
  useEffect(() => {
    const el = story.current;
    if (!el) return;
    const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)?.target as HTMLElement | undefined;
        if (!hit) return;
        setArrived(true);
        setAt(Number(hit.dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // on a phone each piece carries its own drawing, which plays once when it comes into view
  useEffect(() => {
    const el = story.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }),
      { threshold: 0.35 },
    );
    el.querySelectorAll("[data-inline-fig]").forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, []);

  // the project sheets stack like paper; the one underneath settles back a little
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
      const wraps = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-sheet]"));
      wraps.forEach((wrap, i) => {
        const next = wraps[i + 1];
        if (!next) return;
        gsap.to(wrap.firstElementChild, {
          scale: 0.94,
          ease: "none",
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: () => `top ${parseFloat(getComputedStyle(next).top) || 84}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    });
    return () => mm.revert();
  }, []);

  const cur = ORDERS[at];
  return (
    <section id="work" ref={root} className={x.section} aria-labelledby="work-title">
      <div className={x.head}>
        <OutlineWord text="Work" />
        <TitleBlock sheet={2} title="Work" />
        <p className={t.label} data-reveal>
          <span>02</span> <Decode text="Work" />
        </p>
        <h2 id="work-title" className={x.title}>
          <span className={x.mask} data-reveal="line">
            <span>What I shipped</span>
          </span>
        </h2>
        <p className={x.sub} data-reveal>
          Two years at Motadata and an internship at Trionic, in the order it happened: the work people used, and what
          it changed.
        </p>
      </div>

      {/* ------------------------------------------------ the work, one piece at a time */}
      <div ref={story} className={w.story}>
        <div className={w.stage} aria-hidden="true">
          <div className={w.frame}>
            <p className={w.frameBar}>
              <span>
                <b>{cur.no}</b> · {cur.where}
              </span>
              <span>
                {count(at + 1)} / {count(ORDERS.length)}
              </span>
            </p>
            <div key={arrived ? at : "rest"} className={w.frameFig} data-rest={arrived ? undefined : ""}>
              <cur.Fig />
            </div>
          </div>
        </div>

        <ol className={w.steps}>
          {ORDERS.map((o, i) => (
            <li key={o.no} className={w.step} data-step={i} data-on={i === at ? "" : undefined}>
              <div className={w.stepFig} data-inline-fig="" aria-hidden="true">
                <o.Fig />
              </div>
              <p className={w.stepNo}>
                <b>{o.no}</b> · {o.where}
              </p>
              <h3 className={w.stepTitle}>{o.title}</h3>
              <p className={w.stepLine}>{o.line}</p>
              <dl className={w.result}>
                {o.result.map(([v, l]) => (
                  <div key={l}>
                    <dd>{v}</dd>
                    <dt>{l}</dt>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      </div>

      {/* ------------------------------------------------ the projects, specced like parts */}
      <div className={x.sheetsHead}>
        <div className={x.sheetsText}>
          <h3 className={x.subTitle}>
            <span className={x.mask} data-reveal="line">
              <span>Projects</span>
            </span>
          </h3>
          <p className={x.sub} data-reveal>
            What I built, specced like parts on a datasheet.
          </p>
        </div>
        <RetrievalCloud />
      </div>

      <ol className={x.sheets}>
        {sheets.map((s, i) => (
          <li key={s.part} className={x.sheetWrap} data-sheet style={{ "--i": i } as React.CSSProperties}>
            <article className={x.sheet} aria-labelledby={`sheet-${s.part}`}>
              <header className={x.bar}>
                <Decode className={x.part} text={s.part} />
                <Decode className={x.kind} text={s.kind} ms={800} />
                <span className={x.status}>{s.status}</span>
              </header>

              <div className={x.body}>
                <div className={x.main}>
                  <h4 id={`sheet-${s.part}`} className={x.name}>
                    {s.name}
                  </h4>
                  <p className={x.meta}>
                    {s.year} · {s.role}
                  </p>
                  <p className={x.line}>{s.line}</p>
                  <div
                    className={x.flow}
                    role="img"
                    aria-label={`Block diagram: ${s.flow.map((f) => f[0]).join(", then ")}`}
                  >
                    {s.flow.map(([l, sub], k) => (
                      <Fragment key={l}>
                        {k > 0 && <span className={x.wire} aria-hidden="true" />}
                        <span className={x.block} style={{ "--k": k } as React.CSSProperties}>
                          <b>{l}</b>
                          {sub && <small>{sub}</small>}
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>

                <aside className={x.specs} aria-label={`${s.name} specifications`}>
                  <p className={x.specsHead}>Specifications</p>
                  <dl>
                    {s.specs.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {s.link && (
                    <a className={x.link} href={s.link.href} target="_blank" rel="noreferrer">
                      {s.link.label} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </aside>
              </div>

              <footer className={x.foot} aria-hidden="true">
                <span>
                  Sheet {i + 1} of {sheets.length}
                </span>
                <span>Ahmed Raza Ansari · {s.part}</span>
              </footer>
            </article>
          </li>
        ))}
      </ol>

      <p className={x.oss} data-reveal>
        <span className={x.ossTag}>Open source</span>
        {openSource.line}{" "}
        <a href={openSource.href} target="_blank" rel="noreferrer">
          {openSource.label} ↗
        </a>
      </p>
    </section>
  );
}
