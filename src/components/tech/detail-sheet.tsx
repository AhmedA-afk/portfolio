"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { Logo } from "@/components/logo";
import type { Stop } from "./journey-data";
import d from "./detail-sheet.module.css";

const NAMES: Record<string, string> = {
  "lec-morbi": "Lukhdhirji Engineering College",
  charusat: "CHARUSAT",
  codechef: "CodeChef",
  "deeplearning-ai": "DeepLearning.AI",
  stanford: "Stanford",
  nvidia: "NVIDIA",
  forage: "Forage",
  trionic: "Trionic Technologies",
  motadata: "Motadata",
  reticulos: "ReticulOS",
  "google-deepmind": "Google DeepMind",
};

/**
 * A journey stop, enlarged: the detail view of a drawing, lettered like one ("DETAIL C, SCALE 2:1"), with numbered
 * callouts for each point. Slides in from the right; Escape or the close button puts it away.
 */
export function DetailSheet({
  stop,
  letter,
  onClose,
}: {
  stop: Stop;
  letter: string;
  onClose: () => void;
}) {
  const close = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);
  const sheet = useRef<HTMLElement>(null);
  useFocusTrap(sheet);

  useEffect(() => {
    back.current = document.activeElement;
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);

  // rendered outside <main>, whose z-index would otherwise keep the header and the sheet frame on top of it
  const host = document.querySelector("main")?.parentElement ?? document.body;
  return createPortal(
    <div className={d.scrim} onClick={onClose}>
      <aside
        ref={sheet}
        className={d.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <header className={d.head}>
          <p className={d.callout}>
            <span className={d.bubble}>{letter}</span> Detail {letter} · scale
            2:1
          </p>
          <button
            ref={close}
            type="button"
            className={d.close}
            onClick={onClose}
            aria-label="Close the detail"
          >
            ×
          </button>
        </header>
        <p className={d.when}>
          {stop.when} · {stop.where}
        </p>
        <h3 id="detail-title" className={d.title}>
          {stop.title}
        </h3>
        <p className={d.org}>{stop.org}</p>
        {stop.logos.length > 0 && (
          <ul className={d.logos}>
            {stop.logos.map((s) => (
              <li key={s}>
                <Logo slug={s} title={NAMES[s] ?? s} />
                <span>{NAMES[s] ?? s}</span>
              </li>
            ))}
          </ul>
        )}
        <ol className={d.points}>
          {stop.detail.points.map((p, i) => (
            <li key={i} style={{ "--i": i } as React.CSSProperties}>
              <span className={d.num} aria-hidden="true">
                {i + 1}
              </span>
              <p>{p}</p>
            </li>
          ))}
        </ol>
        {stop.facts.length > 0 && (
          <dl className={d.facts}>
            {stop.facts.map(([v, l]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {stop.detail.links && (
          <p className={d.links}>
            {stop.detail.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                {...(l.href.startsWith("http") || l.href.endsWith(".pdf")
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                onClick={l.href.startsWith("#") ? onClose : undefined}
              >
                {l.label} {l.href.startsWith("#") ? "↓" : "↗"}
              </a>
            ))}
          </p>
        )}
        <footer className={d.block} aria-hidden="true">
          <span>Sheet 01 / 05</span>
          <span>{stop.tag}</span>
          <span>A. R. Ansari</span>
        </footer>
      </aside>
    </div>,
    host,
  );
}
