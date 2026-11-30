"use client";

import { lazy, Suspense, useEffect, useState } from "react";

// Zenbot (and its chat) is fetched once the page is idle: it greets after a couple of seconds anyway, so the first
// paint and the page's own hydration don't wait on it
const Zenbot = lazy(() => import("./zenbot").then((m) => ({ default: m.Zenbot })));

export function LazyZenbot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    // Safari has no requestIdleCallback: a timer stands in for it there
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(go, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(go, 1200);
    return () => clearTimeout(t);
  }, []);
  return ready ? (
    <Suspense fallback={null}>
      <Zenbot />
    </Suspense>
  ) : null;
}
