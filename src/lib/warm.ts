/**
 * What each side shows first, fetched ahead (low priority) once a visitor leans toward that side on the chooser, so it
 * arrives already in the cache: the Zenith opening's painting and its maps. Not on a data-saving connection.
 */
const FIRST: Record<string, string[]> = {
  "/zenith": [
    "/zenith/scenes/opening.webp",
    "/zenith/scenes/opening-ink.webp",
    "/zenith/scenes/opening-order.webp",
    "/zenith/scenes/opening-life.png",
    "/zenith/scenes/opening-train.png",
  ],
  "/ahmed": [],
};

const done = new Set<string>();

export function warm(href: string) {
  if (done.has(href)) return;
  done.add(href);
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;
  for (const src of FIRST[href] ?? []) {
    const im = new Image();
    im.fetchPriority = "low";
    im.decoding = "async";
    im.src = src;
  }
}
