import Link from 'next/link';
import WallJudgePage, { metadata as walljudgeMetadata } from './walljudge/page.jsx';

/* Auf GitHub Pages (PAGES=1) ist die Startseite direkt die App, sonst ein Verweis auf /walljudge. */
const pages = process.env.PAGES === '1';

export const metadata = pages ? walljudgeMetadata : { title: 'WallJudge' };

function Home() {
  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <p><Link href="/walljudge">WallJudge – Wertung für Boulder und Lead</Link></p>
    </main>
  );
}

export default pages ? WallJudgePage : Home;
