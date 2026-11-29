"use client";

import { useEffect, useRef, useState } from "react";
import { findSecret, secretsProgress } from "@/lib/secrets";
import n from "./not-found.module.css";

/** Getting lost is one of the site's secrets; the 404 says so itself, since Zenbot doesn't live out here. */
export function LostFound() {
  const [line, setLine] = useState<string | null>(null);
  // the find is recorded once per mount, even when development runs effects twice
  const first = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (first.current === undefined) first.current = findSecret("lost");
    // a tick later, so the line arrives like the rest of the page rather than in the first paint
    const t = window.setTimeout(
      () => setLine(first.current ?? secretsProgress()),
      900,
    );
    return () => window.clearTimeout(t);
  }, []);
  if (!line) return null;
  return (
    <p className={n.secret} role="status">
      <span aria-hidden="true">✦</span> {line}
    </p>
  );
}
