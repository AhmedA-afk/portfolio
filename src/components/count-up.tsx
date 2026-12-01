"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A number that counts up the first time `run` is true while it is on screen (until then it shows its real value). Anything that is not a plain number
 * ("50→80%", "GGUF", "0.13.7") is shown as it is. The server renders the final value, so nothing is lost without JS.
 */
export function CountUp({
  value,
  run,
  ms = 900,
}: {
  value: string;
  run: boolean;
  ms?: number;
}) {
  const numeric = /^\d+(\.\d+)?$/.test(value);
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  const armed = useRef(false);

  // on the pinned desktop timeline, a number counts up when its stop is reached
  useEffect(() => {
    if (!numeric) return;
    const mq = window.matchMedia(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
    );
    if (!mq.matches) {
      done.current = true;
      return;
    }
    // stops not reached yet show their real numbers (zeros read as broken data); reaching one counts it up afresh
    armed.current = true;
    // the timeline unpins (a narrower window, a rotated tablet): its numbers just show, they'd never count up now
    const onChange = () => {
      if (mq.matches) return;
      done.current = true;
      cancelAnimationFrame(raf.current);
      setShown(value);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [numeric, value]);

  // once a count starts it runs to the end, even if the timeline has already moved on
  const raf = useRef(0);
  const started = useRef(false);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    if (!numeric || !run || done.current || started.current || !armed.current)
      return;
    const el = ref.current;
    if (!el) return;
    const decimals = value.split(".")[1]?.length ?? 0;
    const target = Number(value);
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown((target * eased).toFixed(decimals));
      if (p < 1) raf.current = requestAnimationFrame(step);
      else done.current = true;
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      started.current = true;
      raf.current = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [numeric, run, value, ms]);

  return <span ref={ref}>{shown}</span>;
}
