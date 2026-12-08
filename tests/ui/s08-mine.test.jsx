// @vitest-environment jsdom
/* Story 8 (#9): Eigene Boulder in der Oberfläche. */
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

describe('Story 8: Eigene Boulder (Oberfläche)', () => {
  it('[S8-AC1] Auswahl oben in der Eingabe mit Chips, „Keinen – nur auswerten“, Name und „Fertig“', () => {
    const d = renderApp(scenario('nach-setup'));
    const pick = screen.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' });
    expect(texts(pick.querySelectorAll('button'))).toEqual(['B1', 'B2', 'B3', 'B4', 'Keinen – nur auswerten', 'Fertig']);
    expect(within(pick).getByRole('button', { name: 'B2' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(pick).getByText('Nur diese Boulder trägst du hier ein – und nur sie kommen in dein Jury-Protokoll.')).toBeTruthy();
    fireEvent.change(within(pick).getByLabelText(/Dein Name/), { target: { value: 'Kim Berger' } });
    fireEvent.click(within(pick).getByRole('button', { name: 'B3' }));
    fireEvent.click(within(pick).getByRole('button', { name: 'Fertig' }));
    expect(screen.getByRole('group', { name: 'Ich werte: B2, B3' })).toBeTruthy();
    expect([d.S.st().signer, d.S.st().mineOpen]).toEqual(['Kim Berger', false]);
    const eingabe = screen.getByRole('region', { name: 'Eingabe' });
    expect(eingabe.textContent.indexOf('Ich werte')).toBeLessThan(eingabe.textContent.indexOf('MOSER Anna'));
  });

  it('[S8-AC1] Im Setup gibt es die Auswahl nicht', () => {
    const { container } = renderApp(Object.assign(scenario('nach-setup'), { tab: 'setup' }));
    expect(container.textContent).not.toMatch(/Welche Boulder wertest du|Ich werte/);
  });

  it('[S8-AC2] Zugeklappt mit „Ändern“', () => {
    renderApp(Object.assign(scenario('teil'), { sel: null }));
    const g = screen.getByRole('group', { name: 'Ich werte: B1, B2' });
    fireEvent.click(within(g).getByRole('button', { name: 'Ändern' }));
    expect(screen.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' })).toBeTruthy();
  });

  it('[S8-AC4] Hinweis „Noch offen“ in der Rangliste', () => {
    renderApp(Object.assign(scenario('teil'), { tab: 'rangliste', sel: null }));
    expect(screen.getByRole('note').textContent).toBe('Noch offen: B3, B4. Ergebnisse der anderen Geräte im Tab „Austausch“ einlesen – bis dahin ist die Rangliste unvollständig.');
  });

  it('[S8-AC6] „Keinen – nur auswerten“: kein „Eingabe abschließen“', () => {
    renderApp(Object.assign(scenario('teil'), { sel: null, mineOpen: true }));
    expect(screen.getByRole('button', { name: 'Eingabe abschließen' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keinen – nur auswerten' }));
    expect(screen.queryByRole('button', { name: 'Eingabe abschließen' })).toBe(null);
    expect(screen.getByRole('button', { name: 'Keinen – nur auswerten' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('[S8-AC7] „Fertig“ ist gesperrt, bis gewählt wurde', () => {
    renderApp(Object.assign(scenario('nach-setup'), { mine: [false, false, false, false, false, false, false, false], mineSet: false }));
    const done = screen.getByRole('button', { name: 'Fertig' });
    expect(done.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(done);
    expect(screen.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'B1' }));
    expect(screen.getByRole('button', { name: 'Fertig' }).getAttribute('aria-disabled')).toBe('false');
  });
});
