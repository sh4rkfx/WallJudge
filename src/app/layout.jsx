import './globals.css';

export const metadata = {
  /* App läuft auf GitHub Pages (#29); Links und QR-Codes zeigen seit #32 direkt dorthin. */
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_PATH ? 'https://sh4rkfx.github.io' : 'https://johannesvollmer.de'),
  title: 'WallJudge',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
