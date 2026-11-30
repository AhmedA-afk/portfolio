import t from "./tech.module.css";

/** The title block from the corner of an engineering drawing: which sheet this is, and what it shows. */
export function TitleBlock({ sheet, title }: { sheet: number; title: string }) {
  return (
    <dl className={t.tblock} aria-hidden="true">
      <div>
        <dt>Sheet</dt>
        <dd>{String(sheet).padStart(2, "0")} / 05</dd>
      </div>
      <div>
        <dt>Title</dt>
        <dd>{title}</dd>
      </div>
      <div>
        <dt>Drawn</dt>
        <dd>A. R. Ansari</dd>
      </div>
      <div>
        <dt>Rev</dt>
        {/* the commit this build came from, as a drawing's revision (the month when built elsewhere) */}
        <dd>{process.env.NEXT_PUBLIC_BUILD_SHA || "2026.11"}</dd>
      </div>
    </dl>
  );
}
