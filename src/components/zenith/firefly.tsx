"use client";

import { useEffect, useRef } from "react";
import z from "./zenith.module.css";

const TRAIL = 7;

/**
 * On the night side the pointer is a firefly: a small warm light that drifts after the cursor, with a short trail
 * of sparks. Mouse only; touch and reduced motion keep the normal pointer.
 */
export function Firefly() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const dots = Array.from(el.children) as HTMLElement[];
    const pts = dots.map(() => ({ x: -100, y: -100 }));
    const target = { x: -100, y: -100 };
    let raf = 0;
    let shown = false;
    // the system pointer is hidden here, so the firefly shows what's clickable: a halo over links and buttons
    let hot = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      const over = (e.target as Element | null)?.closest?.(
        "a, button, [role=button], [role=option], label, summary, select",
      );
      if (!!over !== hot) {
        hot = !!over;
        if (hot) el.setAttribute("data-hot", "");
        else el.removeAttribute("data-hot");
      }
      if (!shown) {
        shown = true;
        el.setAttribute("data-on", "");
        pts.forEach((p) => {
          p.x = target.x;
          p.y = target.y;
        });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      shown = false;
      el.removeAttribute("data-on");
    };
    const tick = () => {
      let moving = false;
      pts.forEach((p, i) => {
        const lead = i === 0 ? target : pts[i - 1];
        const k = i === 0 ? 0.32 : 0.42;
        p.x += (lead.x - p.x) * k;
        p.y += (lead.y - p.y) * k;
        if (Math.abs(lead.x - p.x) + Math.abs(lead.y - p.y) > 0.3)
          moving = true;
        dots[i].style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    // over the moon, the firefly says what the moon does
    const moon = (e: Event) => {
      if ((e as CustomEvent<{ near: boolean }>).detail?.near)
        el.setAttribute("data-moon", "");
      else el.removeAttribute("data-moon");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("zenith:moon", moon);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("zenith:moon", moon);
    };
  }, []);

  return (
    <div ref={root} className={z.firefly} aria-hidden="true">
      {Array.from({ length: TRAIL }, (_, i) => (
        <i key={i} style={{ "--t": i } as React.CSSProperties} />
      ))}
    </div>
  );
}
