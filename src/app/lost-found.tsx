"use client";

import { useEffect, useState } from "react";
import { findSecret, secretsProgress } from "@/lib/secrets";
import n from "./not-found.module.css";

/** Getting lost is one of the site's secrets; the 404 says so itself, since Zenbot doesn't live out here. */
export function LostFound() {
  const [line, setLine] = useState<string | null>(null);
  useEffect(() => {
    const first = findSecret("lost");
    // a tick later, so the line arrives like the rest of the page rather than in the first paint
    const t = window.setTimeout(() => setLine(first ?? secretsProgress()), 900);
    return () => window.clearTimeout(t);
  }, []);
  if (!line) return null;
  return (
    <p className={n.secret} role="status">
      <span aria-hidden="true">✦</span> {line}
    </p>
  );
}
