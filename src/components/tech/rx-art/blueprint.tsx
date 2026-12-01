"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { chars, useLoop } from "./use-loop";
import a from "./rx-art.module.css";

/**
 * ReticulOS, drawn as an engineering drawing on this sheet: where things come from (each with the way it really gets
 * in), the ReticulOS window, and what happens annotated like a blueprint. On a loop: one thing is saved and lands in
 * the window, a question types itself, and the answer comes back pointing at the note it came from. Without motion it
 * shows the first of those, finished.
 */

type Icon = "pdf" | "voice" | "text" | "photo" | "note" | "link";

// what gets saved on each turn of the loop, from source i, and what's asked of it
const LOOP: { icon: Icon; title: string; meta: string; q: string; a: string }[] = [
  { icon: "pdf", title: "Lease.pdf", meta: "PDF · 12 pages", q: "When is rent due?", a: "The 1st of each month (page 4)." },
  { icon: "voice", title: "Lecture, week 3", meta: "Recording · 52:10", q: "Where does she explain photosynthesis?", a: "At 18:36 in the recording." },
  { icon: "text", title: "Kyoto in autumn", meta: "Text · from a web page", q: "When do the maples peak?", a: "In late November." },
  { icon: "photo", title: "Tōfuku-ji, November", meta: "Picture · from the screen", q: "The picture with the red maples", a: "This one, from Tōfuku-ji." },
];

// what's already in the window before any of that
const BASE: { icon: Icon; title: string; meta: string }[] = [
  { icon: "note", title: "Packing list", meta: "Note · 3 to-dos" },
  { icon: "link", title: "Dal tadka", meta: "Link · 23 Oct" },
  { icon: "note", title: "Flat viewing, Saturday", meta: "Note · 2 Nov" },
];

const SLOT = (n: number) => 236 + n * 64;

/**
 * One drawing, two arrangements. Everything is drawn once, in the wide arrangement's coordinates; the narrow one (for
 * phones) moves the sources into a 2×2 grid above the window and puts the callouts under it, so the lettering stays
 * readable instead of the whole sheet shrinking.
 */
type Pt = { x: number; y: number };
type Layout = {
  key: "w" | "n";
  viewBox: string;
  /** how far each source's drawing moves from where it's drawn */
  src: Pt[];
  /** the dashed way from each source into the window, in the sheet's coordinates */
  flow: string[];
  /** how far the window moves from where it's drawn */
  win: Pt;
  save: Pt;
  ask: Pt;
  answer: Pt;
  kept: Pt;
  /** the gap from a callout's label to the lines under it */
  lh: number;
};

// each source's right edge and middle, where its way into the window starts (wide)
const OUT = [
  { x: 162, y: 107 },
  { x: 262, y: 222 },
  { x: 262, y: 333 },
  { x: 222, y: 462 },
];

const WIDE: Layout = {
  key: "w",
  viewBox: "40 0 1120 612",
  src: [0, 1, 2, 3].map(() => ({ x: 0, y: 0 })),
  flow: OUT.map((s) => `M${s.x + 4} ${s.y} C ${s.x + 84} ${s.y}, 322 264, 398 264`),
  win: { x: 0, y: 0 },
  save: { x: 40, y: 24 },
  ask: { x: 906, y: 130 },
  answer: { x: 906, y: 190 },
  kept: { x: 906, y: 384 },
  lh: 18,
};

// the sources two by two (each row's labels on one line), their lines running down the gutter between the columns
// side by side, like conduits, into the top of the window
const NARROW: Layout = {
  key: "n",
  viewBox: "0 0 480 1140",
  src: [
    { x: -40, y: 4 },
    { x: 218, y: -92 },
    { x: -40, y: -72 },
    { x: 218, y: -196 },
  ],
  flow: [
    "M126 111 C 190 111, 237 118, 237 150 V 352",
    "M254 130 C 246 130, 243 136, 243 150 V 352",
    "M226 261 C 229 261, 231 264, 231 272 V 352",
    "M254 266 C 251 266, 249 269, 249 277 V 352",
  ],
  win: { x: -388, y: 320 },
  save: { x: 0, y: 16 },
  ask: { x: 0, y: 916 },
  answer: { x: 0, y: 978 },
  kept: { x: 0, y: 1040 },
  lh: 22,
};

