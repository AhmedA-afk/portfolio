import type { Metadata } from "next";
import { TechSide } from "@/components/tech/tech-side";

const title = "Ahmed · Technical side";
const description =
  "Ahmed Raza Ansari, AI engineer in Ahmedabad: the journey so far, from a diploma in Morbi to production LLM systems and ReticulOS.";

const FAQ = [
  [
    "Who is Ahmed Raza Ansari?",
    "Ahmed Raza Ansari is an AI engineer in Ahmedabad, India, working on applied generative AI and agentic systems: retrieval, agents and agent harnesses, MCP and evaluation. He is the founder and sole engineer of ReticulOS.",
  ],
  [
    "What is ReticulOS?",
    "ReticulOS is a private desktop knowledge workspace for macOS, Windows and Linux. Notes, files and AI live together; answers cite the user's own notes, embeddings run on the device, data is encrypted at rest, and its agent, Ret Agent, asks before any irreversible step.",
  ],
  [
    "What did Ahmed build at Motadata?",
    "At Motadata (2024 to 2026) he built a multi-user AI assistant over 41 ITSM modules and about 8,500 knowledge chunks with a four-server MCP tool layer and about 500 tests, red-teamed a shipping LLM feature, designed an AI programme for about 200 people, and raised Text-to-SQL accuracy from about 50% to 80%.",
  ],
  [
    "Is Ahmed Raza Ansari available for hire?",
    "Yes. He is available now for AI engineering roles, remote or ready to relocate. Contact: ahmedansari.connect@gmail.com.",
  ],
  [
    "What is Relay?",
    "Relay is a full IT service desk Ahmed built to showcase Jev, TypeSafe's System One decision model: one decision runs through plain rules, an LLM and Jev side by side, with latency, tokens and cost for each.",
  ],
];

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
