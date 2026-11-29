import type { Metadata } from "next";
import { ArtSide } from "@/components/art/art-side";

const title = "Zenith · Creative side";
const description =
  "Zenith, the other half of Ahmed Raza Ansari: a poem a day, 61 books and counting, sketches and chess.";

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
  return <ArtSide />;
}