const mv = (p: Pt) => `translate(${p.x} ${p.y})`;

function Glyph({ kind, x, y }: { kind: Icon; x: number; y: number }) {
  // small drawings inside a card's 32×32 icon box
  const t = `translate(${x} ${y})`;
  switch (kind) {
    case "pdf":
      return (
        <g transform={t} className={a.ln}>
          <path d="M9 5 H20 L25 10 V27 H9 Z" />
          <path d="M20 5 V10 H25 M12 15 H22 M12 19 H18" className={a.thin} />
          <rect x="6" y="20" width="14" height="7" rx="1" className={a.pdfFill} />
        </g>
      );
    case "voice":
      return (
        <g transform={t} className={a.ln}>
          <circle cx="6" cy="16" r="3" className={a.recDot} />
          <path d="M12 12 V20 M16 8 V24 M20 11 V21 M24 7 V25 M28 13 V19" />
        </g>
      );
    case "text":
      return (
        <g transform={t} className={a.ln}>
          <rect x="5" y="7" width="22" height="18" rx="2" />
          <path d="M5 12 H27 M9 17 H23 M9 21 H18" className={a.thin} />
        </g>
      );
    case "photo":
      return (
        <g transform={t} className={a.ln}>
          <rect x="5" y="7" width="22" height="18" rx="2" />
          <path d="M7 23 L13 15 L18 20 L21 17 L25 23" className={a.thin} />
          <circle cx="21" cy="12" r="2" className={a.thin} />
        </g>
      );
    case "link":
      return (
        <g transform={t} className={a.ln}>
          <path d="M14.5 19.5 l-2.6 2.6 a3.9 3.9 0 0 1 -5.5 -5.5 l3.6 -3.6 a3.9 3.9 0 0 1 5.5 0" />
          <path d="M17.5 12.5 l2.6 -2.6 a3.9 3.9 0 0 1 5.5 5.5 l-3.6 3.6 a3.9 3.9 0 0 1 -5.5 0" />
        </g>
      );
    default:
      return (
        <g transform={t} className={a.ln}>
          <rect x="8" y="9" width="5" height="5" rx="1" className={a.thin} />
          <rect x="8" y="18" width="5" height="5" rx="1" className={a.thin} />
          <path d="M16 11.5 H25 M16 20.5 H23" className={a.thin} />
        </g>
      );
  }
}

function Card({ id, icon, title, meta, slot, hidden, lit }: { id: string; icon: Icon; title: string; meta: string; slot: number; hidden?: boolean; lit?: boolean }) {
  return (
    <g data-card={id} transform={`translate(0 ${SLOT(slot)})`} opacity={hidden ? 0 : 1} data-on={lit ? "" : undefined}>
      <rect x="420" y="0" width="400" height="56" rx="7" className={`${a.ln} ${a.card}`} />
      <rect x="432" y="12" width="32" height="32" rx="5" className={`${a.ln} ${a.thin}`} />
      <Glyph kind={icon} x={432} y={12} />
      <text x="478" y="25" className={a.cardTitle}>
        {title}
      </text>
      <text x="478" y="43" className={a.cardMeta}>
        {meta}
      </text>
    </g>
  );
}

/** keys drawn as caps, right-aligned to x = 262 on a source's label line */
function Keys({ keys, y }: { keys: string[]; y: number }) {
  const x0 = 262 - keys.length * 24 + 4;
  return (
    <g>
      {keys.map((k, i) => (
        <g key={k} data-cap transform={`translate(${x0 + i * 24} ${y})`}>
          <rect x="0" y="0" width="20" height="20" rx="4" className={`${a.ln} ${a.card}`} />
          <text x="10" y="14.5" textAnchor="middle" className={a.key}>
            {k}
          </text>
        </g>
      ))}
    </g>
  );
}

