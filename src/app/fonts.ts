import {
  Anek_Devanagari,
  Anek_Gujarati,
  Archivo,
  Dela_Gothic_One,
  Inter,
  JetBrains_Mono,
  Newsreader,
} from "next/font/google";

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
 * His name in the scripts of the other languages he speaks (Hindi, Gujarati), for the footer wordmark.
 * Anek has the same wide, heavy build as Archivo. Not preloaded: the files only load where the names show.
 */
export const deva = Anek_Devanagari({
  subsets: ["devanagari"],
  axes: ["wdth"],
  variable: "--font-deva",
  display: "swap",
  preload: false,
});

export const guja = Anek_Gujarati({
  subsets: ["gujarati"],
  axes: ["wdth"],
  variable: "--font-guja",
  display: "swap",
  preload: false,
});

/** and in Japanese katakana: a heavy, wide gothic to stand beside Archivo and Anek */
export const jp = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jp",
  display: "swap",
  preload: false,
});
