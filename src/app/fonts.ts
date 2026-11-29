import { Archivo, Inter, JetBrains_Mono, Newsreader } from "next/font/google";

/** The classic site's face (kept for the legacy pages). */
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

/** Display + text for the new site. Variable, with a width axis so names can stretch as panels open. */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

/** Small technical labels. */
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

/** A book face for the creative side: Zenith reads, writes and sketches, so his type comes from print. */
export const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
  display: "swap",
});