/** a button drawn the same way, for what isn't a shortcut */
function Button({ label, glyph, y, w }: { label: string; glyph: "plus" | "mic"; y: number; w: number }) {
  return (
    <g data-cap transform={`translate(${262 - w} ${y})`}>
      <rect x="0" y="0" width={w} height="20" rx="4" className={`${a.ln} ${a.card}`} />
      {glyph === "plus" ? (
        <path d="M8 10 H16 M12 6 V14" className={a.ln} />
      ) : (
        <path d="M12 4.5 a2.4 2.4 0 0 1 2.4 2.4 V10 a2.4 2.4 0 0 1 -4.8 0 V6.9 a2.4 2.4 0 0 1 2.4 -2.4 Z M8.2 9.6 a3.8 3.8 0 0 0 7.6 0 M12 13.4 V15.6" className={`${a.ln} ${a.thin}`} />
      )}
      <text x="22" y="14" className={a.trig}>
        {label}
      </text>
    </g>
  );
}

/** a callout: its number and name, the lines under it, and in the wide arrangement a leader to what it's about */
function Callout({ id, at, lh, title, lines, leader, wide }: { id: string; at: Pt; lh: number; title: string; lines: string[]; leader?: number; wide: boolean }) {
  return (
    <g data-call={id} className={a.call}>
      <rect
        className={a.callHl}
        x={at.x - 7}
        y={at.y - (wide ? 14 : 18)}
        width={title.length * (wide ? 8.3 : 10.5) + 12}
        height={wide ? 20 : 25}
      />
      {leader !== undefined && (
        <>
          <path d={`M898 ${leader} H862`} className={`${a.ln} ${a.thin}`} />
          <circle cx="860" cy={leader} r="2.5" className={a.inkFill} />
        </>
      )}
      <text x={at.x} y={at.y} className={a.label}>
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={l} x={at.x} y={at.y + lh * (i + 1)} className={a.sub}>
          {l}
        </text>
      ))}
    </g>
  );
}

