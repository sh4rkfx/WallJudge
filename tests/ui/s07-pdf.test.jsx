// @vitest-environment jsdom
/* Story 7 (#8): Schaltflächen für das Jury-Protokoll. */
import { describe, it, expect } from 'vitest';
import { screen, within, act } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario } from '../fixtures.mjs';

describe('Story 7: Jury-Protokoll (Oberfläche)', () => {
  it('[S7-AC7] [S7-AC8] Nach der Unterschrift stehen „Jury-Protokoll senden“ und „Als PDF speichern“ bereit; Meldungen erscheinen als role="status"', () => {
    const d = renderApp(scenario('abgeschlossen'));
    const lock = screen.getByRole('region', { name: 'Eingabe gesperrt' });
    expect(texts(within(lock).getAllByRole('button'))).toEqual(['Jury-Protokoll senden', 'Als PDF speichern', 'Eingabe wieder öffnen']);
    act(() => d.S.upd({ pdfMsg: 'Gespeichert: Jury-Protokoll.pdf' }));
    expect(within(screen.getByRole('region', { name: 'Eingabe gesperrt' })).getAllByRole('status').map(e => e.textContent)).toContain('Gespeichert: Jury-Protokoll.pdf');
  });
});
