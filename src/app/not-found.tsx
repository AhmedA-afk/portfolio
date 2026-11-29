import Link from "next/link";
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
        404
      </h1>
      <p className={n.title}>This sheet was never drawn.</p>
      <p className={n.sub}>The address leads off the edge of the drawing. Both sides are still here:</p>
      <nav className={n.links} aria-label="Ways back">
        <Link href="/">The two sides</Link>
        <Link href="/ahmed">Ahmed, technical →</Link>
        <Link href="/zenith">Zenith, creative →</Link>
      </nav>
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
