/* Story #32: Austausch-Links, QR-Codes und Jury-Protokoll zeigen auf GitHub Pages, alte Links bleiben lesbar. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { LINK, linkOf, pkSetup, parseIn } from '../../src/walljudge/core/exchange.mjs';
import { pdfBytes } from '../../src/walljudge/core/pdf.mjs';
import { scenario, golden, OLD_ADDR, NEW_ADDR } from '../fixtures.mjs';

const X = golden.exchange;
const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');

describe('Story #32: Adresse GitHub Pages', () => {
  it('[PL-AC1] Austausch-Links und damit QR-Codes beginnen mit https://sh4rkfx.github.io/WallJudge/#w=', () => {
    expect(LINK).toBe('https://sh4rkfx.github.io/WallJudge/#w=');
    expect(linkOf(pkSetup(scenario('austausch-setup'))).startsWith(LINK)).toBe(true);
  });

  it('[PL-AC2] Ein Link mit der alten Adresse johannesvollmer.de/walljudge wird weiterhin eingelesen', () => {
    const neu = parseIn(LINK + X.setup.encoded, scenario('eingabe'));
    const alt = parseIn('https://johannesvollmer.de/walljudge#w=' + X.setup.encoded, scenario('eingabe'));
    expect(alt.inbox.title).toBe('Setup übernehmen?');
    expect(alt).toEqual(neu);
  });

  it('[PL-AC3] Fußzeile und Metadaten des Jury-Protokolls nennen sh4rkfx.github.io/WallJudge/', () => {
    const t = Buffer.from(pdfBytes(Object.assign(scenario('eingabe'), { sel: null }), new Date(2026, 11, 10, 9, 0).getTime())).toString('latin1');
    expect(t).toContain('Erstellt mit WallJudge \xb7 sh4rkfx.github.io/WallJudge/ \xb7 10.12.2026, 09:00 Uhr');
    expect(t).toContain('/Producer (WallJudge, sh4rkfx.github.io/WallJudge/)');
    expect(t).not.toContain(OLD_ADDR);
    expect(OLD_ADDR.length).toBe(NEW_ADDR.length);
  });

  it('[PL-AC4] Hinweistext und Platzhalter im Austausch nennen die neue Adresse', () => {
    expect(parseIn('hallo', scenario('eingabe')).xMsg).toBe('Das ist kein Wertungs-Link. Er beginnt mit „https://sh4rkfx.github.io/WallJudge/#w=“.');
    expect(read('src/walljudge/ui/Exchange.jsx')).toContain('placeholder="https://sh4rkfx.github.io/WallJudge/#w=…"');
    for (const f of ['src/walljudge/core/exchange.mjs', 'src/walljudge/core/pdf.mjs', 'src/walljudge/ui/Exchange.jsx']) {
      expect(read(f).replace(/\/\*\*.*\*\//g, '')).not.toContain('johannesvollmer.de/walljudge');
    }
  });
});
