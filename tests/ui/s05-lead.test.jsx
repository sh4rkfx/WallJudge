// @vitest-environment jsdom
/* Story 5 (#6): Lead in der Oberfläche. Die Uhr wird gestellt, nicht abgewartet. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

afterEach(() => { vi.useRealTimers(); });

describe('Story 5: Lead (Oberfläche)', () => {
  it('[S5-AC1] Nachtragen: Griff, Plus-Schalter und Top', () => {
    const d = renderApp(scenario('lead-eingabe'));
    fireEvent.click(screen.getByRole('button', { name: 'Griff erhöhen' }));
    fireEvent.click(screen.getByRole('button', { name: '5 Griffe weniger' }));
    const plus = screen.getByRole('switch', { name: 'Plus: kontrollierte Bewegung zum nächsten Griff' });
    expect([d.S.st().athletes[0].hold, plus.getAttribute('aria-checked'), plus.textContent.trim()]).toEqual([27, 'true', 'Plus (+) an']);
    fireEvent.click(plus);
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Top (Umlenkung geclippt)' }));
    expect([screen.getByRole('button', { name: 'Top (Umlenkung geclippt)' }).getAttribute('aria-pressed'), screen.getByRole('switch').disabled]).toEqual(['true', true]);
    expect(screen.getByText('Höhe Top')).toBeTruthy();
  });

  it('[S5-AC2] [S5-AC3] [S5-AC6] Live: Start, Griffe tippen, Versuch beenden, Antwort wählen', () => {
    const st = scenario('lead-eingabe'); st.athletes[1].hold = 0;
    const d = renderApp(Object.assign(st, { mode: 'live', sel: { id: 2, k: 0 } }));
    fireEvent.click(screen.getByRole('button', { name: 'Start – verlässt den Boden' }));
    expect(screen.getByText('Klettert')).toBeTruthy();
    for (let n = 1; n <= 3; n++) { act(() => { d.clock.t += 5000; }); fireEvent.click(screen.getByRole('button', { name: new RegExp('Griff ' + n + ' kontrolliert') })); }
    expect(screen.getByLabelText('Ergebnis 3').textContent).toBe('3');
    act(() => { d.clock.t += 2000; });
    fireEvent.click(screen.getByRole('button', { name: 'Versuch beendet' }));
    const ask = screen.getByRole('group', { name: 'Wie endete der Versuch?' });
    expect(texts(ask.querySelectorAll('button')).map(t => t.slice(0, 2))).toEqual(['3K', '3+']);
    fireEvent.click(screen.getByRole('button', { name: /Bewegung Richtung Griff 4/ }));
    expect(screen.getByRole('status').textContent).toBe('Gespeichert: 3+');
    expect([d.S.st().athletes[1].time, d.S.st().athletes[1].plus]).toEqual([17, true]);
    expect(texts(screen.getByRole('list', { name: 'Protokoll (neueste zuerst)' }).querySelectorAll('li'))).toEqual(['0:17Ergebnis: 3+', '0:17Versuch beendet', '0:15Griff 3 kontrolliert']);
    fireEvent.click(screen.getByRole('button', { name: 'Ergebnis ändern' }));
    expect(screen.getByRole('group', { name: 'Wie endete der Versuch?' })).toBeTruthy();
  });

  it('[S5-AC4] Doppeltipp wird in der Oberfläche gemeldet (role="status")', () => {
    const st = scenario('lead-eingabe'); st.athletes[1].hold = 0;
    const d = renderApp(Object.assign(st, { mode: 'live', sel: { id: 2, k: 0 } }));
    fireEvent.click(screen.getByRole('button', { name: 'Start – verlässt den Boden' }));
    act(() => { d.clock.t += 3000; });
    fireEvent.click(screen.getByRole('button', { name: /Griff 1 kontrolliert/ }));
    act(() => { d.clock.t += 300; });
    fireEvent.click(screen.getByRole('button', { name: /Griff 2 kontrolliert/ }));
    expect(screen.getByRole('status').textContent).toBe('Doppeltipp ignoriert: Griff 1 ist schon erfasst.');
    expect(d.S.st().athletes[1].hold).toBe(1);
  });

  it('[S5-AC5] Halten für Top: Zeigerereignisse an der großen Schaltfläche', () => {
    vi.useFakeTimers();
    const st = scenario('lead-eingabe'); st.athletes[1].hold = 0;
    const d = renderApp(Object.assign(st, { mode: 'live', sel: { id: 2, k: 0 } }));
    fireEvent.click(screen.getByRole('button', { name: 'Start – verlässt den Boden' }));
    const btn = screen.getByRole('button', { name: /Griff 1 kontrolliert/ });
    expect(btn.getAttribute('aria-describedby')).toBe('lp-hint');
    expect(document.getElementById('lp-hint').textContent).toBe('Tippen = nächster Griff · 2 Sekunden halten = Top');
    fireEvent.pointerDown(btn, { pointerType: 'touch' });
    expect(screen.getByRole('button', { name: /Weiter halten für Top/ })).toBeTruthy();
    act(() => { d.clock.t += 2000; vi.advanceTimersByTime(2000); });
    expect(screen.getByRole('status').textContent).toBe('Gespeichert: Top');
    expect(d.S.st().athletes[1]).toMatchObject({ top: true, lst: 'fertig', time: 2 });
  });

  it('[S5-AC7] Zeitablauf beendet den Versuch in der Oberfläche von selbst', () => {
    vi.useFakeTimers();
    const d = renderApp(scenario('lead-live', 1800000000000), 'mobile', { now: 1800000000000 });
    expect(screen.getByRole('timer').textContent).toBe('4:18');
    act(() => { d.clock.t += 258000; vi.advanceTimersByTime(500); });
    expect(screen.getByText('Zeit abgelaufen – Versuch beendet.')).toBeTruthy();
    expect(screen.getByText('Wie endete der Versuch?')).toBeTruthy();
  });

  it('[S5-AC8] Finale: Kletterzeit korrigieren', () => {
    const d = renderApp(scenario('tablet-lead'));
    fireEvent.click(screen.getByRole('button', { name: 'Kletterzeit 10 Sekunden mehr' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kletterzeit 1 Sekunde weniger' }));
    expect(d.S.st().athletes[0].time).toBe(223);
    expect(screen.getByRole('group', { name: 'Kletterzeit (korrigierbar)' }).textContent).toContain('3:43');
  });
});
