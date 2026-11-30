"use client";

import { useEffect, useRef, useState } from "react";
import { tick } from "@/lib/sound";
import a from "./agent-stack.module.css";

// How I build agents, layer by layer, top (where a request comes in) to bottom (how it's judged).
// Each "where" is real work, from my repositories and résumé.
const LAYERS = [
  {
    k: "Interfaces",
    sum: "Where a request comes in.",
    bits: [
      "Chat with citations",
      "Voice calls on Gemini Live",
      "Browser and desktop control",
      "MCP clients: Claude Code, Cursor, Codex",
    ],
    where:
      "ReticulOS: Ret Agent works in the browser and on the desktop, through Accessibility, UI Automation and AT-SPI.",
  },
  {
    k: "Harness",
    sum: "The loop, and the rules every tool call obeys.",
    bits: [
      "Policy and hard rules",
      "A guardian that scores risk",
      "Approval for anything irreversible",
      "Audit log and transcript",
      "Budgets, compaction, stuck detection",
    ],
    where:
      'ReticulOS\'s own harness: "our own agent loop over single model steps", with 300+ checks on the core.',
  },
  {
    k: "Tools",
    sum: "What the agent can touch, and how.",
    bits: [
      "MCP servers I wrote",
      "12 audited note tools",
      "Skills (SKILL.md packs)",
      "A sandboxed code mode",
      "BM25 tool search",
    ],
    where:
      "A four-server MCP layer in production at Motadata; a secured local MCP server in ReticulOS; an open-source one over US water data.",
  },
  {
    k: "Memory",
    sum: "What it knows, and how it finds it.",
    bits: [
      "Hybrid retrieval: vectors + full text",
      "Reciprocal-rank fusion",
      "On-device embeddings",
      "Citations it can't fake",
      "Truth maintenance over long history",
    ],
    where:
      "~8,500 chunks across 41 modules at Motadata; Atrium, a memory system over ~750k tokens of history.",
  },
  {
    k: "Models",
    sum: "Picked per job, not per hype cycle.",
    bits: [
      "Gemini, Claude, GPT: bring your own key",
      "Local models through Ollama",
      "Mistral 7B to GGUF, offline",
      "Jev for fast typed decisions",
    ],
    where:
      "Relay puts one decision through rules, an LLM and Jev side by side, with latency and cost for each.",
  },
  {
    k: "Evals",
    sum: "How I know it works, before anyone else has to find out.",
    bits: [
      "Retrieval: hit@k and MRR",
      "Agent benchmarks, cost per task",
      "A 100-prompt Text-to-SQL set",
      "Red teaming",
      "Brier-score backtests",
    ],
    where:
      "Text-to-SQL from ~50% to 80% on my own eval set; failures found in ~25 of 40 use cases as the sole red-teamer.",
  },
];

/**
 * The agent stack as an exploded view, the technical drawing that pulls an assembly apart so you can see how it
 * goes together. Point at a layer (or tab to it) and it lifts out; the callout on the right says what's in it and
 * where it shows up in his work. A request drops through the layers every few seconds.
 */
export function AgentStack() {
  const [on, setOn] = useState(1);
  const touched = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  // until someone picks one, the layers take turns
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const id = window.setInterval(() => {
      if (visible && !touched.current) setOn((n) => (n + 1) % LAYERS.length);
    }, 3200);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);

  // the assembly comes apart as it scrolls into view: plates start stacked flat and separate into the exploded view
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let raf = 0;
    let shown = "";
    let near = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      const v = (1 - Math.pow(1 - p, 3)).toFixed(3);
      if (v !== shown) el.style.setProperty("--explode", (shown = v));
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      update();
    });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const pick = (n: number) => {
    touched.current = true;
    if (n !== on) tick(0.7 + n * 0.08);
    setOn(n);
  };
  const L = LAYERS[on];

  return (
    <div ref={root} className={a.wrap} data-reveal>
      <div ref={scene} className={a.scene} aria-hidden="true">
        <div className={a.stack} data-on={on}>
          {LAYERS.map((l, i) => (
            <div
              key={l.k}
              className={a.plate}
              data-on={i === on ? "" : undefined}
              style={{ "--i": LAYERS.length - 1 - i } as React.CSSProperties}
            >
              <span className={a.plateNum}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={a.plateName}>{l.k}</span>
            </div>
          ))}
          {/* Pointer targets: invisible copies of the plates at their resting height. The picked plate lifts, and a
              lifting plate slides out from under the pointer onto its neighbour, so hit-testing the visible plates
              made two overlapping ones trade places every frame. These never move when one is picked. */}
          {LAYERS.map((l, i) => (
            <div
              key={`${l.k}-hit`}
              className={a.hit}
              style={{ "--i": LAYERS.length - 1 - i } as React.CSSProperties}
              onPointerEnter={() => pick(i)}
            />
          ))}
          <span className={a.signal} />
        </div>
      </div>

      <div className={a.callouts}>
        <ol className={a.list} aria-label="Layers of the agent stack">
          {LAYERS.map((l, i) => (
            <li key={l.k}>
              <button
                type="button"
                aria-pressed={i === on}
                onClick={() => pick(i)}
                onFocus={() => pick(i)}
              >
                <span className={a.num}>{String(i + 1).padStart(2, "0")}</span>
                <span className={a.name}>{l.k}</span>
                <span className={a.sum}>{l.sum}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={a.detail} aria-live="polite" key={L.k}>
          <ul className={a.bits}>
            {L.bits.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className={a.where}>
            <span>In my work</span>
            {L.where}
          </p>
        </div>
      </div>
    </div>
  );
}
