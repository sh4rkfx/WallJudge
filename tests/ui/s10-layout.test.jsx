// @vitest-environment jsdom
/* Story 10 (#11): Vier Layouts. Hier der Aufbau je Layout; die Maße im Browser prüft tests/e2e/s10-layout.spec.mjs. */
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { layoutFor } from '../../src/walljudge/ui/useLayout.mjs';
import { device } from '../helpers.mjs';
import { scenario } from '../fixtures.mjs';

describe('Story 10: Layouts', () => {
  it.each([[320, 'mobile'], [390, 'mobile'], [767, 'mobile'], [768, 'tablet-hoch'], [820, 'tablet-hoch'], [1023, 'tablet-hoch'], [1024, 'tablet-quer'], [1180, 'tablet-quer'], [1279, 'tablet-quer'], [1280, 'desktop'], [1440, 'desktop'], [2560, 'desktop']])('[S10-AC1] [S10-AC2] [S10-AC3] [S10-AC4] Breite %i px ergibt das Layout „%s“', (w, layout) => {
    expect(layoutFor(w)).toBe(layout);
  });

  it('[S10-AC1] Handy: vier Tabs, eine Spalte, Rand 16 px; Eingabe und Rangliste getrennt', () => {
    renderApp(Object.assign(scenario('eingabe'), { sel: null }), 'mobile');
    expect(texts(screen.getAllByRole('tab'))).toEqual(['Setup', 'Eingabe', 'Rangliste', 'Austausch']);
    expect([screen.queryByRole('region', { name: 'Eingabe' }) !== null, screen.queryByRole('region', { name: 'Rangliste' })]).toEqual([true, null]);
    const v = device(scenario('eingabe')).v('mobile');
    expect([v.wrapStyle, v.mainStyle]).toEqual(['padding: 16px 16px 32px; box-sizing: border-box', 'display: flex; flex-direction: column; gap: 16px']);
  });

  it('[S10-AC2] Tablet hoch: drei Tabs im Kopf, Eingabe und Rangliste untereinander, Rand 24 px', () => {
    const { container } = renderApp(Object.assign(scenario('eingabe'), { sel: null }), 'tablet-hoch');
    expect(texts(screen.getAllByRole('tab'))).toEqual(['Setup', 'Wertung', 'Austausch']);
    expect(container.querySelector('header [role="tablist"]')).toBeTruthy();
    expect([screen.queryByRole('region', { name: 'Eingabe' }) !== null, screen.queryByRole('region', { name: 'Rangliste' }) !== null]).toEqual([true, true]);
    const v = device(scenario('eingabe')).v('tablet-hoch');
    expect([v.wrapStyle, v.mainStyle]).toEqual(['padding: 24px 24px 32px; box-sizing: border-box', 'display: flex; flex-direction: column; gap: 24px']);
  });

  it('[S10-AC3] Tablet quer: zwei Spalten, Rangliste 400 px, Abstand 24 px; Eingabe als Matrix mit Kopfzeile', () => {
    const d = renderApp(Object.assign(scenario('tablet'), { sel: null }), 'tablet-quer');
    expect(d.v('tablet-quer').mainStyle).toBe('display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 24px; align-items: start');
    expect(d.v('tablet-quer').mHead.map(h => h.label)).toEqual(['Athlet', 'B1', 'B2', 'B3', 'B4', 'B5', 'Punkte']);
    expect(screen.getByText('Tippe auf ein Feld, um ein Ergebnis einzutragen. „Weiter“ springt in Rotationsreihenfolge: erst alle am selben Boulder, dann der nächste Boulder.')).toBeTruthy();
    expect(screen.getByText('Boulder · Halbfinale · 5 Boulder · 5:00 je Boulder · 3 am Start')).toBeTruthy();
  });

  it('[S10-AC4] Desktop: Rangliste 440 px, Inhalt höchstens 1280 px, Rand 40 und 64 px', () => {
    const v = device(scenario('eingabe')).v('desktop');
    expect(v.mainStyle).toBe('display: grid; grid-template-columns: minmax(0, 1fr) 440px; gap: 24px; align-items: start');
    expect(v.wrapStyle).toBe('max-width: 1280px; margin: 0 auto; padding: 40px 64px 64px; box-sizing: border-box');
    expect(v.leftStyle).toContain('padding: 24px; border: 1px solid #D0D7E0; border-radius: 4px');
    expect(v.leftStyle).toContain('box-shadow: 0 1px 2px rgba(26,26,26,0.06)');
  });

  it('[S10-AC5] Tippflächen je Layout: Segmente und Chips 44/52 px, Primärschaltflächen 52/56 px, Lead-Live 104/120 px', () => {
    const px = (style, prop) => Number(style.match(new RegExp('(?:^|; )' + prop + ': (\\d+)px'))[1]);
    for (const [layout, seg, prim, live] of [['mobile', 44, 52, 104], ['tablet-hoch', 52, 56, 120], ['tablet-quer', 52, 56, 120], ['desktop', 52, 56, 120]]) {
      const v = device(scenario('setup')).v(layout);
      expect([layout, px(v.roundSwitch[0].style, 'min-height'), px(v.ageChips[0].style, 'min-height'), px(v.primBtnStyle, 'min-height')]).toEqual([layout, seg, seg, prim]);
      const l = device(scenario('lead-live', 1800000000000), { now: 1800000000000 }).v(layout);
      expect(px(l.ll.nextStyle, 'min-height')).toBe(live);
      const b = device(scenario('eingabe')).v(layout);
      expect(px(b.zChips[0].style, 'height')).toBeGreaterThanOrEqual(layout === 'mobile' ? 44 : 52);
      expect(px(b.tabs[0].style, 'min-height')).toBeGreaterThanOrEqual(layout === 'mobile' ? 44 : 52);
    }
  });

  it('[S10-AC6] Keine feste Höhe: Die Seite scrollt normal', () => {
    for (const layout of ['mobile', 'tablet-hoch', 'tablet-quer', 'desktop']) {
      const root = device(scenario('eingabe')).v(layout).rootStyle;
      expect(root).toContain('min-height: 100vh');
      expect(root).not.toMatch(/(^|; )height:|overflow-y/);
    }
  });
});
