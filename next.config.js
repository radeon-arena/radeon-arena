const { PHASE_PRODUCTION_BUILD } = require("next/constants");

/** @type {import('next').NextConfig} */
const BUILD_TIME = new Date().toISOString();
const useBasePath = process.env.GITHUB_PROJECT_PAGE === "1";

const nextConfig = {
  reactStrictMode: true,
  // Pure static export. The browser reads benchmark data directly from the
  // public radeonrun GitHub raw bundle at runtime.
  output: "export",
  // Default build targets the custom domain root (radeon-arena.com). Set
  // GITHUB_PROJECT_PAGE=1 only when intentionally building the old GitHub
  // project page under /radeon-arena.
  basePath: useBasePath ? "/radeon-arena" : "",
  assetPrefix: useBasePath ? "/radeon-arena/" : "",
  trailingSlash: true,
  // Baked into the client bundle at build time so the UI can show which build
  // is loaded (also serves as a cache-busting version marker per deploy).
  env: {
    NEXT_PUBLIC_BUILD_TIME: BUILD_TIME,
    NEXT_PUBLIC_BASE_PATH: useBasePath ? "/radeon-arena" : "",
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "huggingface.co" },
    ],
  },
};

// `next build` writes the export to ./dist rather than Next's default ./out.
// Only the build gets distDir: with it set, `next dev` uses that directory as
// its own working directory, empties it and adds it to tsconfig.json.
module.exports = (phase) =>
  phase === PHASE_PRODUCTION_BUILD ? { ...nextConfig, distDir: "dist" } : nextConfig;
