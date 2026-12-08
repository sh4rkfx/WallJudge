import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans-condensed/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import './walljudge.css';
import { App } from '../../walljudge/ui/App.jsx';

export const metadata = {
  title: 'WallJudge',
  description: 'Boulder und Lead live werten – nach den Regeln von World Climbing 2026.',
  /* Nur im Export für die Testumgebung der Website (npm run build:embed mit NOINDEX=1). */
  ...(process.env.NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}),
  icons: {
    icon: [
      { url: '/walljudge/icon.svg', type: 'image/svg+xml' },
      { url: '/walljudge/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/walljudge/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/walljudge/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/walljudge/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'WallJudge',
    description: 'Boulder und Lead live werten – nach den Regeln von World Climbing 2026.',
    url: '/walljudge',
    locale: 'de_DE',
    type: 'website',
    images: [{ url: '/walljudge/icon-512.png', width: 512, height: 512, alt: 'WallJudge' }],
  },
};

export default function WallJudgePage() {
  return <App />;
}
