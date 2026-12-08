// @vitest-environment jsdom
/* Story 3 (#4): Boulder-Eingabe und Rangliste in der Oberfläche. */
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

describe('Story 3: Boulder-Eingabe (Oberfläche)', () => {
  it('[S3-AC1] Zellen sind Schaltflächen mit Beschreibung und aria-pressed; Antippen öffnet das Eingabe-Panel', () => {
    renderApp(Object.assign(scenario('eingabe'), { sel: null }));
    const cell = screen.getByRole('button', { name: 'MOSER Anna, Boulder 2: Zone im 2. Versuch, Top im 3. Versuch, 24,8 Punkte. Bearbeiten' });
    expect([cell.getAttribute('aria-pressed'), cell.textContent]).toEqual(['false', 'B2T324,8']);
    fireEvent.click(cell);
    const panel = screen.getByRole('region', { name: 'Ergebnis #12 MOSER Anna, Boulder 2' });
    expect(within(panel).getByText('24,8 Punkte · T3 z2')).toBeTruthy();
    expect(screen.getByRole('button', { name: /MOSER Anna, Boulder 2/ }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(within(panel).getByRole('button', { name: 'Fertig' }));
    expect(screen.queryByRole('region', { name: /Ergebnis/ })).toBe(null);
  });

  it('[S3-AC3] Gesperrter Chip: Antippen zeigt die Meldung als role="alert" und ändert nichts', () => {
    const d = renderApp(scenario('eingabe'));
    const top = screen.getByRole('group', { name: 'Top im Versuch' });
    fireEvent.click(within(top).getByRole('button', { name: 'Top im 1. Versuch, nicht möglich' }));
    expect(screen.getByRole('alert').textContent).toBe('Nicht möglich. Top im 1. Versuch geht nicht: Die Zone kam erst im 2. Versuch – das Top kann nicht davor liegen. Ändere zuerst die Zone.');
    expect(d.S.st().athletes[0].b[1].t).toBe(3);
    fireEvent.click(within(top).getByRole('button', { name: 'Top im 4. Versuch' }));
    expect([screen.queryByRole('alert'), d.S.st().athletes[0].b[1].t]).toEqual([null, 4]);
  });

  it('[S3-AC4] „Kein Versuch“ und zurück', () => {
    renderApp(scenario('eingabe'));
    fireEvent.click(screen.getByRole('button', { name: 'Kein Versuch' }));
    expect(screen.getByRole('status').textContent).toContain('Kein Versuch an diesem Boulder. Zählt 0 Punkte.');
    expect(screen.queryByRole('group', { name: 'Zone im Versuch' })).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Doch versucht – Ergebnis eintragen' }));
    expect(screen.getByRole('group', { name: 'Zone im Versuch' })).toBeTruthy();
  });

  it('[S3-AC5] „Nicht angetreten“ als Schalter in den Angaben zum Athleten', () => {
    const d = renderApp(Object.assign(scenario('eingabe'), { sel: null }));
    fireEvent.click(screen.getByRole('button', { name: 'LEITNER Ben: Status und Notiz' }));
    const sw = screen.getByRole('switch');
    expect([sw.getAttribute('aria-checked'), sw.textContent]).toEqual(['true', 'Angetreten']);
    fireEvent.click(sw);
    expect([screen.getByRole('switch').getAttribute('aria-checked'), d.S.st().athletes[1].dns]).toEqual(['false', true]);
    expect(screen.getByText('Name und Vorrunde änderst du im Setup.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /LEITNER Ben, Boulder 1/ }));
    expect(screen.getByRole('status').textContent).toContain('Nicht angetreten (DNS). Wird nicht gewertet und ohne Platz geführt.');
    fireEvent.click(screen.getByRole('button', { name: 'Doch angetreten' }));
    expect(d.S.st().athletes[1].dns).toBe(false);
  });

  it('[S3-AC6] Notiz für die Jury: Feld öffnen, schreiben, unter der Rangliste lesen', () => {
    renderApp(scenario('eingabe'));
    fireEvent.click(screen.getByRole('button', { name: 'Notiz für die Jury hinzufügen' }));
    fireEvent.change(screen.getByLabelText(/Notiz für die Jury/), { target: { value: 'B2: Start fraglich' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Rangliste' }));
    expect(screen.getByText('Notizen für die Jury (1)')).toBeTruthy();
    expect(screen.getByText('B2: Start fraglich')).toBeTruthy();
  });

  it('[S3-AC8] Zurück und Weiter tragen nur ihr Wort; das Ziel steht im aria-label', () => {
    const d = renderApp(scenario('eingabe'));
    const next = screen.getByRole('button', { name: 'Weiter: #7 LEITNER Ben, Boulder 2' });
    expect([next.textContent, screen.getByRole('button', { name: 'Zurück: #23 WIMMER Clara, Boulder 1' }).textContent]).toEqual(['Weiter', 'Zurück']);
    fireEvent.click(next);
    expect(d.S.st().sel).toEqual({ id: 2, k: 1 });
  });

  it('[S3-AC9] Rangliste als Liste ohne Balken und Legende', () => {
    const { container } = renderApp(scenario('gleichstand'));
    const list = screen.getByRole('region', { name: 'Rangliste' }).querySelector('ol');
    expect(texts(list.querySelectorAll(':scope > li')).map(t => t.replace(/\s+/g, ' '))).toEqual([
      '1.7LEITNER Ben24,9 · 24,9 · 9,9 · 10,069,7', '2.23WIMMER Clara25,0 · 10,0 · 24,8 · 9,969,7=punktgleich mit LEITNER Ben – Tie-Break', '3.12MOSER Anna25,0 · 24,8 · 10,0 · 9,869,6', 'DNS4BRANDL Doranicht angetreten–']);
    expect(container.textContent).not.toMatch(/Legende|Was braucht/);
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(4);
  });

  it('[S3-AC10] Der Satz zur Gleichstandsregel steht unter der Rangliste', () => {
    renderApp(scenario('gleichstand'));
    expect(screen.getByText('Bei Punktgleichheit: 1. Countback auf die Vorrunde, 2. weniger Versuche für die Tops, 3. weniger Versuche für die Zonen.')).toBeTruthy();
  });

  it('[S3-AC11] Ohne Athleten: Verweis „Zum Setup“, keine Möglichkeit zum Anlegen', () => {
    const d = renderApp({ tab: 'eingabe', startOwn: true });
    expect(screen.getByText('Athletinnen und Athleten legst du im Setup an – einmal pro Wettbewerb.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /hinzufügen/ })).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Zum Setup' }));
    expect(d.S.st().tab).toBe('setup');
    fireEvent.click(screen.getByRole('tab', { name: 'Rangliste' }));
    expect(screen.getByText('Die Rangliste erscheint, sobald jemand eingetragen ist.')).toBeTruthy();
  });
});
