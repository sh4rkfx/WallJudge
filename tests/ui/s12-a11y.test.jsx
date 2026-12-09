// @vitest-environment jsdom
/* Story 12 (#13): Bedienung mit Tastatur und Screenreader. Sichtbaren Fokus und fremde Hosts prüft tests/e2e/s12-a11y.spec.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

const lum = (hex) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

describe('Story 12: Bedienbarkeit', () => {
  it('[S12-AC1] Es gibt eine Regel für :focus-visible; sie nutzt eine Kontur, der Auswahlring einen Schatten in anderer Farbe', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'src/app/walljudge/walljudge.css'), 'utf8');
    const rule = css.match(/\.wj-root :focus-visible \{([^}]*)\}/)[1];
    expect(rule).toMatch(/outline: 3px solid var\(--wj-teal\)/);
    expect(rule).toMatch(/outline-offset: 3px/);
    expect(css).toMatch(/--wj-teal: #4a6b70/);
    expect(css).not.toMatch(/outline:\s*(none|0)/);
    const src = fs.readdirSync(path.join(process.cwd(), 'src/walljudge'), { recursive: true }).filter(f => /\.(mjs|jsx)$/.test(f)).map(f => fs.readFileSync(path.join(process.cwd(), 'src/walljudge', f), 'utf8')).join('\n');
    expect(src).not.toMatch(/outline:\s*(none|0)/);
    expect(src).toContain('box-shadow: 0 0 0 3px #FFFFFF, 0 0 0 6px #C97B4A');
  });

  it('[S12-AC2] Tabs: Pfeiltasten, Pos1 und Ende wechseln den Tab und nehmen den Fokus mit', () => {
    renderApp(Object.assign(scenario('eingabe'), { sel: null }));
    const sel = () => screen.getByRole('tab', { selected: true });
    sel().focus();
    for (const [key, want] of [['ArrowRight', 'Rangliste'], ['ArrowRight', 'Austausch'], ['ArrowRight', 'Setup'], ['ArrowLeft', 'Austausch'], ['Home', 'Setup'], ['End', 'Austausch'], ['ArrowLeft', 'Rangliste']]) {
      fireEvent.keyDown(document.activeElement, { key: key });
      expect([key, sel().textContent, document.activeElement.textContent]).toEqual([key, want, want]);
    }
    fireEvent.keyDown(document.activeElement, { key: 'a' });
    expect(sel().textContent).toBe('Rangliste');
  });

  it('[S12-AC2] Nur der aktive Tab liegt in der Tab-Reihenfolge (auch im Kopf von Tablet und Desktop)', () => {
    for (const layout of ['mobile', 'desktop']) {
      const r = renderApp(Object.assign(scenario('eingabe'), { sel: null }), layout);
      expect(screen.getAllByRole('tab').map(t => t.tabIndex)).toEqual(layout === 'mobile' ? [-1, 0, -1, -1] : [-1, 0, -1]);
      r.unmount();
    }
  });

  it('[S12-AC3] Die Rückfrage bekommt den Fokus; Escape bricht ab und löscht nichts', () => {
    const d = renderApp(scenario('setup'));
    fireEvent.click(screen.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }));
    const dlg = screen.getByRole('alertdialog');
    expect(dlg.getAttribute('aria-labelledby')).toBe('reset-h');
    expect(document.activeElement).toBe(within(dlg).getByRole('button', { name: 'Abbrechen' }));
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect([screen.queryByRole('alertdialog'), d.S.st().athletes.length]).toEqual([null, 4]);
    expect(screen.getByRole('button', { name: 'Neuen Wettbewerb beginnen' })).toBeTruthy();
  });

  it('[S12-AC3] Auch im gesperrten Setup lässt sich die Rückfrage mit Escape abbrechen', () => {
    renderApp(Object.assign(scenario('abgeschlossen'), { tab: 'setup' }));
    fireEvent.click(screen.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }));
    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBe(null);
  });

  it('[S12-AC4] Rollen: tablist und tab mit aria-selected; Segmente und Chips mit aria-pressed', () => {
    renderApp(scenario('setup'));
    expect(screen.getByRole('tablist', { name: 'Bereiche' })).toBeTruthy();
    expect(screen.getAllByRole('tab').map(t => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false']);
    for (const name of ['Disziplin', 'Altersklasse optional', 'Geschlecht optional', 'Runde']) {
      const pressed = Array.from(screen.getByRole('group', { name: name }).querySelectorAll('button')).map(b => b.getAttribute('aria-pressed'));
      expect(pressed.every(p => p === 'true' || p === 'false')).toBe(true);
    }
    expect(texts(screen.getByRole('group', { name: 'Runde' }).querySelectorAll('[aria-pressed="true"]'))).toEqual(['Halbfinale']);
  });

  it('[S12-AC4] Rollen in der Eingabe: Zellen und Chips mit aria-pressed, Schalter, Zeitanzeige, Meldungen', () => {
    const d = renderApp(Object.assign(scenario('eingabe'), { mode: 'live' }));
    expect(screen.getAllByRole('button', { name: /Boulder \d: .*Bearbeiten/ }).filter(b => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
    expect(screen.getByRole('timer', { name: 'Restzeit am Boulder' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Eingabeart' })).toBeTruthy();
    d.unmount();
    renderApp(Object.assign(scenario('eingabe'), { sel: { id: 1, k: -1 } }));
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('region', { name: 'Angaben zu #12 MOSER Anna' })).toBeTruthy();
  });

  it('[S12-AC4] Dekorative Symbole sind für Screenreader ausgeblendet; Eingabefelder haben Namen', () => {
    const { container } = renderApp(scenario('setup'));
    const svgs = Array.from(container.querySelectorAll('svg'));
    expect(svgs.filter(s => s.getAttribute('aria-hidden') !== 'true' && s.getAttribute('role') !== 'img')).toEqual([]);
    Array.from(container.querySelectorAll('input, textarea')).forEach(el => expect(el.labels.length).toBeGreaterThan(0));
    expect(Array.from(container.querySelectorAll('button')).filter(b => !(b.getAttribute('aria-label') || b.textContent.trim()))).toEqual([]);
  });

  it('[S12-AC5] Nach einer Eingabe sagt der aria-live-Bereich Ergebnis und Platz an', () => {
    const { container } = renderApp(scenario('eingabe'));
    const live = container.querySelector('p[aria-live="polite"]');
    expect(live.textContent).toBe('');
    fireEvent.click(within(screen.getByRole('group', { name: 'Top im Versuch' })).getByRole('button', { name: 'Top im 2. Versuch' }));
    expect(live.textContent).toBe('MOSER Anna, Boulder 2: Zone im 2. Versuch, Top im 2. Versuch, 24,9 Punkte. MOSER Anna jetzt auf Platz 1.');
    expect(live.className).toBe('wj-sr');
  });

  it('[S12-AC5] Lead: Ansage nennt den Platz', () => {
    const { container } = renderApp(scenario('lead-eingabe'));
    fireEvent.click(screen.getByRole('button', { name: 'Griff erhöhen' }));
    expect(container.querySelector('p[aria-live="polite"]').textContent).toBe('');
    const st = scenario('lead-eingabe'); st.athletes[1].hold = 0;
    const d = renderApp(Object.assign(st, { mode: 'live', sel: { id: 2, k: 0 } }));
    fireEvent.click(within(d.container).getByRole('button', { name: 'Start – verlässt den Boden' }));
    expect(d.container.querySelector('p[aria-live="polite"]').textContent).toBe('LEITNER Ben jetzt auf Platz 3.');
  });

  it('[S12-AC6] Gesperrte Chips: fokussierbar, aria-disabled statt disabled, erklären beim Auslösen', () => {
    renderApp(scenario('eingabe'));
    const chip = within(screen.getByRole('group', { name: 'Zone im Versuch' })).getByRole('button', { name: 'Zone im 5. Versuch, nicht möglich' });
    expect([chip.getAttribute('aria-disabled'), chip.disabled, chip.tabIndex]).toEqual(['true', false, 0]);
    chip.focus();
    expect(document.activeElement).toBe(chip);
    fireEvent.click(chip);
    expect(screen.getByRole('alert').textContent).toContain('Zone im 5. Versuch geht nicht: Das Top kam schon im 3. Versuch. Ändere zuerst das Top.');
    const ok = within(screen.getByRole('group', { name: 'Zone im Versuch' })).getByRole('button', { name: 'Zone im 1. Versuch' });
    expect(ok.getAttribute('aria-disabled')).toBe('false');
  });

  /* Textfarbe auf Hintergrund, wie in Abschnitt 8.1 des Auftrags verwendet */
  const PAIRS = [['#1A1A1A', '#FFFFFF', 'Fließtext'], ['#555555', '#FFFFFF', 'Sekundärtext'], ['#555555', '#F5F7FA', 'Sekundärtext auf Fläche'], ['#22383C', '#FFFFFF', 'Überschriften'], ['#FFFFFF', '#22383C', 'ausgewähltes Segment, Top-Zelle'],
    ['#FFFFFF', '#4A6B70', 'Primärschaltfläche'], ['#4A6B70', '#FFFFFF', 'Links'], ['#22383C', '#E3EBEC', 'Zone-Zelle'], ['#8E3B2A', '#FBF1EE', 'ungültige Zelle, Meldung'], ['#8A4B24', '#FFFFFF', 'Warntext'], ['#8A4B24', '#F5F7FA', 'Warntext in der Vorschau'],
    ['#1A1A1A', '#EEF6F3', 'Text auf „abgeschlossen“'], ['#1A1A1A', '#FBF3EE', 'Text der Rückfrage'], ['#1A1A1A', '#F5F7FA', 'Text auf Fläche']];
  it.each(PAIRS)('[S12-AC7] Kontrast %s auf %s (%s) mindestens 4,5 : 1', (fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  /* Diese Paare stammen unverändert aus dem Prototyp und liegen unter 4,5 : 1. Sie sind hier festgehalten und im Bericht genannt. */
  const BELOW = [['#FFFFFF', '#C97B4A', 'Schaltfläche „Löschen und neu beginnen“, Symbol „!“', 3.0, 3.5], ['#FFFFFF', '#5FA38F', 'Symbol „✓“ (Text daneben trägt die Bedeutung)', 2.5, 3.2], ['#7D8C99', '#FFFFFF', 'Platzhalter im Unterschriftsfeld (aria-hidden)', 3.0, 3.7], ['#7D8C99', '#F5F7FA', 'gesperrter Chip (inaktives Bedienelement)', 2.8, 3.5]];
  it.each(BELOW)('[S12-AC7] Ausnahme aus dem Prototyp: %s auf %s (%s) liegt zwischen %f und %f', (fg, bg, _, lo, hi) => {
    const c = contrast(fg, bg);
    expect(c).toBeGreaterThan(lo);
    expect(c).toBeLessThan(hi);
  });

  it('[S12-AC8] Schriften kommen aus dem Projekt: keine Adresse eines fremden Hosts im Quelltext der Seite', () => {
    const root = path.join(process.cwd(), 'src');
    const files = fs.readdirSync(root, { recursive: true }).filter(f => /\.(mjs|jsx|css)$/.test(f));
    const urls = files.flatMap(f => fs.readFileSync(path.join(root, f), 'utf8').match(/https?:\/\/[a-zA-Z0-9.-]+/g) || []);
    expect([...new Set(urls)].sort()).toEqual(['https://johannesvollmer.de', 'https://sh4rkfx.github.io', 'https://wa.me']);
    expect(fs.readFileSync(path.join(root, 'app/walljudge/page.jsx'), 'utf8').match(/@fontsource\/ibm-plex-[a-z-]+\/\d+\.css/g)).toHaveLength(7);
  });
});
