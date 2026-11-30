import localFont from "next/font/local";
import { Archivo, Inter, JetBrains_Mono, Newsreader } from "next/font/google";

/** The classic site's face (kept for the legacy pages). */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  // only the classic pages use it: no preload on the new ones
  preload: false,
});

/** Display + text for the new site. Variable, with a width axis so names can stretch as panels open. */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

/** Small technical labels. */
export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

/** A book face for the creative side: Zenith reads, writes and sketches, so his type comes from print. */
export const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
  display: "swap",
  // 270 KB the technical side never uses: it loads where it's set (the chooser, Zenith), not everywhere
  preload: false,
});

/**
 * His name in the scripts of the other languages he speaks (Hindi, Gujarati) and in Japanese katakana, for the name
 * mark. Each file holds only the four letters of the name (fetched once from Google Fonts with text=, at weight 800 and
 * width 125 for Anek, which shares Archivo's wide, heavy build): about 1 KB each, where the whole fonts were 1.2 MB.
 */
export const deva = localFont({
  src: "./fonts/name/deva.woff2",
  weight: "800",
  variable: "--font-deva",
  display: "block",
  preload: false,
});

export const guja = localFont({
  src: "./fonts/name/guja.woff2",
  weight: "800",
  variable: "--font-guja",
  display: "block",
  preload: false,
});

export const jp = localFont({
  src: "./fonts/name/jp.woff2",
  weight: "400",
  variable: "--font-jp",
  display: "block",
  preload: false,
});

/**
 * Zenith's headings: a Japanese mincho with a literary Latin, the type of the printed books and film titles his side
 * comes from (Shinkai, Ghibli, the scrolls). Self-hosted cuts holding Latin and the few kana and kanji the side uses
 * (fetched once from Google Fonts with text=): from Google directly, each family declared 700+ Japanese slices, and
 * that CSS (90 KB compressed per family) blocked the first paint of every page.
 */
export const mincho = localFont({
  src: [
    { path: "./fonts/zen/mincho-500.woff2", weight: "500" },
    { path: "./fonts/zen/mincho-700.woff2", weight: "700" },
    { path: "./fonts/zen/mincho-800.woff2", weight: "800" },
  ],
  variable: "--font-mincho",
  display: "swap",
  preload: false,
});

/** Zenith's small labels: the gothic that sits beside a mincho in Japanese print. Cut the same way. */
export const kaku = localFont({
  src: [
    { path: "./fonts/zen/kaku-400.woff2", weight: "400" },
    { path: "./fonts/zen/kaku-500.woff2", weight: "500" },
    { path: "./fonts/zen/kaku-700.woff2", weight: "700" },
  ],
  variable: "--font-kaku",
  display: "swap",
  preload: false,
});
