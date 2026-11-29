import type { Metadata, Viewport } from "next";
import { ZenithSide } from "@/components/zenith/zenith-side";

export const viewport: Viewport = { themeColor: "#0e0a16" };

const title = "Zenith · Creative side";
const description =
  "Zenith, the other half of Ahmed Raza Ansari: one night, dusk to dawn. His sketches (Kazuha first), a month of poems, 61 books, twenty playlists, the anime and games that stay with him, and a game of chess.";

export const metadata: Metadata = {
  title,
  description,
  // without these the page inherits the home page's canonical URL and share URL
  alternates: { canonical: "/zenith" },
  openGraph: {
    title,
    description,
    url: "/zenith",
    siteName: "Ahmed Ansari Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function ZenithPage() {
  return <ZenithSide />;
}
