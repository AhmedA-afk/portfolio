import type { Metadata } from "next";
import { FAQ } from "@/components/tech/faq";
import { TechSide } from "@/components/tech/tech-side";

const title = "Ahmed Raza Ansari, AI engineer · Technical side";
const description =
  "Ahmed Raza Ansari, AI engineer in Ahmedabad: the journey so far, from a diploma in Morbi to production LLM systems and ReticulOS.";

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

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
  return (
    <>
      <TechSide />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
    </>
  );
}
