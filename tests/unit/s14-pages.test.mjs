/* Story #29: WallJudge auf GitHub Pages. `npm run build:pages` erzeugt einen statischen Export unter /WallJudge. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, afterEach, vi } from 'vitest';

const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const pkg = JSON.parse(read('package.json'));

/* Die Konfiguration liest die Umgebung beim Laden; deshalb je Fall neu laden. */
async function config(env) {
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  vi.resetModules();
  return (await import('../../next.config.mjs')).default;
}
afterEach(() => vi.unstubAllEnvs());

describe('Story #29: GitHub Pages', () => {
  it('[PAGES-AC1] build:pages setzt PAGES=1; build:embed gibt es nicht mehr', () => {
    expect(pkg.scripts['build:pages']).toBe('PAGES=1 next build');
    expect(pkg.scripts['build:embed']).toBeUndefined();
  });

  it('[PAGES-AC1] Mit PAGES=1: statischer Export unter /WallJudge, Pfad auch für Metadaten verfügbar', async () => {
    const c = await config({ PAGES: '1' });
    expect([c.output, c.basePath, c.trailingSlash, c.env.NEXT_PUBLIC_BASE_PATH]).toEqual(['export', '/WallJudge', true, '/WallJudge']);
    expect(c.redirects).toBeUndefined();
  });

  it('[PAGES-AC3] Ohne PAGES bleibt die eigenständige App unverändert: kein Export, /wertung leitet um', async () => {
    const c = await config({ PAGES: '' });
    expect([c.output, c.basePath, c.env.NEXT_PUBLIC_BASE_PATH]).toEqual([undefined, undefined, '']);
    expect(await c.redirects()).toEqual([{ source: '/wertung', destination: '/walljudge', permanent: true }]);
  });

  it('[PAGES-AC1] Auf Pages ist die Startseite die App; Symbole und Adressen tragen den Pfad', () => {
    expect(read('src/app/page.jsx')).toContain("export default pages ? WallJudgePage : Home;");
    const page = read('src/app/walljudge/page.jsx');
    expect(page).toContain("const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';");
    expect(page.match(/url: BASE \+ '\/walljudge\//g)).toHaveLength(6);
  });

  it('[PAGES-AC2] Workflow veröffentlicht nach den Tests auf GitHub Pages, nur bei main', () => {
    const wf = read('.github/workflows/pages.yml');
    expect(wf).toMatch(/push:\n {4}branches: \[main\]/);
    const order = ['npm test', 'npm run build:pages', 'actions/upload-pages-artifact', 'actions/deploy-pages'].map((s) => wf.indexOf(s));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(wf).toMatch(/pages: write/);
    expect(wf).not.toMatch(/secrets\./);
  });

  it('[PAGES-AC4] Der Link „johannesvollmer.de“ führt zur Website', () => {
    expect(read('src/walljudge/ui/Header.jsx')).toMatch(/<a href="https:\/\/johannesvollmer\.de\/"[^>]*>johannesvollmer\.de<\/a>/);
  });
});
