import t from "./tech.module.css";

/** The title block from the corner of an engineering drawing: which sheet this is, and what it shows. */
export function TitleBlock({ sheet, title }: { sheet: number; title: string }) {
  return (
    <dl className={t.tblock} aria-hidden="true">
      <div>
        <dt>Sheet</dt>
        <dd>{String(sheet).padStart(2, "0")} / 04</dd>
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
        <dd>2026.11</dd>
      </div>
    </dl>
  );
}