function Drawing({ L }: { L: Layout }) {
  const root = useRef<SVGSVGElement>(null);
  const wide = L.key === "w";
  const clip = `rx-stack-clip-${L.key}`;

  useLoop(root, (tl, q) => {
    gsap.registerPlugin(MotionPathPlugin);
    const srcs = q("[data-src]");
    const flows = q("[data-flow]") as SVGPathElement[];
    const cards = LOOP.map((_, i) => q(`[data-card="c${i}"]`)[0]);
    const base = BASE.map((_, i) => q(`[data-card="b${i}"]`)[0]);
    const qs = q("[data-q]");
    const ans = q("[data-a]");
    const answer = q("[data-answer]")[0];
    const ph = q("[data-ph]")[0];
    const packet = q("[data-packet]")[0];
    const cite = q("[data-cite]")[0] as SVGPathElement;
    const chip = q("[data-chip]")[0];
    const send = q("[data-send]")[0];
    const mouse = q("[data-mouse]")[0];
    const field = q("[data-field]")[0];
    const [cSave, cAsk, cAnswer, cKept] = ["save", "ask", "answer", "kept"].map((k) => q(`[data-call="${k}"]`)[0]);
    const len = cite.getTotalLength();
    const on = (els: Element[], v: boolean) => els.forEach((e) => (v ? e.setAttribute("data-on", "") : e.removeAttribute("data-on")));
    // one step lit at a time: 01 save, 02 ask, 03 answer, 04 kept
    const calls = [cSave, cAsk, cAnswer, cKept];
    const step = (c: Element | null) => {
      on(calls, false);
      if (c) on([c], true);
    };

    // the start: what was already saved, nothing asked
    tl.set(cards, { autoAlpha: 0, y: SLOT(0) }, 0)
      .set(base, { y: (k: number) => SLOT(k) }, 0)
      .set(qs, { autoAlpha: 0 }, 0)
      .set(q("[data-q] tspan"), { opacity: 0 }, 0)
      .set(ans, { autoAlpha: 0 }, 0)
      .set(answer, { scaleY: 0, transformOrigin: "50% 0%" }, 0)
      .set(chip, { autoAlpha: 0 }, 0)
      // hidden as well as undrawn: a round cap leaves a dot where an undrawn line starts
      .set(cite, { strokeDasharray: len, strokeDashoffset: len, autoAlpha: 0 }, 0)
      .set(ph, { autoAlpha: 1 }, 0)
      .set(packet, { autoAlpha: 0 }, 0)
      .set(mouse, { autoAlpha: 0, x: 700, y: 320, scale: 1 }, 0)
      .call(() => on([...srcs, ...cards, ...calls, field], false), [], 0);

    LOOP.forEach((_, i) => {
      const at = `L${i}`;
      tl.addLabel(at, i === 0 ? 0.4 : "+=0.5");
      // 1. save: the source lights up with the way it gets in, which is pressed, and it travels into the window
      tl.call(
        () => {
          on(srcs, false);
          on([srcs[i]], true);
          step(cSave);
        },
        [],
        at,
      )
        .to(srcs[i].querySelectorAll("[data-cap]"), { y: "+=2", duration: 0.08, stagger: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" }, `${at}+=0.35`)
        .set(packet, { autoAlpha: 1 }, `${at}+=0.7`)
        .to(
          packet,
          { duration: 1.05, ease: "power2.inOut", motionPath: { path: flows[i], align: flows[i], alignOrigin: [0.5, 0.5] } },
          `${at}+=0.7`,
        );
      // the stack makes room: everything already there moves down a slot, and the new one lands on top
      const before = [...cards.slice(0, i).reverse(), ...base];
      tl.to(before, { y: (k: number) => SLOT(k + 1), duration: 0.45, ease: "power3.inOut" }, `${at}+=1.5`)
        .set(packet, { autoAlpha: 0 }, `${at}+=1.75`)
        .fromTo(cards[i], { autoAlpha: 0, y: SLOT(0) - 10 }, { autoAlpha: 1, y: SLOT(0), duration: 0.4 }, `${at}+=1.75`);
      // 2. ask: this is the visitor's part, so a pointer does it: it goes to the box, clicks, the question is typed,
      // and it presses send
      tl.call(
        () => {
          on(srcs, false);
          step(cAsk);
        },
        [],
        "+=0.3",
      )
        .set(mouse, { autoAlpha: 1, x: 700, y: 330 }, "<")
        .to(mouse, { x: 560, y: 140, duration: 0.75, ease: "power2.inOut" })
        .to(mouse, { scale: 0.82, transformOrigin: "0% 0%", duration: 0.08 })
        .to(mouse, { scale: 1, duration: 0.14 })
        .call(() => on([field], true), [], "<")
        .to(ph, { autoAlpha: 0, duration: 0.1 }, "<")
        .set(qs[i], { autoAlpha: 1 }, "<")
        .to(qs[i].querySelectorAll("tspan"), { opacity: 1, duration: 0.01, stagger: 0.042, ease: "none" })
        .to(mouse, { x: 800, y: 138, duration: 0.45, ease: "power2.inOut" }, "+=0.1")
        .to(mouse, { scale: 0.82, duration: 0.08 })
        .to(send, { scale: 0.86, transformOrigin: "50% 50%", duration: 0.08 }, "<")
        .to(mouse, { scale: 1, duration: 0.14 })
        .to(send, { scale: 1, duration: 0.15 }, "<")
        .to(mouse, { autoAlpha: 0, x: 830, y: 170, duration: 0.3 });
      // 3. answer: it opens, and its citation points at the note it came from
      tl.call(() => step(cAnswer), [], "-=0.2")
        .to(answer, { scaleY: 1, duration: 0.4, ease: "power3.inOut" }, "<")
        .fromTo(ans[i], { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.1")
        .to(chip, { autoAlpha: 1, duration: 0.25 }, "-=0.15")
        .set(cite, { autoAlpha: 1 })
        .to(cite, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" })
        .call(() => on([cards[i]], true))
        .to({}, { duration: 1.1 })
        // 4. kept: and it's all still there, on your computer
        .call(() => step(cKept))
        .to({}, { duration: 1.5 });
      // clear for the next one
      tl.to([ans[i], qs[i], chip], { autoAlpha: 0, duration: 0.3 })
        .to(cite, { strokeDashoffset: len, duration: 0.3 }, "<")
        .to(answer, { scaleY: 0, duration: 0.35, ease: "power3.inOut" }, "<")
        .set(cite, { autoAlpha: 0 })
        .set(qs[i].querySelectorAll("tspan"), { opacity: 0 })
        .to(ph, { autoAlpha: 1, duration: 0.2 })
        .call(() => on([cards[i], field], false));
    });
    // put everything back for the next round
    tl.to(cards, { autoAlpha: 0, duration: 0.4 }, "+=0.3").to(base, { y: (k: number) => SLOT(k), duration: 0.5, ease: "power3.inOut" });
  });

  return (
    <svg
      ref={root}
      className={`${a.blueprint} ${wide ? a.bpWide : a.bpNarrow}`}
      viewBox={L.viewBox}
      role="img"
      aria-label="Diagram of ReticulOS. Things come in four ways: a PDF from the + menu, a lecture with Record, text selected on a web page with Control Option S, and a part of the screen with Control Option 4. Each lands in the ReticulOS window. You ask a question in your own words, and the answer comes back with a link to the note it came from. Everything is kept encrypted on your computer."
    >
      {/* ---------------- where things come from, and how each gets in */}
      <Callout id="save" wide={wide} at={L.save} lh={L.lh} title="01 Save" lines={["Shortcuts from any app, the + menu, or Record."]} />

      <g data-src="0" className={a.src} data-on="">
        <path data-flow d={L.flow[0]} className={a.flow} />
        <g transform={mv(L.src[0])}>
          <path d="M40 62 H140 L162 84 V152 H40 Z" className={`${a.ln} ${a.card}`} />
          <path d="M140 62 V84 H162" className={a.ln} />
          <path d="M54 96 H146 M54 108 H146 M54 120 H130 M54 132 H140" className={`${a.ln} ${a.thin} ${a.faint}`} />
          <rect x="120" y="134" width="34" height="13" className={a.pdfFill} />
          <text x="125" y="144.5" className={a.tag}>
            PDF
          </text>
          <text x="40" y="172" className={a.label}>
            Lease.pdf
          </text>
          <Button label="Add PDFs" glyph="plus" y={157} w={84} />
        </g>
      </g>

      <g data-src="1" className={a.src}>
        <path data-flow d={L.flow[1]} className={a.flow} />
        <g transform={mv(L.src[1])}>
          <rect x="40" y="196" width="222" height="52" rx="26" className={`${a.ln} ${a.card}`} />
          {/* recording: the red dot */}
          <circle cx="66" cy="222" r="12" className={a.recRing} />
          <circle cx="66" cy="222" r="7" className={a.recDot} />
          {Array.from({ length: 24 }, (_, k) => {
            const h = 5 + Math.round(Math.abs(Math.sin(k * 1.3) * 12) + ((k * 7) % 5));
            return <line key={k} x1={92 + k * 6.5} x2={92 + k * 6.5} y1={222 - h} y2={222 + h} className={`${a.ln} ${a.thin}`} />;
          })}
          <text x="40" y="268" className={a.label}>
            Lecture
          </text>
          <Button label="Record" glyph="mic" y={253} w={72} />
        </g>
      </g>

      <g data-src="2" className={a.src}>
        <path data-flow d={L.flow[2]} className={a.flow} />
        <g transform={mv(L.src[2])}>
          <rect x="40" y="290" width="222" height="86" rx="5" className={`${a.ln} ${a.card}`} />
          {/* a browser: its three window buttons, a tab, the address bar */}
          <circle cx="49" cy="298" r="2.6" className={a.tlRed} />
          <circle cx="57" cy="298" r="2.6" className={a.tlAmber} />
          <circle cx="65" cy="298" r="2.6" className={a.tlGreen} />
          <path d="M74 306 V298 a3 3 0 0 1 3 -3 H124 a3 3 0 0 1 3 3 V306" className={`${a.ln} ${a.thin}`} />
          <path d="M82 301 H116" className={`${a.ln} ${a.thin} ${a.faint}`} />
          <rect x="134" y="296" width="118" height="7" rx="3.5" className={`${a.ln} ${a.thin}`} />
          <path d="M40 306 H262" className={a.ln} />
          <rect x="52" y="316" width="62" height="48" className={`${a.ln} ${a.thin} ${a.hatch}`} />
          {/* the text you select */}
          <path d="M121 329 H241 V339 H245 V349 H215 V359 H121 Z" className={a.sel} />
          <path d="M124 320 H246" className={a.ln} strokeWidth="3" />
          <path d="M124 334 H238 M124 344 H242 M124 354 H212" className={`${a.ln} ${a.thin} ${a.faint}`} />
          <text x="40" y="398" className={a.label}>
            Web page
          </text>
          <Keys keys={["⌃", "⌥", "S"]} y={383} />
        </g>
      </g>

      <g data-src="3" className={a.src}>
        <path data-flow d={L.flow[3]} className={a.flow} />
        <g transform={mv(L.src[3])}>
          {/* a picture: sky, sun, hills */}
          <rect x="40" y="422" width="182" height="80" className={a.sky} />
          <circle cx="186" cy="442" r="9" className={a.sun} />
          <path d="M112 502 L152 468 L170 480 L222 446 V502 Z" className={a.hillBack} />
          <path d="M40 502 L92 448 L120 474 L138 458 L190 502 Z" className={a.hill} />
          <rect x="40" y="422" width="182" height="80" className={a.ln} />
          {/* the part of the screen you drag out */}
          <g className={a.area}>
            <rect x="82" y="432" width="116" height="62" />
            <path d="M80 430 h5 v5 h-5 Z M195 430 h5 v5 h-5 Z M80 491 h5 v5 h-5 Z M195 491 h5 v5 h-5 Z" className={a.handle} />
          </g>
          <text x="40" y="522" className={a.label}>
            Screen
          </text>
          <Keys keys={["⌃", "⌥", "4"]} y={507} />
        </g>
      </g>

      {/* ---------------- the window */}
      <g transform={mv(L.win)}>
        {/* its depth, drawn obliquely and hatched */}
        <path d="M840 50 L856 66 V546 L840 530 Z" className={`${a.ln} ${a.hatch}`} />
        <path d="M400 530 H840 L856 546 H416 Z" className={`${a.ln} ${a.hatch}`} />
        <rect x="400" y="50" width="440" height="480" className={`${a.ln} ${a.windowFill}`} />
        <path d="M400 96 H840" className={a.ln} />
        <image href="/logos/reticulos.svg" x="416" y="61" width="24" height="24" />
        <text x="450" y="79" className={a.appName}>
          ReticulOS
        </text>
        <rect x="746" y="62" width="78" height="22" rx="4" className={`${a.ln} ${a.thin}`} />
        <text x="758" y="77.5" className={a.cardMeta}>
          Home
        </text>
        <path d="M806 71 L810 75 L814 71" className={`${a.ln} ${a.thin}`} />

        {/* the ask field */}
        <rect data-field x="420" y="112" width="400" height="44" rx="7" className={`${a.ln} ${a.card} ${a.field}`} />
        <text data-ph x="436" y="139" className={a.placeholder} opacity="0">
          Ask anything…
        </text>
        {LOOP.map((Q, i) => (
          <text key={i} data-q={i} x="436" y="139" className={a.question} opacity={i === 0 ? 1 : 0}>
            {chars(Q.q)}
          </text>
        ))}
        <g data-send>
          <rect x="782" y="118" width="32" height="32" rx="6" className={a.inkFill} />
          <path d="M798 141 V127 M792 132 L798 126 L804 132" className={a.send} />
        </g>

        {/* the answer, and its citation pointing down at the note it came from */}
        <g data-answer>
          {/* Ret's answer, in its own colour so it reads as the reply */}
          <rect x="420" y="166" width="400" height="56" rx="7" className={a.answerBox} />
          <text x="436" y="184" className={a.answerBy}>
            Ret
          </text>
          {LOOP.map((Q, i) => (
            <text key={i} data-a={i} x="436" y="207" className={a.answerText} opacity={i === 0 ? 1 : 0}>
              {Q.a}
            </text>
          ))}
          <g data-chip>
            <rect x="772" y="183" width="36" height="22" rx="5" className={a.chipW} />
            <text x="790" y="198.5" textAnchor="middle" className={a.chipTextVio}>
              #1
            </text>
          </g>
        </g>
        <path data-cite d="M790 206 C 790 220, 800 224, 800 236" className={a.cite} />

        {/* what's been saved, newest on top */}
        <g clipPath={`url(#${clip})`}>
          {BASE.map((B, i) => (
            <Card key={`b${i}`} id={`b${i}`} icon={B.icon} title={B.title} meta={B.meta} slot={i + 1} />
          ))}
          {LOOP.map((Q, i) => (
            <Card key={`c${i}`} id={`c${i}`} icon={Q.icon} title={Q.title} meta={Q.meta} slot={0} hidden={i > 0} lit={i === 0} />
          ))}
        </g>
        <defs>
          <clipPath id={clip}>
            <rect x="410" y="230" width="420" height="292" />
          </clipPath>
        </defs>

        {/* the visitor's pointer, for the part they'd do */}
        <g data-mouse opacity="0" transform="translate(700 320)">
          <path d="M0 0 L0 20 L5.5 15 L9.5 23.5 L13 22 L9 13.5 L16 13 Z" className={a.pointer} />
        </g>
      </g>

      {/* the thing in flight */}
      <g data-packet opacity="0">
        <rect x="-28" y="-18" width="56" height="36" rx="5" className={`${a.ln} ${a.card}`} />
        <path d="M-18 -6 H14 M-18 2 H18 M-18 10 H6" className={`${a.ln} ${a.thin}`} />
      </g>

      {/* ---------------- the callouts */}
      <Callout id="ask" wide={wide} at={L.ask} lh={L.lh} title="02 Ask" lines={["In your own words."]} leader={wide ? 134 : undefined} />
      <Callout id="answer" wide={wide} at={L.answer} lh={L.lh} title="03 Answer" lines={["With a link to the note it came from."]} leader={wide ? 194 : undefined} />
      <Callout
        id="kept"
        wide={wide}
        at={L.kept}
        lh={L.lh}
        title="04 Kept"
        lines={["Notes, links, pictures, PDFs, recordings.", "Encrypted, on your computer."]}
        leader={wide ? 388 : undefined}
      />

      {wide ? (
        <>
          {/* a dimension line under it all */}
          <path d="M400 566 V584 M856 566 V584 M400 576 H856" className={`${a.ln} ${a.thin}`} />
          <path d="M400 576 l8 -4 v8 Z M856 576 l-8 -4 v8 Z" className={a.inkFill} />
          <text x="628" y="600" textAnchor="middle" className={a.label}>
            One small window, on top of everything
          </text>
          <text x="40" y="600" className={a.figure}>
            Keys shown for a Mac; Ctrl+Shift on Windows and Linux
          </text>
          <text x="1160" y="600" textAnchor="end" className={a.figure}>
            Fig. 1 · Save, ask, answer
          </text>
        </>
      ) : (
        <>
          <text x="0" y="1112" className={a.figure}>
            Keys shown for a Mac; Ctrl+Shift on Windows and Linux
          </text>
          <text x="0" y="1132" className={a.figure}>
            Fig. 1 · Save, ask, answer
          </text>
        </>
      )}
    </svg>
  );
}

/** The drawing, arranged for the screen it's on (only the one showing runs). */
export function RxBlueprint() {
  return (
    <>
      <Drawing L={WIDE} />
      <Drawing L={NARROW} />
    </>
  );
}
