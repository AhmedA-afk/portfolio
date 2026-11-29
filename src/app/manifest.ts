import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ahmed Ansari Portfolio",
    short_name: "Ahmed Ansari",
    description:
      "Ahmed Raza Ansari: two sides. Ahmed, the AI engineer, and Zenith, the creative.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e0a16",
    theme_color: "#0e0a16",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
