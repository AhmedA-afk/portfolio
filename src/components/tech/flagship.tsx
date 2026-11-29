"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import { tick } from "@/lib/sound";
import t from "./tech.module.css";
import f from "./flagship.module.css";

// Every line here is from the ReticulOS code and site (research-reticulos.md): nothing estimated.

const SHOTS = [
  {
    src: "/reticulos/ai-mode-dark.webp",
    cap: "Ask your notes: answers that cite them",
  },
  {
    src: "/reticulos/workspace-collections-dark.webp",
    cap: "Collections: everything in one workspace",
  },
  {
    src: "/reticulos/retmd-editor-dark.webp",
    cap: "RetMD: notes written in cells",
  },
  {
    src: "/reticulos/vault-dark.webp",
    cap: "The vault: AES-256-GCM, on the device",
  },
];

const PIPE = [
  {
    k: "Drop",
    d: "Notes, PDFs page by page, pictures, audio and video: video in 2-second windows, sound in 6-second ones.",
  },
  {
    k: "Chunk",
    d: "About 512 tokens per chunk, never splitting a block, overlapping by one.",
  },
  {
    k: "Embed",
    d: "On the device: EmbeddingGemma, 768 dimensions, 4-bit, through Transformers.js and ONNX.",
  },
  {
    k: "Store",
    d: "sqlite-vec and FTS5 inside an encrypted SQLCipher database; the key stays in the OS keyring.",
  },
  {
    k: "Rank",
    d: "Reciprocal-rank fusion of vectors and BM25, plus a recency boost; cut-offs measured on real notes.",
  },
  {
    k: "Cite",
    d: "Each claim is tagged with the note it came from, like [#1]; tags that don't exist are dropped.",
  },
];

const GATES = [
  "Validate",
  "Policy",
  "Hard rules",
  "Guardian",
  "Approval",
  "Run",
  "Audit",
];

type Demo = { call: string; risk: "low" | "high"; note: string };
const DEMOS: Demo[] = [
  {
    call: 'search_notes("tax receipts 2026")',
    risk: "low",
    note: "Read-only, low risk: runs without asking.",
  },
  {
    call: "delete_notes(3)",
    risk: "high",
    note: "Can't be undone: the guardian flags it and Ret asks you first.",
  },
  {
    call: 'browser.fill_form("checkout")',
    risk: "high",
    note: "Leaves the app and acts in the world: approval required.",
  },
];

const RELEASES = [
  { when: "Mar 2026", what: "First betas" },
  { when: "Jun", what: "0.8: encryption at rest" },
  { when: "Jul", what: "0.10: ask your notes" },
  { when: "Oct", what: "0.13: the Mac app and Ret Agent" },
  { when: "Oct", what: "0.13.5: Retty" },
  { when: "Nov", what: "0.13.7: connectors and calls" },
];

