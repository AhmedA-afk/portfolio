"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import { RxBlueprint } from "./rx-art/blueprint";
import { RxDetails } from "./rx-art/details";
import { RxDefs } from "./rx-art/defs";
import t from "./tech.module.css";
import f from "./flagship.module.css";

// Every line here is from the ReticulOS code and site (research-reticulos.md): nothing estimated.

// the drawing's revision block, newest first, as a real sheet keeps it
const REVISIONS = [
  { rev: "0.13.7", date: "Nov 2026", what: "Connectors and calls" },
  { rev: "0.13.5", date: "Oct 2026", what: "Retty, the octopus" },
  { rev: "0.13", date: "Oct 2026", what: "The Mac app and Ret Agent" },
  { rev: "0.10", date: "Jul 2026", what: "Ask your notes" },
  { rev: "0.8", date: "Jun 2026", what: "Encryption at rest" },
  { rev: "Beta", date: "Mar 2026", what: "First betas" },
];

const NUMBERS: [string, string][] = [
  ["0.13.7", "Latest release"],
  ["~100k", "Lines of source, Mac app"],
  ["~3,000", "Labelled checks"],
  ["12", "Audited note tools"],
  ["3", "Platforms"],
  ["1", "Engineer"],
];

const CHAPTERS = 3;

/** The chapters, and which one is being read: the one crossing the middle of the screen, the others stepping back. */
function Chapters({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chapters = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)?.target;
        if (!hit) return;
        el.setAttribute("data-reading", "");
        chapters.forEach((c) => c.toggleAttribute("data-focus", c === hit));
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <div ref={root} className={f.chapters}>
      {children}
    </div>
  );
}

/** One chapter: its number, its title and one line, then the thing itself. */
function Chapter({ n, title, lead, children }: { n: number; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className={f.chapter} data-chapter={n} aria-label={title}>
      <p className={f.chapterNo} aria-hidden="true">
        <b>{String(n).padStart(2, "0")}</b> / {String(CHAPTERS).padStart(2, "0")}
      </p>
      <h3 className={f.h3}>{title}</h3>
      <p className={f.p}>{lead}</p>
      <div className={f.chapterBody}>{children}</div>
    </section>
  );
}

/**
 * The flagship. ReticulOS, the desktop knowledge app I designed, built and ship alone: how it works, what it does,
 * and where it stands.
 */
export function Flagship() {
  return (
    <section id="flagship" className={f.section} aria-labelledby="flagship-title">
      <div className={f.head}>
        <OutlineWord text="Flagship" />
        <TitleBlock sheet={3} title="Flagship" />
        <p className={t.label} data-reveal>
          <span>03</span> <Decode text="Flagship" />
        </p>
        <h2 id="flagship-title" className={f.title}>
          <Image src="/logos/reticulos.svg" alt="" width={64} height={64} className={f.mark} />
          <span className={f.mask} data-reveal="line">
            <span>ReticulOS</span>
          </span>
        </h2>
        <p className={f.tagline} data-reveal>
          Drop it in. Take it further.
        </p>
        <p className={f.sub} data-reveal>
          A private desktop workspace where your notes, files and AI live together. Save from any app, find things by
          describing them, and ask for an answer with sources or a task done in your browser and apps. I designed it,
          built it and ship it alone.
        </p>
        <p className={f.meta} data-reveal>
          <span>Founder · sole engineer</span>
          <span>Mac 0.13.7 · Windows and Linux 0.13.2</span>
          <a href="https://www.reticulos.com" target="_blank" rel="noreferrer">
            reticulos.com ↗
          </a>
        </p>
      </div>

      <RxDefs />
      <Chapters>
        <Chapter
          n={1}
          title="How it works"
          lead="Save from any app, ask in your own words, and the answer comes back with the note it came from."
        >
          <RxBlueprint />
        </Chapter>

        <Chapter n={2} title="What it does" lead="Six things it does best, one at a time. Point at one to hold it; the tabs jump to any of them.">
          <RxDetails />
        </Chapter>

        <Chapter n={3} title="So far" lead="Where it stands, and how it got here.">
          <dl className={f.numbers} data-reveal>
            {NUMBERS.map(([v, l]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className={f.road}>
            {/* the releases as the sheet's revision block */}
            <table className={f.revs} data-reveal>
              <caption className={f.revsCap}>Revisions</caption>
              <thead>
                <tr>
                  <th scope="col">Rev</th>
                  <th scope="col">Date</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {REVISIONS.map((r, i) => (
                  <tr key={r.rev} data-latest={i === 0 ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
                    <td>{r.rev}</td>
                    <td>{r.date}</td>
                    <td>{r.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <figure className={f.retty} data-reveal>
              <span className={f.rettyArt} aria-hidden="true">
                <Image src="/reticulos/retty-hello.svg" alt="" width={160} height={173} className={f.rettyA} />
                <Image src="/reticulos/retty-juggle.svg" alt="" width={160} height={173} className={f.rettyB} />
              </span>
              <figcaption>
                <strong>Retty</strong>, the app&apos;s octopus. Eight arms. Always nine things. (Zenbot&apos;s cousin,
                it insists.)
              </figcaption>
            </figure>
          </div>
        </Chapter>
      </Chapters>
    </section>
  );
}
