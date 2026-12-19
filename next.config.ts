import type { NextConfig } from "next";

// The whole site is exported as plain static files (HTML, JS, JSON), so it can
// be hosted for free on any static host. See docs/architecture.md.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Empty locally. "/Vadi" when deployed to GitHub Pages (see .github/workflows/deploy.yml).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default config;
