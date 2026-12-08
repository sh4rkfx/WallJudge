/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  /* Alte Adresse: /wertung leitet dauerhaft auf /walljudge um (308). Das Fragment mit den Daten bleibt im Browser erhalten. */
  async redirects() {
    return [{ source: '/wertung', destination: '/walljudge', permanent: true }];
  },
};

export default nextConfig;
