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
};

export default function WallJudgePage() {
  return <App />;
}
