"use client";

import { useSyncExternalStore } from "react";
import { isEnabled, setEnabled, subscribe, unlock } from "@/lib/sound";
import t from "./sound-toggle.module.css";

const listen = (cb: () => void) => {
  const off = subscribe(cb);
  return () => {
    off();
  };
};

/** Four bars: moving when sound is on, flat when it is off. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSyncExternalStore(listen, isEnabled, () => true);

  return (
    <button
      type="button"
      className={`${t.toggle} ${className}`}
      data-on={on}
      aria-pressed={on}
      aria-label={on ? "Sound on. Turn it off" : "Sound off. Turn it on"}
      onClick={() => {
        unlock();
        setEnabled(!on);
      }}
    >
      <span className={t.bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={t.label}>{on ? "Sound" : "Muted"}</span>
    </button>
  );
}
