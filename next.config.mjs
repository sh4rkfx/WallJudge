/*
 * Zwei Arten zu bauen:
 * - `npm run build`: eigenständige App mit Server (Entwicklung, Browser-Tests).
 * - `npm run build:embed` (EMBED=1): statischer Export für johannesvollmer.de. Die Seite liegt danach in `out/walljudge/`,
 *   alle Assets unter /walljudge/_next/, damit sie sich nicht mit dem /_next/ der Website überschneiden.
 *   NOINDEX=1 setzt zusätzlich „noindex, nofollow“ (Testumgebung der Website).
 */
const embed = process.env.EMBED === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(embed
    ? { output: 'export', assetPrefix: '/walljudge', trailingSlash: true, images: { unoptimized: true } }
    : {
        /* Alte Adresse: /wertung leitet dauerhaft auf /walljudge um (308). Das Fragment mit den Daten bleibt im Browser erhalten.
           Ein statischer Export kennt keine Weiterleitungen; dort müsste sie der Webserver übernehmen. */
        async redirects() {
          return [{ source: '/wertung', destination: '/walljudge', permanent: true }];
        },
      }),
};

export default nextConfig;