/** The harness, run as a little play: a tool call walks down the gates; risky ones stop and ask you. */
function Harness() {
  const [demo, setDemo] = useState(0);
  const [gate, setGate] = useState(-1);
  const [ask, setAsk] = useState(false);
  const [verdict, setVerdict] = useState<null | "ran" | "stopped">(null);
  const [log, setLog] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const d = DEMOS[demo];

  // walk down the gates; a risky call waits at Approval for the visitor
  useEffect(() => {
    if (gate < 0 || ask || verdict) return;
    const stopAt = GATES.indexOf("Approval");
    if (d.risk === "high" && gate === stopAt) {
      const t0 = window.setTimeout(() => setAsk(true), 0);
      return () => window.clearTimeout(t0);
    }
    if (gate >= GATES.length - 1) {
      const t1 = window.setTimeout(() => {
        setVerdict("ran");
        setLog((l) => [`✓ ${d.call}: ran, logged`, ...l].slice(0, 4));
      }, 380);
      return () => window.clearTimeout(t1);
    }
    const t2 = window.setTimeout(() => {
      setGate((g) => g + 1);
      tick(0.7 + gate * 0.05);
    }, 520);
    return () => window.clearTimeout(t2);
  }, [gate, ask, verdict, d]);

  // start on sight
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setGate(0);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = (n: number) => {
    setDemo(n);
    setVerdict(null);
    setAsk(false);
    setGate(0);
  };
  const decide = (allow: boolean) => {
    setAsk(false);
    if (allow) setGate(GATES.indexOf("Run"));
    else {
      setVerdict("stopped");
      setLog((l) =>
        [`✕ ${d.call}: you said no, nothing ran`, ...l].slice(0, 4),
      );
    }
  };

  return (
    <div ref={root} className={f.harness}>
      <div className={f.harnessHead}>
        <h3 className={f.h3}>Ret Agent&apos;s harness</h3>
        <p className={f.p}>
          His own agent loop. Every tool call goes through the same pipeline,
          and anything that can&apos;t be undone stops and asks. Pick a call and
          watch it go through.
        </p>
        <div className={f.demos}>
          {DEMOS.map((x, n) => (
            <button
              key={x.call}
              type="button"
              onClick={() => run(n)}
              aria-pressed={n === demo}
            >
              <code>{x.call}</code>
            </button>
          ))}
        </div>
      </div>

      <ol className={f.gates} aria-label="The gates a tool call passes through">
        {GATES.map((g, n) => {
          const state =
            verdict === "stopped" && n >= GATES.indexOf("Approval")
              ? n === GATES.indexOf("Approval")
                ? "blocked"
                : "skipped"
              : n < gate || (n === gate && verdict === "ran")
                ? "passed"
                : n === gate
                  ? ask && g === "Approval"
                    ? "asking"
                    : g === "Guardian" && d.risk === "high"
                      ? "flagged"
                      : "here"
                  : "ahead";
          return (
            <li key={g} data-state={state}>
              <span className={f.gateDot} aria-hidden="true" />
              <span className={f.gateName}>{g}</span>
              {g === "Guardian" && n <= gate && (
                <span className={f.gateNote}>
                  {d.risk === "high" ? "risk: high" : "risk: low"}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className={f.console} aria-live="polite">
        <p className={f.call}>
          <span>tool_call</span> {d.call}
        </p>
        <p className={f.note}>{d.note}</p>
        {ask && (
          <div className={f.ask} role="group" aria-label="Approval">
            <p>
              Ret wants to run <code>{d.call}</code>. This can&apos;t be undone.
            </p>
            <div>
              <button type="button" onClick={() => decide(true)}>
                Allow once
              </button>
              <button type="button" onClick={() => decide(false)}>
                Don&apos;t
              </button>
            </div>
          </div>
        )}
        <ul className={f.log}>
          {log.map((l, i) => (
            <li key={`${l}-${i}`}>{l}</li>
          ))}
        </ul>
        <p className={f.budget}>
          Budgets: 150 steps · 30 minutes · 2M weighted tokens · loop detection
          · compaction
        </p>
      </div>
    </div>
  );
}

/**
 * The flagship. ReticulOS, the desktop knowledge app he designed, built and ships alone: the product on a screen,
 * the AI inside it as a working pipeline, the agent's harness as something you can poke, and the road so far.
 */
export function Flagship() {
  const [shot, setShot] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(-1);

  // 4.2s on each screen, counted afresh whenever it changes (a click on a thumbnail included), in step with its bar
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(
      () => setShot((n) => (n + 1) % SHOTS.length),
      4200,
    );
    return () => window.clearTimeout(id);
  }, [shot]);

  // the screen leans toward the pointer
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
    };
    const leave = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section
      id="flagship"
      className={f.section}
      aria-labelledby="flagship-title"
    >
      <div className={f.head}>
        <OutlineWord text="Flagship" />
        <TitleBlock sheet={2} title="Flagship" />
        <p className={t.label} data-reveal>
          <span>02</span> <Decode text="Flagship" />
        </p>
        <h2 id="flagship-title" className={f.title}>
          <Image
            src="/logos/reticulos.svg"
            alt=""
            width={64}
            height={64}
            className={f.mark}
          />
          <span className={f.mask} data-reveal="line">
            <span>ReticulOS</span>
          </span>
        </h2>
        <p className={f.tagline} data-reveal>
          Drop it in. Take it further.
        </p>
        <p className={f.sub} data-reveal>
          A private desktop workspace where your notes, files and AI live
          together. Save from any app, find things by describing them, and ask
          for an answer with sources or a task done in your browser and apps. He
          designed it, built it and ships it alone.
        </p>
        <p className={f.meta} data-reveal>
          <span>Founder · sole engineer</span>
          <span>Mac 0.13.7 · Windows and Linux 0.13.2</span>
          <a href="https://www.reticulos.com" target="_blank" rel="noreferrer">
            reticulos.com ↗
          </a>
        </p>
      </div>

      {/* the product, on a screen */}
      <div className={f.stageWrap} data-reveal>
        <div ref={stage} className={f.stage}>
          <div className={f.screen}>
            {SHOTS.map((s, i) => (
              <Image
                key={s.src}
                src={s.src}
                alt={i === shot ? `ReticulOS screenshot. ${s.cap}` : ""}
                fill
                sizes="(max-width: 900px) 92vw, 62vw"
                className={f.shot}
                data-on={i === shot ? "" : undefined}
                priority={i === 0}
              />
            ))}
            <span className={f.glare} aria-hidden="true" />
          </div>
        </div>
        <ol className={f.thumbs}>
          {SHOTS.map((s, i) => (
            <li key={s.src}>
              <button
                type="button"
                onClick={() => setShot(i)}
                aria-pressed={i === shot}
              >
                <span
                  className={f.thumbBar}
                  data-on={i === shot ? "" : undefined}
                />
                {s.cap}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* the AI inside, as a pipeline with a query moving through it */}
      <div className={f.pipeWrap} data-reveal>
        <h3 className={f.h3}>How the AI lives inside</h3>
        <p className={f.p}>
          Nothing leaves your machine to find your notes. A question moves
          through six steps before Ret answers, and the answer shows its work.
        </p>
        <ol className={f.pipe}>
          {PIPE.map((p, i) => (
            <li
              key={p.k}
              data-on={hover === i ? "" : undefined}
              style={{ "--i": i } as React.CSSProperties}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(-1)}
              tabIndex={0}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(-1)}
            >
              <span className={f.step}>{String(i + 1).padStart(2, "0")}</span>
              <span className={f.stepName}>{p.k}</span>
              <span className={f.stepText}>{p.d}</span>
            </li>
          ))}
          <span className={f.packet} aria-hidden="true" />
        </ol>
      </div>

      <Harness />

      <div className={f.bottom}>
        <dl className={f.numbers} data-reveal>
          <div>
            <dt>Latest release</dt>
            <dd>0.13.7</dd>
          </div>
          <div>
            <dt>Lines of source, Mac app</dt>
            <dd>~100k</dd>
          </div>
          <div>
            <dt>Labelled checks</dt>
            <dd>~3,000</dd>
          </div>
          <div>
            <dt>Audited note tools</dt>
            <dd>12</dd>
          </div>
          <div>
            <dt>Platforms</dt>
            <dd>3</dd>
          </div>
          <div>
            <dt>Engineers</dt>
            <dd>1</dd>
          </div>
        </dl>

        <ol className={f.releases} data-reveal>
          {RELEASES.map((r) => (
            <li key={r.what}>
              <span>{r.when}</span>
              {r.what}
            </li>
          ))}
        </ol>

        <figure className={f.retty} data-reveal>
          <span className={f.rettyArt} aria-hidden="true">
            <Image
              src="/reticulos/retty-hello.svg"
              alt=""
              width={160}
              height={173}
              className={f.rettyA}
            />
            <Image
              src="/reticulos/retty-juggle.svg"
              alt=""
              width={160}
              height={173}
              className={f.rettyB}
            />
          </span>
          <figcaption>
            <strong>Retty</strong>, the app&apos;s octopus. Eight arms. Always
            nine things. (Zenbot&apos;s cousin, it insists.)
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
