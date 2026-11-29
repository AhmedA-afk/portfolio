"use client";

import { useEffect, useState } from "react";

/** Cycles through a few strings (example prompts in an empty field), unless less motion is asked for. */
export function useCycle(list: string[], ms = 3200) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % list.length), ms);
    return () => window.clearInterval(t);
  }, [list.length, ms]);
  return list[i];
}
