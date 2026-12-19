import type { NextConfig } from "next";

// The whole site is exported as plain static files (HTML, JS, JSON), so it can
// be hosted for free on any static host. See docs/architecture.md.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
