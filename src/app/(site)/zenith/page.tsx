import type { Metadata, Viewport } from "next";
import { ZenithSide } from "@/components/zenith/zenith-side";

export const viewport: Viewport = { themeColor: "#0e0a16" };

const title = "Zenith · Ahmed Raza Ansari's creative side";
const description =
  "Zenith, the creative side of Ahmed Raza Ansari: one night, dusk to dawn, with his sketches (Kazuha first), a month of poems, books, playlists and chess.";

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
