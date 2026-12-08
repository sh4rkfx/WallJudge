import './globals.css';

export const metadata = {
  metadataBase: new URL('https://johannesvollmer.de'),
  title: 'WallJudge',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
