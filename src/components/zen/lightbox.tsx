"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { playSample } from "@/lib/sound";
import { type Drawing, src } from "./drawings-data";
import { PencilFrame, Seal, notchClip } from "./pencil-frame";
import d from "./drawings.module.css";

export type Opening = { index: number; from: DOMRect | null; origin: [number, number] };

/**
 * A drawing, close up. Ink spreads over the page from where you clicked, the sheet lifts out of the page and flies to
 * the middle, and it sits there mounted in the notched frame with its name and my seal. Arrow keys or a swipe move
 * through the sketchbook in my order; Escape (or the page around it) puts it back where it came from.
 */
export function Lightbox({
  items,
  open,
  onClose,
}: {
  items: Drawing[];
  open: Opening | null;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(open?.index ?? 0);
  const [closing, setClosing] = useState(false);
  const fig = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const trigger = useRef<Element | null>(null);
  const touch = useRef<number | null>(null);

  // (the parent remounts this for each opening, so index and closing start fresh)
  useEffect(() => {
    if (open) trigger.current = document.activeElement;
  }, [open]);

  // stop the page scrolling underneath
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent("zen:lock", { detail: true }));
    return () => {
      window.dispatchEvent(new CustomEvent("zen:lock", { detail: false }));
    };
  }, [open]);

  // the flight: from the sheet on the page to the middle of the screen
  useLayoutEffect(() => {
    const el = fig.current;
    if (!open || !el) return;
    closeBtn.current?.focus({ preventScroll: true });
    if (!open.from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    const f = open.from;
    const sx = f.width / to.width;
    const sy = f.height / to.height;
    el.animate(
      [
        {
          transform: `translate(${f.left - to.left}px, ${f.top - to.top}px) scale(${sx}, ${sy})`,
          opacity: 1,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: 820, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    // only on opening: navigating inside the box doesn't fly
  }, [open]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    playSample("page-turn", 0.2);
    const el = fig.current;
    const done = () => {
      onClose();
      (trigger.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const a = el.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(18px) scale(0.96)", opacity: 0 },
      ],
      { duration: 360, easing: "cubic-bezier(0.7, 0, 0.84, 0)", fill: "forwards" },
    );
    a.onfinish = done;
  }, [closing, onClose]);

  const go = useCallback(
    (dir: number) => {
      setIndex((i) => (i + dir + items.length) % items.length);
      playSample("page-turn", 0.18);
    },
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // keep focus inside the box
        const nodes = [...(fig.current?.closest("[role=dialog]")?.querySelectorAll<HTMLElement>("button") ?? [])];
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, close, go]);

  if (!open || typeof document === "undefined") return null;
  const it = items[index];
  const tall = it.h / it.w > 1.05;

  return createPortal(
    <div
      className={d.lb}
      role="dialog"
      aria-modal="true"
      aria-label={`${it.who ? `${it.who}, ` : ""}${it.title}: drawing ${index + 1} of ${items.length}`}
      data-closing={closing ? "" : undefined}
      style={{ ["--ox" as string]: `${open.origin[0]}px`, ["--oy" as string]: `${open.origin[1]}px` } as React.CSSProperties}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className={d.lbWash} onClick={close} aria-hidden="true" />
      <div className={d.lbStage}>
        <div ref={fig} className={d.lbFig} data-tall={tall ? "" : undefined}>
          <div
            className={d.lbMount}
            style={{ aspectRatio: `${it.w} / ${it.h}`, ["--ar" as string]: it.w / it.h } as React.CSSProperties}
          >
            <div className={d.lbPic} style={{ clipPath: notchClip(22, 0.4, 14) }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={it.id} src={src(it.id)} alt={`My pencil drawing${it.who ? ` of ${it.who}` : ""}, from ${it.title}`} />
            </div>
            <PencilFrame className={d.pencil} seed={index * 7 + 3} cut={22} step={14} inset={-9} />
          </div>
          <div className={d.lbCap}>
            <div>
              <p className={d.lbTitle}>{it.title}</p>
              {it.who && <p className={d.lbWho}>{it.who}</p>}
              {it.note && <p className={d.lbNote}>{it.note}</p>}
            </div>
            <Seal className={d.lbSeal} size={34} />
          </div>
        </div>
      </div>
      <button type="button" className={`${d.lbBtn} ${d.lbPrev}`} onClick={() => go(-1)} aria-label="Previous drawing">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M25 9 Q17 15 11.5 20.2 Q17.5 25.6 25.5 31.2" />
          <path d="M12 20.4 Q22 19.6 31 20.6" />
        </svg>
      </button>
      <button type="button" className={`${d.lbBtn} ${d.lbNext}`} onClick={() => go(1)} aria-label="Next drawing">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M15 9 Q23 15 28.5 20.2 Q22.5 25.6 14.5 31.2" />
          <path d="M28 20.4 Q18 19.6 9 20.6" />
        </svg>
      </button>
      <button ref={closeBtn} type="button" className={`${d.lbBtn} ${d.lbClose}`} onClick={close} aria-label="Close">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M11 10.5 Q20 19 29.5 29.5" />
          <path d="M29 10 Q19.5 20.5 10.5 29.8" />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
