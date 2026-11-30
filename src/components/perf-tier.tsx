"use client";

import { useEffect } from "react";

const KEY = "perf-lite";

/** True once the site has decided this device needs the lighter version (html[data-lite]). */
export const isLite = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-lite");

/**
 * Decides, once a visit, whether this device gets the lighter version of the site: few cores or little memory up front,
 * or, failing that, slow frames measured once the page has settled. Lighter means decorative loops play once instead of
 * forever (site.css), paintings render at 1x, and the page scrolls natively instead of through Lenis (native scrolling
 * runs off the main thread, so it stays fluid when the main thread is busy). Listeners hear "perf:lite".
 */
export function PerfTier() {
  useEffect(() => {
    const root = document.documentElement;
    const lite = () => {
      if (root.hasAttribute("data-lite")) return;
      root.setAttribute("data-lite", "");
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      window.dispatchEvent(new Event("perf:lite"));
    };
    let remembered: string | null = null;
    try {
      remembered = sessionStorage.getItem(KEY);
    } catch {}
    if (remembered === "1") return lite();
    if (remembered === "0") return;

    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4)) return lite();

    // otherwise measure: 1.5s of frames once the arrival animations are over
    let raf = 0;
    const frames: number[] = [];
    let last = 0;
    const tick = (t: number) => {
      if (last) frames.push(t - last);
      last = t;
      if (frames.length < 90) {
        raf = requestAnimationFrame(tick);
        return;
      }
      frames.sort((a, b) => a - b);
      const median = frames[frames.length >> 1];
      if (median > 22) lite();
      else
        try {
          sessionStorage.setItem(KEY, "0");
        } catch {}
    };
    const start = window.setTimeout(() => {
      // a hidden tab has no frames to measure
      if (document.visibilityState === "visible") raf = requestAnimationFrame(tick);
    }, 4000);
    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
