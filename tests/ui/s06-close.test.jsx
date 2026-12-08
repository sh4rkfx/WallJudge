// @vitest-environment jsdom
/* Story 6 (#7): Abschluss und Unterschrift in der Oberfläche. */
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario, sampleSig } from '../fixtures.mjs';

describe('Story 6: Abschluss (Oberfläche)', () => {
  it('[S6-AC1] „Eingabe abschließen“ öffnet die Prüfliste; Symbole und Stufen für Screenreader', () => {
    renderApp(Object.assign(scenario('teil'), { sel: null }));
    fireEvent.click(screen.getByRole('button', { name: 'Eingabe abschließen' }));
    expect(screen.getByRole('heading', { name: 'Eingabe abschließen' })).toBeTruthy();
    const items = screen.getByRole('list', { name: 'Prüfung vor dem Abschluss' }).querySelectorAll('li');
    expect(texts(items).map(t => t.slice(0, 14))).toEqual(['✓In Ordnung: G', '!Blockiert: #4', '✓In Ordnung: D']);
    expect(screen.queryByRole('tablist')).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Zurück zur Eingabe' }));
    expect(screen.getByRole('tablist')).toBeTruthy();
  });

  it('[S6-AC3] „Als DNS markieren“ erledigt den blockierenden Punkt', () => {
    const d = renderApp(scenario('tablet-teil'));
    fireEvent.click(screen.getByRole('button', { name: 'Als DNS markieren' }));
    expect([d.S.st().athletes[3].dns, screen.queryByRole('button', { name: 'Als DNS markieren' })]).toEqual([true, null]);
    expect(screen.getByRole('button', { name: 'Unterschreiben und abschließen' }).getAttribute('aria-disabled')).toBe('false');
  });

  it('[S6-AC5] Ohne Name und Unterschrift: „Es fehlt noch: …“, Schaltfläche aria-disabled und ohne Wirkung', () => {
    const d = renderApp(scenario('abschluss'));
    expect(screen.getByText('Es fehlt noch: Name, Unterschrift.')).toBeTruthy();
    const btn = screen.getByRole('button', { name: 'Unterschreiben und abschließen' });
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(btn);
    expect(d.S.st().signed).toBe(null);
    expect(screen.getByText('Hier mit Finger oder Stift unterschreiben')).toBeTruthy();
  });

  it('[S6-AC6] Namensfeld: offen beim Tippen, übernommen beim Verlassen, danach Text mit „Ändern“', () => {
    renderApp(scenario('abschluss'));
    const field = within(screen.getByRole('group', { name: 'Schiedsrichter' })).getByLabelText('Name');
    fireEvent.change(field, { target: { value: 'Kim' } });
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Kim Berger' } });
    expect(screen.getByLabelText('Name').value).toBe('Kim Berger');
    fireEvent.blur(screen.getByLabelText('Name'));
    expect(screen.queryByLabelText('Name')).toBe(null);
    expect(screen.getByRole('group', { name: 'Schiedsrichter' }).textContent).toContain('Name: Kim BergerÄndern');
    fireEvent.click(screen.getByRole('button', { name: 'Ändern' }));
    expect(screen.getByLabelText('Name').value).toBe('Kim Berger');
  });

  it('[S6-AC7] Unterschriftsfeld: beschriftetes Bild 600 × 200, „Löschen“ leert es', () => {
    const d = renderApp(scenario('tablet-abschluss'));
    const pad = screen.getByRole('img', { name: 'Unterschrift' });
    expect([pad.getAttribute('viewBox'), pad.getAttribute('aria-describedby')]).toEqual(['0 0 600 200', 'sig-h']);
    expect(pad.querySelector('path').getAttribute('d').startsWith('M60 140 L66')).toBe(true);
    expect(screen.queryByText('Hier mit Finger oder Stift unterschreiben')).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Löschen' }));
    expect(d.S.st().sig).toEqual([]);
    expect(screen.getByText('Es fehlt noch: Unterschrift.')).toBeTruthy();
  });

  it('[S6-AC8] Nach der Unterschrift: Eingabe gesperrt mit Name, Zeitpunkt und Unterschrift; Setup gesperrt', () => {
    renderApp(scenario('tablet-abschluss'));
    fireEvent.click(screen.getByRole('button', { name: 'Unterschreiben und abschließen' }));
    const lock = screen.getByRole('region', { name: 'Eingabe gesperrt' });
    expect(within(lock).getByText('Abgeschlossen')).toBeTruthy();
    expect(within(lock).getByText('Kim Berger · 08.12.2026, 10:00 Uhr')).toBeTruthy();
    expect(within(lock).getByRole('img', { name: 'Unterschrift von Kim Berger' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Boulder 1/ })).toBe(null);
    fireEvent.click(screen.getByRole('tab', { name: 'Setup' }));
    const setup = screen.getByRole('region', { name: 'Setup gesperrt' });
    expect(setup.textContent).toContain('Wertung abgeschlossen');
    expect(setup.textContent).toContain('Unterschrieben von Kim Berger am 08.12.2026, 10:00 Uhr. Setup und Eingabe sind gesperrt, damit das Ergebnis zur Unterschrift passt.');
    expect(screen.queryByPlaceholderText('z. B. West Cup')).toBe(null);
  });

  it('[S6-AC9] „Eingabe wieder öffnen“ und neue Fassung mit Änderungsvermerk', () => {
    const d = renderApp(scenario('abgeschlossen'));
    expect(screen.getByText('Dabei wird die Unterschrift gelöscht. Nach dem erneuten Unterschreiben trägt das Jury-Protokoll einen Änderungsvermerk.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Eingabe wieder öffnen' }));
    expect(screen.queryByRole('region', { name: 'Eingabe gesperrt' })).toBe(null);
    d.S.upd({ sig: sampleSig() });
    fireEvent.click(screen.getByRole('button', { name: 'Eingabe abschließen' }));
    expect(screen.getByText(/Neue Fassung: Das Jury-Protokoll bekommt einen Änderungsvermerk zur Fassung vom 07.12.2026, 19:05 Uhr\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Unterschreiben und abschließen' }));
    expect(screen.getByText('Fassung 2 – ersetzt die Fassung vom 07.12.2026, 19:05 Uhr')).toBeTruthy();
  });
});
