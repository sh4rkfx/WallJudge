// @vitest-environment jsdom
/* Story 2 (#3): Setup in der Oberfläche. */
import { describe, it, expect } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

describe('Story 2: Setup (Oberfläche)', () => {
  it('[S2-AC2] Leerer Start: Karte „Wie fängst du an?“ mit beiden Wegen', () => {
    renderApp();
    expect(screen.getByText('Wie fängst du an?')).toBeTruthy();
    expect(screen.getByText('Als Jurypräsident oder wenn du allein wertest: Athleten, Runde und Boulder hier eintragen.')).toBeTruthy();
    expect(screen.queryByText('Wettbewerb')).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Wettbewerb anlegen' }));
    expect(screen.queryByText('Wie fängst du an?')).toBe(null);
    expect(screen.getByRole('heading', { name: 'Wettbewerb' })).toBeTruthy();
  });

  it('[S2-AC2] „Setup vom Jurypräsidenten übernehmen“ führt zum Tab Austausch', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Setup vom Jurypräsidenten übernehmen' }));
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Austausch');
  });

  it('[S2-AC3] Reihenfolge im Setup: Titel, Disziplin, Altersklasse, Geschlecht, Vorschau; Runde, Anzahl, Zeit; Athletenliste', () => {
    const { container } = renderApp(scenario('setup'));
    const all = container.textContent;
    const marks = ['Titel optional', 'Disziplin', 'Altersklasse optional', 'Geschlecht optional', 'Titel im Jury-Protokoll:', 'Runde', 'Boulder in dieser Runde', 'Zeit je Boulder', 'Athletinnen und Athleten (4)', 'Athlet hinzufügen', 'Fertig – zur Eingabe', 'Alles wird automatisch gespeichert – nur auf diesem Gerät.'];
    const pos = marks.map(m => all.indexOf(m));
    expect(pos.every(p => p >= 0)).toBe(true);
    expect(pos.slice().sort((a, b) => a - b)).toEqual(pos);
    expect(texts(container.querySelectorAll('h3'))).toEqual(['Wettbewerb', 'Runde', 'Athletinnen und Athleten (4)']);
  });

  it('[S2-AC3] Lead zeigt Griffzahl und Kletterzeit statt Boulder-Anzahl', () => {
    const { container } = renderApp(scenario('setup-lead'));
    expect(container.textContent).toContain('Nummerierte Griffe');
    expect(container.textContent).toContain('Kletterzeit je Route');
    expect(container.textContent).not.toContain('Boulder in dieser Runde');
    expect(container.textContent).toContain('World Climbing: 6 Minuten je Route in jeder Runde. Nationale Ausschreibungen können abweichen.');
  });

  it('[S2-AC4] Die Schaltflächen − und + ändern Anzahl und Zeit', () => {
    const d = renderApp(scenario('setup'));
    fireEvent.click(screen.getByRole('button', { name: 'Mehr Boulder' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zeit je Boulder um 30 Sekunden verkürzen' }));
    expect([d.S.st().nB, d.S.st().limitB]).toEqual([5, 270]);
    expect(within(screen.getByRole('group', { name: 'Zeit je Boulder' })).getByText('4:30')).toBeTruthy();
  });

  it('[S2-AC6] Die Vorschau „Titel im Jury-Protokoll“ folgt den Eingaben', () => {
    const { container } = renderApp(scenario('setup'));
    fireEvent.change(screen.getByPlaceholderText('z. B. West Cup'), { target: { value: 'West Cup' } });
    fireEvent.click(screen.getByRole('button', { name: 'AK' }));
    fireEvent.click(screen.getByRole('button', { name: 'weiblich' }));
    expect(container.querySelector('strong').textContent).toBe('West Cup Boulder • AK weiblich');
    expect(screen.getByRole('button', { name: 'AK' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('West Cup Boulder • AK weiblich');
  });

  it('[S2-AC7] Athleten-Zeile mit Startnummer, Name, Vorrunde und Löschen', () => {
    const d = renderApp(scenario('setup'));
    expect(screen.getByLabelText('Startnummer von MOSER Anna').value).toBe('12');
    expect(screen.getByLabelText('Name von Athlet 1').value).toBe('Anna Moser');
    expect(screen.getByLabelText('Platz in der Vorrunde für MOSER Anna')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Athlet hinzufügen' }));
    fireEvent.change(screen.getByLabelText('Name von Athlet 5'), { target: { value: 'Eva de Vries' } });
    expect(screen.getByRole('button', { name: 'DE VRIES Eva entfernen' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'MOSER Anna entfernen' }));
    expect(d.S.st().athletes.map(a => a.name)).toEqual(['Ben Leitner', 'Clara Wimmer', 'Dora Brandl', 'Eva de Vries']);
    fireEvent.click(screen.getByRole('button', { name: 'Qualifikation' }));
    expect(screen.queryByLabelText('Platz in der Vorrunde für LEITNER Ben')).toBe(null);
  });

  it('[S2-AC8] Doppelte Startnummer: Meldung mit role="alert", Felder als ungültig markiert', () => {
    renderApp(scenario('setup'));
    expect(screen.queryByRole('alert')).toBe(null);
    fireEvent.change(screen.getByLabelText('Startnummer von LEITNER Ben'), { target: { value: '12' } });
    expect(screen.getByRole('alert').textContent).toBe('Startnummer 12 ist doppelt vergeben.');
    expect(screen.getByLabelText('Startnummer von MOSER Anna').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('Startnummer von WIMMER Clara').getAttribute('aria-invalid')).toBe('false');
  });

  it('[S2-AC11] Rückfrage vor dem Löschen: alertdialog mit Abbrechen und Löschen', () => {
    const d = renderApp(scenario('setup'));
    fireEvent.click(screen.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }));
    const dlg = screen.getByRole('alertdialog');
    expect(dlg.textContent).toContain('Neu beginnen? Athletinnen, Athleten, Ergebnisse, Notizen und Unterschrift werden gelöscht. Das lässt sich nicht rückgängig machen.');
    expect(screen.queryByRole('button', { name: 'Neuen Wettbewerb beginnen' })).toBe(null);
    fireEvent.click(within(dlg).getByRole('button', { name: 'Abbrechen' }));
    expect([screen.queryByRole('alertdialog'), d.S.st().athletes.length]).toEqual([null, 4]);
    fireEvent.click(screen.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Löschen und neu beginnen' }));
    expect(screen.getByText('Wie fängst du an?')).toBeTruthy();
  });

  it('[S2-AC12] Keine Beispieldaten: „Beispiel laden“ kommt nicht vor', () => {
    const d = renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Wettbewerb anlegen' }));
    expect(d.container.textContent).toContain('Noch niemand eingetragen. Füge unten die Athletinnen und Athleten hinzu.');
    expect(d.container.textContent).not.toMatch(/Beispiel/);
    expect(d.S.st().athletes).toEqual([]);
  });
});
