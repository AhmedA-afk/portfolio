"use client";

import { RetrievalCloud } from "./retrieval-cloud";
import { AgentStack } from "./agent-stack";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useEffect, useRef } from "react";
import { openSource, sheets } from "./expertise-data";
import x from "./expertise.module.css";
import t from "./tech.module.css";

export function Expertise() {
  const root = useRef<HTMLElement>(null);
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
        <TitleBlock sheet={3} title="Expertise" />
        <p className={t.label} data-reveal>
          <span>03</span> <Decode text="Expertise" />
        </p>
        <h2 id="expertise-title" className={x.title}>
          <span className={x.mask} data-reveal="line">
            <span>The agent stack</span>
          </span>
        </h2>
        <p className={x.sub} data-reveal>
          How he builds agents, drawn as an exploded view. Point at a layer to
          lift it out and see where it shows up in his work.
        </p>
      </div>

      {/* ------------------------------------------------ the agent stack */}
      <AgentStack />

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
