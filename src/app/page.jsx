import Link from 'next/link';

export const metadata = { title: 'WallJudge' };

/* Dieses Projekt enthält nur WallJudge. Die Startseite verweist dorthin. */
export default function Home() {
  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <p><Link href="/walljudge">WallJudge – Wertung für Boulder und Lead</Link></p>
    </main>
  );
}
