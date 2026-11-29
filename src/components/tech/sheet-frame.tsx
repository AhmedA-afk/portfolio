"use client";

import { useEffect, useRef } from "react";
import f from "./sheet-frame.module.css";

const ROWS = ["A", "B", "C", "D", "E", "F"];
const COLS = ["1", "2", "3", "4", "5", "6", "7", "8"];

/**
 * The page as a drawing sheet. Zone letters run down the left margin and numbers along the bottom, as on an
 * engineering drawing, with centring marks on the edges and a spine that names the sheet in view. The zone
 * under the pointer lights up on both scales and in the readout, so the frame answers back.
 * (The broadcast frame of the "RENEGADE" video, read as a draughtsman's border.)
 */
export function SheetFrame({ sheet, title }: { sheet: number; title: string }) {
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const cols = useRef<(HTMLLIElement | null)[]>([]);
  const readout = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let row = -1;
    let col = -1;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = Math.min(
        ROWS.length - 1,
        Math.max(0, Math.floor((e.clientY / window.innerHeight) * ROWS.length)),
      );
      const c = Math.min(
        COLS.length - 1,
        Math.max(0, Math.floor((e.clientX / window.innerWidth) * COLS.length)),
      );
      if (r === row && c === col) return;
      rows.current[row]?.removeAttribute("data-on");
      cols.current[col]?.removeAttribute("data-on");
      row = r;
      col = c;
      rows.current[row]?.setAttribute("data-on", "");
      cols.current[col]?.setAttribute("data-on", "");
      if (readout.current)
        readout.current.textContent = `${ROWS[row]}${COLS[col]}`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className={f.frame} aria-hidden="true">
      <ol className={f.rows}>
        {ROWS.map((r, i) => (
          <li key={r} ref={(el) => void (rows.current[i] = el)}>
            {r}
          </li>
        ))}
      </ol>
      <ol className={f.cols}>
        {COLS.map((c, i) => (
          <li key={c} ref={(el) => void (cols.current[i] = el)}>
            {c}
          </li>
        ))}
      </ol>
      <span className={`${f.mark} ${f.markLeft}`} />
      <span className={`${f.mark} ${f.markBottom}`} />
      <p className={f.spine}>
        <b>Ahmed</b>
        <span>
          Sheet {String(sheet).padStart(2, "0")} / 05 · {title}
        </span>
      </p>
      <p className={f.zone}>
        Zone <span ref={readout}>—</span>
      </p>
    </div>
  );
}
