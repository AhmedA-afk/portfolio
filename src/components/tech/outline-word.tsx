import t from "./tech.module.css";

/**
 * A giant outline word behind a section's heading, after the outline lettering of "RENEGADE". It drifts
 * sideways as the section passes (where the browser supports scroll-driven animation) and is decoration only.
 */
export function OutlineWord({ text }: { text: string }) {
  return (
    <span className={t.outlineWord} aria-hidden="true">
      <span>{text}</span>
    </span>
  );
}
