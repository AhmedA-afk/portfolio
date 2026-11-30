import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Performance optimizations
  compiler: {
    // Remove debug logging in production, but keep errors, warnings and info (the console note for the curious is info)
    removeConsole:
      process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn', 'info'] } : false,
  },
  // the build's commit, shown as the revision in the technical side's title blocks
  env: {
    NEXT_PUBLIC_BUILD_SHA: (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7),
  },
  // Experimental optimizations
  experimental: {
    // Optimize CSS - helps with render-blocking CSS (requires 'critters' package)
    optimizeCss: true,
  },
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Modularize imports for tree-shaking (reduces unused JS)
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{ kebabCase member }}',
    },
  },
  // a few plain aliases. (Not capitalised names: redirect sources match case-insensitively, so "/Ahmed" would also
  // catch "/ahmed" itself and loop.)
  async redirects() {
    return [
      ...["/technical", "/tech"].map((source) => ({ source, destination: "/ahmed", permanent: true })),
      { source: "/creative", destination: "/zenith", permanent: true },
      { source: "/cv", destination: "/resume.pdf", permanent: false },
    ];
  },
  // Baseline hardening that can't break anything here. No CSP (three.js, inline JSON-LD and embeds would need careful
  // allow-lists) and no frame blocking (award showcases sometimes frame a site); the site uses none of these devices.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // React optimizations
  reactStrictMode: true,
  // Reduce bundle size by externalizing packages that shouldn't be bundled
  serverExternalPackages: ['feed'],
};

export default nextConfig;

