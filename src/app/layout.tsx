import type { Metadata, Viewport } from "next";
import { archivo, deva, guja, jp, kaku, mincho, mono, serif } from "./fonts";
// Next serializes the 404 boundary into every page, so every page already fetches its 3 KB stylesheet as a preload,
// which Chrome then reports as unused. Loading it as a stylesheet costs nothing more and keeps the console clean.
// Its classes are hashed and its one global rule needs the 404's own root, so it can't touch other pages.
import "./not-found.module.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ahmedansari.me"),
  title: "Ahmed Raza Ansari · AI engineer and founder of ReticulOS",
  description:
    "Two sides of one person. Ahmed: AI engineer building agents, retrieval and ReticulOS. Zenith: sketches, poems, books and chess.",
  keywords: [
    "Ahmed Ansari",
    "AI Engineer",
    "AI/ML Engineer",
    "GenAI",
    "LLM Engineer",
    "Machine Learning",
    "Ahmedabad",
    "Portfolio",
    "Motadata",
    "RAG Systems",
  ],
  authors: [{ name: "Ahmed Raza Ansari" }],
  creator: "Ahmed Raza Ansari",
  publisher: "Ahmed Raza Ansari",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Ahmed Raza Ansari · AI engineer and founder of ReticulOS",
    description:
      "Two sides of one person. Ahmed: AI engineer building agents, retrieval and ReticulOS. Zenith: sketches, poems, books and chess.",
    url: "https://www.ahmedansari.me",
    siteName: "Ahmed Ansari Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmed Raza Ansari · AI engineer and founder of ReticulOS",
    description:
      "Two sides of one person. Ahmed: AI engineer building agents, retrieval and ReticulOS. Zenith: sketches, poems, books and chess.",
    creator: "@Ahmed1Ansari",
  },
  alternates: {
    canonical: "https://www.ahmedansari.me",
    languages: {
      "en-US": "https://www.ahmedansari.me",
      "x-default": "https://www.ahmedansari.me",
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ahmed Ansari",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  // the browser chrome takes the page's own colour: the sheet's lavender here and on /ahmed, night on /zenith
  themeColor: "#efecf7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.ahmedansari.me/#website",
      url: "https://www.ahmedansari.me",
      name: "Ahmed Raza Ansari: two sides",
      description:
        "Ahmed, the AI engineer (agents, retrieval, ReticulOS), and Zenith, the creative side (sketches, poems, books, chess).",
      publisher: { "@id": "https://www.ahmedansari.me/#person" },
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": "https://www.ahmedansari.me/#person",
      name: "Ahmed Raza Ansari",
      alternateName: ["Ahmed Ansari", "Zenith", "zenith1g"],
      jobTitle: "AI Engineer, founder of ReticulOS",
      description:
        "AI engineer in Ahmedabad, India: applied GenAI and agentic systems, retrieval, agent harnesses, MCP and evals. Founder and sole engineer of ReticulOS. Available for AI engineering roles, remote or relocation.",
      url: "https://www.ahmedansari.me",
      email: "mailto:ahmedansari.connect@gmail.com",
      image: "https://www.ahmedansari.me/media/sides/ahmed.png",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      worksFor: { "@id": "https://www.ahmedansari.me/#reticulos-org" },
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "CHARUSAT (Charotar University of Science and Technology)",
        },
        {
          "@type": "CollegeOrUniversity",
          name: "Lukhdhirji Engineering College, Morbi",
        },
      ],
      knowsAbout: [
        "AI engineering",
        "Large language models",
        "Retrieval-augmented generation",
        "Hybrid retrieval",
        "AI agents",
        "Agent harnesses",
        "Model Context Protocol",
        "LLM evaluation",
        "Red teaming",
        "Text-to-SQL",
        "Python",
        "TypeScript",
      ],
      knowsLanguage: ["English", "Hindi", "Gujarati"],
      sameAs: [
        "https://www.linkedin.com/in/ahmed-1-ansari/",
        "https://github.com/AhmedA-afk",
        "https://x.com/Ahmed1Ansari",
        "https://medium.com/@ahmedraza1ansari",
        "https://linktr.ee/ahmed1ansari",
        "https://www.chess.com/member/zenith1g",
        "https://in.pinterest.com/ahmed1ansari/",
        "https://www.instagram.com/howahmedyourmother/",
        "https://www.goodreads.com/ahmedxansari",
        "https://open.spotify.com/user/31p4kwi3qumxsh4mnseblao7cdlu",
      ],
    },
    {
      "@type": "Organization",
      "@id": "https://www.ahmedansari.me/#reticulos-org",
      name: "ReticulOS",
      url: "https://www.reticulos.com",
      founder: { "@id": "https://www.ahmedansari.me/#person" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.ahmedansari.me/#reticulos",
      name: "ReticulOS",
      url: "https://www.reticulos.com",
      applicationCategory: "ProductivityApplication",
      operatingSystem: "macOS, Windows, Linux",
      softwareVersion: "0.13.7",
      description:
        "A private desktop workspace where notes, files and AI live together: on-device embeddings, hybrid retrieval with citations, encryption at rest, and an agent (Ret Agent) that asks before anything irreversible.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free to download" },
      author: { "@id": "https://www.ahmedansari.me/#person" },
      publisher: { "@id": "https://www.ahmedansari.me/#reticulos-org" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${mono.variable} ${serif.variable} ${deva.variable} ${guja.variable} ${jp.variable} ${mincho.variable} ${kaku.variable}`}
    >
      <body suppressHydrationWarning>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
