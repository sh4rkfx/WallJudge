// @vitest-environment jsdom
/* Story 4 (#5): Boulder live in der Oberfläche. Die Uhr wird gestellt, nicht abgewartet. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderApp } from './render.jsx';
import { scenario } from '../fixtures.mjs';

afterEach(() => { vi.useRealTimers(); });

describe('Story 4: Boulder live (Oberfläche)', () => {
  const start = () => { const st = scenario('eingabe'); st.athletes[3].dns = false; return renderApp(Object.assign(st, { sel: { id: 4, k: 0 } })); };

  it('[S4-AC1] Umschalten auf „Live“ zeigt Zähler und Schaltflächen', () => {
    const d = start();
    fireEvent.click(screen.getByRole('button', { name: 'Live' }));
    expect(screen.getByRole('button', { name: 'Live' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Noch kein Versuch')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Neuer Versuch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Neuer Versuch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zone gehalten' }));
    fireEvent.click(screen.getByRole('button', { name: 'Top' }));
    expect(d.S.st().athletes[3].b[0]).toMatchObject({ z: 2, t: 2, a: 2 });
    expect(screen.getByText('24,9 Punkte · T2 z2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Letzten Versuch zurücknehmen' }));
    expect(d.S.st().athletes[3].b[0]).toMatchObject({ z: 0, t: 0, a: 1 });
  });

  it('[S4-AC5] Der Countdown läuft in der Anzeige mit (role="timer")', () => {
    vi.useFakeTimers();
    const d = start();
    fireEvent.click(screen.getByRole('button', { name: 'Live' }));
    expect(screen.getByRole('timer', { name: 'Restzeit am Boulder' }).textContent).toBe('5:00');
    fireEvent.click(screen.getByRole('button', { name: 'Zeit starten' }));
    act(() => { d.clock.t += 90000; vi.advanceTimersByTime(500); });
    expect(screen.getByRole('timer').textContent).toBe('3:30');
    fireEvent.click(screen.getByRole('button', { name: 'Zeit zurücksetzen' }));
    expect(screen.getByRole('timer').textContent).toBe('5:00');
  });

  it('[S4-AC6] Zeit abgelaufen: Meldung, „Neuer Versuch“ aria-disabled, Zone weiter möglich', () => {
    vi.useFakeTimers();
    const d = start();
    fireEvent.click(screen.getByRole('button', { name: 'Live' }));
    fireEvent.click(screen.getByRole('button', { name: 'Neuer Versuch' }));
    act(() => { d.clock.t += 300000; vi.advanceTimersByTime(500); });
    expect(screen.getByRole('status').textContent).toBe('Zeit abgelaufen. Kein neuer Versuch mehr – Zone oder Top im laufenden Versuch kannst du noch eintragen.');
    const neu = screen.getByRole('button', { name: 'Neuer Versuch' });
    expect([neu.getAttribute('aria-disabled'), neu.disabled]).toEqual(['true', false]);
    fireEvent.click(neu);
    expect(d.S.st().athletes[3].b[0].a).toBe(1);
    expect(screen.getByRole('button', { name: 'Zone gehalten' }).getAttribute('aria-disabled')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Zone gehalten' }));
    expect(d.S.st().athletes[3].b[0].z).toBe(1);
  });
});
