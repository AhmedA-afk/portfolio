import { MetadataRoute } from "next";

/** The new site: the chooser and its two sides. The older pages still answer, but aren't offered to crawlers. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.ahmedansari.me";
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/ahmed`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/zenith`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
