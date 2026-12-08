
export const metadata = { title: 'WallJudge' };

/* Dieses Projekt enthält nur WallJudge. Die Startseite verweist dorthin. */
export default function Home() {
  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <p>WallJudge – Wertung für Boulder und Lead</p>
    </main>
  );
}
