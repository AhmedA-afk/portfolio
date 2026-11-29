import type { Metadata } from "next";
import { TechSide } from "@/components/tech/tech-side";

const title = "Ahmed · Technical side";
const description =
  "Ahmed Raza Ansari, AI engineer in Ahmedabad: the journey so far, from a diploma in Morbi to production LLM systems and ReticulOS.";

export const metadata: Metadata = {
  title,
  description,
  // without these the page inherits the home page's canonical URL and share URL
  alternates: { canonical: "/ahmed" },
  openGraph: {
    title,
    description,
    url: "/ahmed",
    siteName: "Ahmed Ansari Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function AhmedPage() {
  return <TechSide />;
}
