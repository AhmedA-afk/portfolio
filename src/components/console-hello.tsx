"use client";

import { useEffect } from "react";

let said = false;

/** For whoever opens the console: a hello, and the shortcuts nobody mentions. */
export function ConsoleHello() {
  useEffect(() => {
    if (said) return;
    said = true;
    const v = "color:#6a4cff;font:800 13px/1.4 ui-monospace,monospace";
    const t = "color:inherit;font:400 12px/1.6 ui-monospace,monospace";
    console.info(
      "%c  ✦  ahmedansari.me  ✦\n%cHi, curious one. You read consoles; Ahmed builds things that live in them.\n" +
        "He's available now for AI engineering roles: ahmedansari.connect@gmail.com\n\n" +
        "Secrets: press Z to summon or hide Zenbot. Try the Konami code. ⌘K on the technical side (type sudo).\n" +
        "On Zenith: click two stars, catch a shooting star mid-flight, hold the moon.",
      v,
      t,
    );
  }, []);
  return null;
}
