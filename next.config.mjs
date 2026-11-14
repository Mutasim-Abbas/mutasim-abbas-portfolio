/** @type {import('next').NextConfig} */

/**
 * Two deploy targets, one build each, from the same commit:
 *
 * - Vercel serves it at the domain root, so there is no prefix. Nothing is set
 *   there; the empty default below is what Vercel builds with.
 * - GitHub Pages serves it as a *project site*, under /<repo-name>/, so the
 *   workflow in .github/workflows/pages.yml sets PAGES_BASE_PATH for its build.
 *
 * The Pages copy came back on 2026-11-14 because some networks block every
 * *.vercel.app address while github.io gets through. It was retired once
 * before (2026-08-07) after serving a stale build for two weeks: the
 * actions/deploy-pages job kept timing out and nothing noticed. The new
 * workflow publishes to a gh-pages branch instead, which does not depend on
 * that job.
 *
 * Anything that is not a Next route, <Link> or bundled import must go through
 * withBase() in lib/content.ts, and CSS url()s must be relative imports, or
 * they 404 on one target or the other.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Static export: plain files for both Vercel and GitHub Pages.
  output: "export",
  basePath,
  // Exposed to client code so the manual asset prefixes in lib/content.ts
  // resolve to the same place the framework is actually serving from.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
};

export default nextConfig;
