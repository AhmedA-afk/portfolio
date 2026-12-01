"use client";

import { useEffect, useRef } from "react";
import s from "./side-select.module.css";
import { charge, unlock } from "@/lib/sound";

const HOLD_MS = 900;

/**
 * Press and hold to enter (after KPR's click-and-hold). Holding fills the button; letting go early drains it.
 * Progress is written to --p on the button and to --hold on the stage, so the open side can react to it.
 * Keyboard (Enter / Space) enters at once: holding a key is not something anyone should have to do.
 */
export function HoldButton({
  label,
  micro,
  tone,
  disabled,
  onComplete,
}: {
  label: string;
  micro: string;
  tone: "tech" | "art";
  disabled?: boolean;
  onComplete: () => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const state = useRef({ p: 0, holding: false, raf: 0, last: 0, done: false, downAt: 0 });
  const hintT = useRef(0);
  const stopCharge = useRef<() => void>(() => {});

  useEffect(() => {
    const st = state.current;
    const t = hintT;
    return () => {
      cancelAnimationFrame(st.raf);
      window.clearTimeout(t.current);
    };
  }, []);

  // When the side is released again ("Choose again"), the button starts over.
  useEffect(() => {
    if (disabled) return;
    const st = state.current;
    st.done = false;
    st.holding = false;
    st.p = 0;
    btn.current?.removeAttribute("data-done");
    btn.current?.removeAttribute("data-holding");
    btn.current?.style.setProperty("--p", "0");
  }, [disabled]);

  const write = (p: number) => {
    btn.current?.style.setProperty("--p", p.toFixed(4));
    const stage = btn.current?.closest<HTMLElement>("[data-focus]");
    stage?.style.setProperty("--hold", p.toFixed(4));
    // the painting's hold filter only exists while there is a hold: a filter left on at rest is still paid every frame
    if (p > 0) stage?.setAttribute("data-holding", "");
    else stage?.removeAttribute("data-holding");
  };

  const loop = (t: number) => {
    const st = state.current;
    const dt = st.last ? t - st.last : 16;
    st.last = t;
    st.p = st.holding
      ? Math.min(1, st.p + dt / HOLD_MS)
      : Math.max(0, st.p - dt / (HOLD_MS * 0.45));
    write(st.p);
    if (st.p >= 1 && !st.done) {
      st.done = true;
      st.holding = false;
      st.raf = 0; // finished: a later reset must be able to start the loop again
      stopCharge.current();
      btn.current?.setAttribute("data-done", "true");
      onComplete();
      return;
    }
    if (st.holding || st.p > 0) st.raf = requestAnimationFrame(loop);
    else st.raf = 0;
  };

  const start = (e: React.PointerEvent) => {
    if (disabled || state.current.done) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    state.current.holding = true;
    state.current.last = 0;
    state.current.downAt = performance.now();
    window.clearTimeout(hintT.current);
    btn.current?.removeAttribute("data-hint");
    unlock();
    stopCharge.current();
    stopCharge.current = charge();
    btn.current?.setAttribute("data-holding", "true");
    if (!state.current.raf) state.current.raf = requestAnimationFrame(loop);
  };

  const stop = () => {
    // finished: the release that always follows mustn't drain it (it stays full until it's reset)
    if (state.current.done) return;
    if (state.current.holding) stopCharge.current();
    // a click, not a hold: say so on the button itself, so it doesn't look broken
    if (state.current.holding && performance.now() - state.current.downAt < 450) {
      btn.current?.setAttribute("data-hint", "");
      window.clearTimeout(hintT.current);
      hintT.current = window.setTimeout(() => btn.current?.removeAttribute("data-hint"), 2200);
    }
    state.current.holding = false;
    btn.current?.removeAttribute("data-holding");
    if (!state.current.raf && state.current.p > 0)
      state.current.raf = requestAnimationFrame(loop);
  };

  return (
    // the box under the button is its depth: the button sits on it like the top of a block, and sinks into it when pressed
    <span className={`${s.holdBox} ${tone === "tech" ? s.holdTech : s.holdArt}`}>
    <button
      ref={btn}
      type="button"
      className={`${s.hold} ${tone === "tech" ? s.holdTech : s.holdArt}`}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (
          (e.key === "Enter" || e.key === " ") &&
          !disabled &&
          !state.current.done
        ) {
          e.preventDefault();
          state.current.done = true;
          write(1);
          onComplete();
        }
      }}
      aria-label={`${label}. Press and hold, or press Enter.`}
    >
      <span className={s.holdFill} aria-hidden="true" />
      <span className={s.holdText}>
        <span className={s.holdMicro}>
          {/* a finger on a button: press, and keep pressing */}
          <svg className={s.holdHand} viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" />
            <circle cx="8" cy="8" r="2.6" className={s.holdHandDot} />
          </svg>
          <span className={s.holdMicroText}>{micro}</span>
          <span className={s.holdMicroHint} aria-hidden="true">
            Keep holding · about a second
          </span>
        </span>
        <span className={s.holdLabel}>{label}</span>
      </span>
      <span className={s.holdIcon} aria-hidden="true">
        {/* the dial: a ring that fills as you hold (and, at rest, charges a little and drains to show how) */}
        <svg className={s.holdRing} viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="24" pathLength={100} className={s.holdRingTrack} />
          <circle cx="28" cy="28" r="24" pathLength={100} className={s.holdRingIdle} />
          <circle cx="28" cy="28" r="24" pathLength={100} className={s.holdRingBar} />
        </svg>
        <svg viewBox="0 0 40 40" className={s.holdStarSvg}>
          <path
            className={s.holdStar}
            d="M20 2 L22.4 17.6 L38 20 L22.4 22.4 L20 38 L17.6 22.4 L2 20 L17.6 17.6 Z"
          />
        </svg>
      </span>
      <span className={s.holdTicks} aria-hidden="true" />
    </button>
    </span>
  );
}
