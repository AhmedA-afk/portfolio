/** The hatching every ReticulOS drawing shades with, defined once on the page. */
export function RxDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="rx-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#efecf7" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#15111d" strokeWidth="0.9" strokeOpacity="0.55" />
        </pattern>
      </defs>
    </svg>
  );
}
