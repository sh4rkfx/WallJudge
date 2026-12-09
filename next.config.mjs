/*
 * Zwei Arten zu bauen:
 * - `npm run build`: eigenständige App mit Server (Entwicklung, Browser-Tests).
 * - `npm run build:pages` (PAGES=1): statischer Export für GitHub Pages unter https://sh4rkfx.github.io/WallJudge/.
 *   Alle Adressen tragen dann den Pfad /WallJudge; die Startseite ist dort direkt die App.
 */
const pages = process.env.PAGES === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: pages ? '/WallJudge' : '' },
  ...(pages
    ? { output: 'export', basePath: '/WallJudge', trailingSlash: true, images: { unoptimized: true } }
    : {
        /* Alte Adresse: /wertung leitet dauerhaft auf /walljudge um (308). Das Fragment mit den Daten bleibt im Browser erhalten.
           Ein statischer Export kennt keine Weiterleitungen. */
        async redirects() {
          return [{ source: '/wertung', destination: '/walljudge', permanent: true }];
        },
      }),
};

export default nextConfig;
