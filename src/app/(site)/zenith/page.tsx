import type { Metadata, Viewport } from "next";
import { ZenSide } from "@/components/zen/zen-side";

export const viewport: Viewport = { themeColor: "#e7e3e9" };

const title = "Zenith · Ahmed Raza Ansari's creative side";
const description =
  "Zenith, the creative side of Ahmed Raza Ansari, drawn on a sketchbook page: pencil drawings (Kazuha first), poems, books, playlists, the games he plays and a chess game.";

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
  return <ZenSide />;
}
