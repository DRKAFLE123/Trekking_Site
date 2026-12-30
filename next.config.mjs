// Plain JS on purpose: the host's glibc is too old for Next's native SWC, and
// Next 16 can't transpile a TypeScript config on the WebAssembly fallback.
import { withPayload } from "@payloadcms/next/withPayload";
// Dead URLs Google still holds for this domain (the WordPress site that lived
// here before, plus seven /company/* pages that duplicated root pages). Each is
// mapped to its closest live equivalent; order matters — specific rules sit
// above the /st_tour/:rest* style fallbacks. Source: Search Console, Sep 2026.
import legacyRedirects from "./legacy-redirects.json" with { type: "json" };

// Content Security Policy for the public site. 'unsafe-inline' scripts are required by
// Next's inline bootstrap without per-request nonces (nonces would force dynamic rendering).
// Adding a new third-party tag (e.g. via CMS tracking scripts) means adding its origin here.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://www.google.com https://www.gstatic.com https://www.clarity.ms https://*.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob: https://res.cloudinary.com",
  "connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://*.doubleclick.net https://www.googleadservices.com https://www.google.com https://*.clarity.ms https://c.bing.com https://res.cloudinary.com",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com https://maps.google.com https://*.doubleclick.net https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    loaderFile: "./lib/cloudinary-loader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cms.discoveryworldtrekking.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  // Prerender pulls every trek/blog from a remote Postgres; give slow builds
  // headroom instead of failing the deploy at the 60s default.
  poweredByHeader: false,
  staticPageGenerationTimeout: 180,
  serverExternalPackages: ["@react-pdf/renderer"],
  // pdfkit loads its built-in fonts with a dynamic require, so the file tracer
  // misses them and the brochure route 500s on the host. Pull them in by hand.
  outputFileTracingIncludes: {
    "/api/brochure/[slug]": [
      "./node_modules/pdfkit/js/standard-fonts/**",
      "./node_modules/pdfkit/js/data/**",
      "./node_modules/@react-pdf/**",
      "./public/fonts/**",
      "./public/brand/**",
      "./public/Map Image/**",
    ],
  },
  experimental: {
    serverMinification: false,
    // Inline the CSS into the HTML. A/B on the live site (2026-10-11, 5 runs each,
    // Lighthouse-like throttling): mobile FCP 1.42 s inline vs 3.37 s linked,
    // desktop 1.34 s vs 1.95 s. Keep it on.
    inlineCss: true,
  },
  crossOrigin: "anonymous",
  async redirects() {
    return [
      // Canonical host: www serves the same site without redirecting, so Google
      // indexed https://www.natureheaventreks.com/ as the canonical homepage
      // while sitemap/robots/schema all point at the apex ("Duplicate without
      // user-selected canonical" in GSC). One host must win: 301 www -> apex.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.natureheaventreks.com" }],
        destination: "https://natureheaventreks.com/:path*",
        permanent: true,
      },
      ...legacyRedirects.map((r) => ({ ...r, permanent: true })),
      { source: "/wp-admin", destination: "/admin/login", permanent: true },
      { source: "/wp-admin/:path*", destination: "/admin/login", permanent: true },
      { source: "/wp-login.php", destination: "/admin/login", permanent: true },
      { source: "/responsible-tourism", destination: "/csr", permanent: true },
      // CMS doc that backs /contact-us also resolves under /contact-us/[slug]: duplicate page.
      { source: "/contact-us/contact-us", destination: "/contact-us", permanent: true },
      // Old article Google still shows; the site has a full packing list page.
      { source: "/blogs/essential-packing-list-for-trekking-in-nepal", destination: "/packing-list", permanent: true },
      { source: "/terms-conditions", destination: "/terms-and-condition", permanent: true },
      // Insurance pages merged into the full guide (13 Nov 2026); see lib/merged-pages.ts.
      { source: "/travel-insurance", destination: "/blogs/travel-insurance-for-trekking-in-nepal", permanent: true },
      { source: "/travel-info/travel-insurance", destination: "/blogs/travel-insurance-for-trekking-in-nepal", permanent: true },
      // Duplicate trip: trek 49 was the same 1-day helicopter tour as trek 24 (merged 5 Dec 2026).
      { source: "/trips/everest-base-camp-with-heli-tour", destination: "/trips/everest-base-camp-heli-tour", permanent: true },
      // Duplicate and thin posts merged (13 Nov 2026).
      { source: "/blogs/best-time-to-visit-nepal-season-by-season-guide", destination: "/blogs/best-time-to-visit-nepal", permanent: true },
      { source: "/blogs/culture-festivals-himalayan-trails-nepal", destination: "/travel-info/know-festival-in-nepal", permanent: true },
      // Overlapping posts merged into one stronger page (30 Dec 2026, seo-plan/2026-12-30-post-list.md).
      { source: "/blogs/everest-base-camp-trek-10-things-to-know-before-you-go", destination: "/trips/everest-base-camp-trek", permanent: true },
      { source: "/blogs/why-tourists-love-to-travel-everest-base-camp-trek", destination: "/trips/everest-base-camp-trek", permanent: true },
      { source: "/blogs/a-complete-guide-to-nepal-s-history-culture-nature-adventure-and-travel", destination: "/blogs/nepal-travel-guide-for-first-time-visitors", permanent: true },
      { source: "/blogs/how-many-base-camp-treks-are-in-nepal", destination: "/blogs/top-7-best-base-camp-treks-in-nepal", permanent: true },
      { source: "/blogs/cheapest-and-shortest-treks-in-nepal", destination: "/blogs/trekking-in-nepal-on-a-budget", permanent: true },
      { source: "/blogs/nepal-flash-flood-2026-what-happened-who-s-affected-and-what-we-know-so-far", destination: "/blogs/is-it-safe-to-travel-to-nepal-after-floods-2026", permanent: true },
      { source: "/blogs/langtang-valley-trek-a-complete-beginner-s-guide", destination: "/blogs/langtang-valley-trek-itinerary", permanent: true },
      { source: "/blogs/culture-of-the-langtang-region", destination: "/blogs/kyanjin-gompa", permanent: true },
      { source: "/blogs/does-the-manaslu-circuit-trek-need-a-guide", destination: "/blogs/trekking-in-nepal-without-a-guide", permanent: true },
      { source: "/blogs/photography-guide-capturing-the-manaslu-circuit-trek", destination: "/trips/manaslu-circuit-trek", permanent: true },
      { source: "/blogs/does-the-island-peak-climb-6189m-need-to-cross-the-kongma-la-pass-5550m", destination: "/trips/island-peak-climbing", permanent: true },
      { source: "/blogs/does-the-gokyo-valley-trek-4750-m-need-to-cross-the-cho-la-pass-at-5420-m", destination: "/blogs/gokyo-lakes-trek-itinerary-and-cost", permanent: true },
      { source: "/blogs/sleeping-beauty-of-everest-the-true-story-of-francys-arsentiev", destination: "/blogs/why-are-bodies-never-recovered-from-mount-everest", permanent: true },
      { source: "/blogs/mountaineers-killed-in-the-broad-peak-avalanche-2026", destination: "/blogs/planning-an-expedition-to-nepals-8000m-mountains", permanent: true },
      { source: "/blogs/adventure-trekking", destination: "/travel-info/facts-about-mt-everest", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
      {
        // Website pages only; the Payload admin and API keep their own needs.
        source: "/((?!admin|api).*)",
        headers: [{ key: "Content-Security-Policy", value: CSP }],
      },
    ];
  },
};

export default withPayload(nextConfig);

