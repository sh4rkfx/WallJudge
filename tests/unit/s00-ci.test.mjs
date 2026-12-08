/* Story CI (#26): Jeder Pull Request wird automatisch geprüft. Die Tests lesen den Workflow als Text. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const yml = fs.readFileSync(path.join(process.cwd(), '.github/workflows/ci.yml'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
const runs = (yml.match(/^\s+run: (.+)$/gm) || []).map(l => l.replace(/^\s+run: /, ''));

describe('Story CI: automatische Prüfung', () => {
  it('[CI-AC1] Der Workflow läuft bei jedem Pull Request und bei jedem Push auf main', () => {
    expect(yml).toMatch(/^on:\n {2}pull_request:\n {2}push:\n {4}branches: \[main\]$/m);
  });

  it('[CI-AC2] Geprüft werden Lint, Tests und Produktions-Build – in dieser Reihenfolge, mit Skripten, die es gibt', () => {
    expect(runs).toEqual(['npm ci', 'npm run lint', 'npm test', 'npm run build', 'npm run build:embed && test -f out/walljudge/index.html && test -d out/_next/static', 'npx playwright install --with-deps chromium', 'npm run test:e2e']);
    ['lint', 'test', 'build'].forEach(s => expect(pkg.scripts[s]).toBeTruthy());
  });

  it('[CI-AC3] Gibt es Browser-Tests, laufen sie gegen den Produktions-Build; sonst wird nur gebaut', () => {
    expect(yml).toMatch(/if: hashFiles\('package\.json'\) != '' && hashFiles\('tests\/e2e\/\*\*'\) == ''\n\s+run: npm run build/);
    expect(yml).toMatch(/if: hashFiles\('tests\/e2e\/\*\*'\) != ''\n\s+run: npm run test:e2e/);
    if (fs.existsSync(path.join(process.cwd(), 'playwright.config.mjs'))) {
      const cfg = fs.readFileSync(path.join(process.cwd(), 'playwright.config.mjs'), 'utf8');
      expect(cfg).toContain('npx next build && npx next start');
      expect(cfg).toContain('reuseExistingServer: !process.env.CI');
    }
  });

  it('[CI-AC4] Ohne Projekt (vor Story 1) schlägt der Workflow nicht fehl: Jeder Schritt nach dem Auschecken hat eine Bedingung', () => {
    const steps = yml.split(/\n {6}- /).slice(1);
    expect(steps[0].startsWith('uses: actions/checkout@')).toBe(true);
    steps.slice(1).forEach(s => expect(s).toMatch(/\n {8}if: hashFiles\(/));
  });

  it('[CI-AC5] Der Workflow darf nur lesen, braucht keine Geheimnisse und sendet keine Telemetrie', () => {
    expect(yml).toMatch(/^permissions:\n {2}contents: read$/m);
    expect(yml).not.toMatch(/secrets\./);
    expect(yml).toMatch(/NEXT_TELEMETRY_DISABLED: "1"/);
    expect((yml.match(/uses: (\S+)/g) || []).map(u => u.replace('uses: ', '').split('@')[0])).toEqual(['actions/checkout', 'actions/setup-node']);
  });
});
