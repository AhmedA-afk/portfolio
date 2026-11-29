"use client";

import { RetrievalCloud } from "./retrieval-cloud";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useEffect, useRef, useState } from "react";
import { tick } from "@/lib/sound";
import { openSource, pins, sheets } from "./expertise-data";
import x from "./expertise.module.css";
import t from "./tech.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** A logic-analyser trace for a pin: its number in binary, as a square wave. */
function wave(n: number) {
  const bits = n.toString(2).padStart(5, "0") + "10";
  let d = "";
  let x0 = 0;
  for (let r = 0; r < 4; r++) {
    for (const b of bits) {
      const y = b === "1" ? 8 : 40;
      d += d ? ` V${y} H${x0 + 20}` : `M0 ${y} H20`;
      x0 += 20;
    }
  }
  return { d, w: x0 / 4 };
}

export function Expertise() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(1);
  const pin = pins.find((p) => p.n === on)!;
  const left = pins.filter((p) => p.n <= 8);
  const right = pins.filter((p) => p.n > 8).reverse(); // DIP numbering: 9 at the bottom right, 16 at the top
  const trace = wave(on);

  // until someone touches it, the chip probes its own pins in turn, like a test bench
  const touched = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = board.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (visible && !touched.current) setOn((n) => (n % 16) + 1);
    }, 2600);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const pick = (n: number) => {
    touched.current = true;
    if (n === on) return;
    setOn(n);
    tick(0.9 + n * 0.025);
  };

  // the sheets stack like paper; the one underneath settles back a little
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
      () => {
        const wraps = Array.from(
          root.current!.querySelectorAll<HTMLElement>("[data-sheet]"),
        );
        wraps.forEach((w, i) => {
          const next = wraps[i + 1];
          if (!next) return;
          gsap.to(w.firstElementChild, {
            scale: 0.94,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: () =>
                `top ${parseFloat(getComputedStyle(next).top) || 84}px`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <section
      id="expertise"
      ref={root}
      className={x.section}
      aria-labelledby="expertise-title"
    >
      <div className={x.head}>
        <OutlineWord text="Expertise" />
        <TitleBlock sheet={2} title="Expertise" />
        <p className={t.label} data-reveal>
          <span>02</span> <Decode text="Expertise" />
        </p>
        <h2 id="expertise-title" className={x.title}>
          <span className={x.mask} data-reveal="line">
            <span>The pinout</span>
          </span>
        </h2>
        <p className={x.sub} data-reveal>
          What I work with, and where it shows up. Hover or tap a pin.
        </p>
      </div>

      {/* ------------------------------------------------ the chip */}
      <div ref={board} className={x.board} data-reveal="board">
        <div className={x.package}>
          <ul className={`${x.pins} ${x.pinsL}`}>
            {left.map((p) => (
              <PinRow key={p.n} p={p} on={on === p.n} pick={pick} />
            ))}
          </ul>
          <div className={x.ic} aria-hidden="true">
            <span className={x.notch} />
            <span className={x.dot1} />
            <span className={x.icName}>AHMED-01</span>
            <span className={x.icSub}>AI engineer</span>
            <span className={x.icFoot}>Rev 2026 · Ahmedabad, IN</span>
          </div>
          <ul className={`${x.pins} ${x.pinsR}`}>
            {right.map((p) => (
              <PinRow key={p.n} p={p} on={on === p.n} pick={pick} />
            ))}
          </ul>
        </div>

        <div className={x.scope} aria-live="polite">
          <div className={x.scopeHead}>
            <span>
              <Decode
                key={on}
                text={`Pin ${pad(pin.n)} · ${pin.name}`}
                ms={420}
              />
            </span>
            <span className={x.scopeLive}>
              <i /> probing
            </span>
          </div>
          <svg
            className={x.trace}
            viewBox={`0 0 ${trace.w * 2} 48`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path key={on} d={trace.d} />
          </svg>
          <p key={`n${on}`} className={x.scopeNote}>
            {pin.note}
          </p>
          <p className={x.scopeFoot} aria-hidden="true">
            <span>0b{pin.n.toString(2).padStart(5, "0")}</span>
            <span>{pin.n <= 8 ? "AI" : "Engineering"}</span>
          </p>
        </div>
      </div>

      {/* ------------------------------------------------ the parts */}
      <div className={x.sheetsHead}>
        <div className={x.sheetsText}>
          <h3 className={x.subTitle}>
            <span className={x.mask} data-reveal="line">
              <span>Datasheets</span>
            </span>
          </h3>
          <p className={x.sub} data-reveal>
            Selected work, specced like parts.
          </p>
        </div>
        <RetrievalCloud />
      </div>

      <ol className={x.sheets}>
        {sheets.map((s, i) => (
          <li
            key={s.part}
            className={x.sheetWrap}
            data-sheet
            style={{ "--i": i } as React.CSSProperties}
          >
            <article className={x.sheet} aria-labelledby={`sheet-${s.part}`}>
              <header className={x.bar}>
                <Decode className={x.part} text={s.part} />
                <Decode className={x.kind} text={s.kind} ms={800} />
                <span className={x.status}>
                  {s.live && <i className={t.dot} aria-hidden="true" />}
                  {s.status}
                </span>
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
                        {k > 0 && (
                          <span className={x.wire} aria-hidden="true" />
                        )}
                        <span
                          className={x.block}
                          style={{ "--k": k } as React.CSSProperties}
                        >
                          <b>{l}</b>
                          {sub && <small>{sub}</small>}
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>

                <aside
                  className={x.specs}
                  aria-label={`${s.name} specifications`}
                >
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
                    <a
                      className={x.link}
                      href={s.link.href}
                      target="_blank"
                      rel="noreferrer"
                    >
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

function PinRow({
  p,
  on,
  pick,
}: {
  p: (typeof pins)[number];
  on: boolean;
  pick: (n: number) => void;
}) {
  return (
    <li className={x.pinRow} style={{ "--n": p.n } as React.CSSProperties}>
      <button
        type="button"
        className={x.pin}
        data-on={on}
        aria-pressed={on}
        onPointerEnter={(e) => e.pointerType === "mouse" && pick(p.n)}
        onFocus={() => pick(p.n)}
        onClick={() => pick(p.n)}
      >
        <span className={x.pinName}>{p.name}</span>
        <span className={x.pinNum}>{pad(p.n)}</span>
        <span className={x.trail} aria-hidden="true" />
        <span className={x.leg} aria-hidden="true" />
      </button>
    </li>
  );
}
