import Link from "next/link";
import { LostFound } from "./lost-found";
import n from "./not-found.module.css";

export const metadata = {
  title: "Sheet not found · Ahmed Raza Ansari",
  robots: { index: false },
};

/** A page that doesn't exist, drawn as a sheet that was never drawn. */
export default function NotFound() {
  return (
    <main className={n.page}>
      <p className={n.callout}>
        <span className={n.bubble}>?</span> Detail ? · scale 1:1
      </p>
      <h1 className={n.code} aria-label="404">
        <span aria-hidden="true">404</span>
        {/* the outline is plotted, digit by digit, like the outline words on the technical side */}
        <svg className={n.plot} aria-hidden="true">
          <text x="0" y="0.8em">
            {["4", "0", "4"].map((d, i) => (
              <tspan key={i} style={{ "--i": i } as React.CSSProperties}>
                {d}
              </tspan>
            ))}
          </text>
        </svg>
      </h1>
      <p className={n.title}>This sheet was never drawn.</p>
      <p className={n.sub}>
        The address leads off the edge of the drawing. Both sides are still
        here:
      </p>
      <nav className={n.links} aria-label="Ways back">
        <Link href="/" prefetch={false}>The two sides</Link>
        <Link href="/ahmed" prefetch={false}>Ahmed, technical →</Link>
        <Link href="/zenith" prefetch={false}>Zenith, creative →</Link>
      </nav>
      <LostFound />
      <dl className={n.block} aria-hidden="true">
        <div>
          <dt>Sheet</dt>
          <dd>404 / 05</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Not found</dd>
        </div>
        <div>
          <dt>Drawn</dt>
          <dd>Nobody</dd>
        </div>
      </dl>
    </main>
  );
}
