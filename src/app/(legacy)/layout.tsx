import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { BackToTop } from "@/components/back-to-top";
import { inter } from "../fonts";
import type { Metadata } from "next";

// The classic site stays reachable for old links, but search engines should send people to the new one
// (/, /ahmed, /zenith), so these pages are kept out of the index while their links are still followed.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

/** The classic site (about, projects, blogs, docs, resume, /classic) with its own chrome and styles. */
export default function LegacyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={inter.className}>
      <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem>
        <Navbar />
        <main style={{ minHeight: "100vh", paddingTop: "80px" }}>{children}</main>
        <ScrollToTop />
        <BackToTop />
        <Footer />
      </ThemeProvider>
    </div>
  );
}
