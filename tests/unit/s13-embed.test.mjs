/* Einbau in johannesvollmer.de: `npm run build:embed` erzeugt einen statischen Export mit Assets unter /walljudge/_next/. */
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

describe('Einbau in die Website: statischer Export', () => {
  it('[EMBED-AC1] build:embed setzt EMBED=1 und reicht NOINDEX durch (Vorgabe 0)', () => {
    expect(pkg.scripts['build:embed']).toBe('EMBED=1 NOINDEX=${NOINDEX:-0} next build');
  });

  it('[EMBED-AC2] Mit EMBED=1: statischer Export, Assets unter /walljudge, Adressen mit Schrägstrich, keine Weiterleitungen', async () => {
    const c = await config({ EMBED: '1' });
    expect([c.output, c.assetPrefix, c.trailingSlash]).toEqual(['export', '/walljudge', true]);
    expect(c.redirects).toBeUndefined();
  });

  it('[EMBED-AC3] Ohne EMBED bleibt die eigenständige App unverändert: kein Export, /wertung leitet um', async () => {
    const c = await config({ EMBED: '' });
    expect([c.output, c.assetPrefix, c.trailingSlash]).toEqual([undefined, undefined, undefined]);
    expect(await c.redirects()).toEqual([{ source: '/wertung', destination: '/walljudge', permanent: true }]);
  });

  it('[EMBED-AC4] noindex steht nur mit NOINDEX=1 in den Metadaten der Seite', () => {
    expect(read('src/app/walljudge/page.jsx')).toContain("process.env.NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}");
  });

  it('[EMBED-AC5] Der Link „johannesvollmer.de“ lädt die Seite neu (kein next/link), weil „/“ eingebaut zur Website gehört', () => {
    const header = read('src/walljudge/ui/Header.jsx');
    expect(header).not.toContain("from 'next/link'");
    expect(header).toMatch(/<a href="\/"[^>]*>johannesvollmer\.de<\/a>/);
  });
});
