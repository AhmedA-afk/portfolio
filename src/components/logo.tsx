import { LOGOS } from "./logos";
import l from "./logo.module.css";

/**
 * An organisation's mark at one size, on a small white chip so every logo sits the same way. Single-colour marks
 * are drawn through a mask in the current text colour; full-colour ones are shown as they are.
 */
export function Logo({
  slug,
  title,
  className = "",
}: {
  slug: string;
  title?: string;
  className?: string;
}) {
  const lg = LOGOS[slug];
  if (!lg) return null;
  return (
    <span
      className={`${l.chip} ${className}`}
      title={title}
      aria-hidden={title ? undefined : "true"}
    >
      {lg.mono ? (
        <span
          className={l.mask}
          style={{
            WebkitMaskImage: `url(${lg.file})`,
            maskImage: `url(${lg.file})`,
          }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={l.img}
          src={lg.file}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      {title && <span className={l.sr}>{title}</span>}
    </span>
  );
}
