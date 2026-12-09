// @vitest-environment jsdom
/* Story 11 (#12): Logo und Kopfzeile (Referenztest 06). Metadaten und Weiterleitung prüft tests/e2e/s11-meta.spec.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from './render.jsx';
import { device } from '../helpers.mjs';
import { scenario, HANDOFF } from '../fixtures.mjs';

const size = (style) => { const m = style.match(/height: (\d+)px; width: (\d+)px/); return [Number(m[1]), Number(m[2])]; };

describe('Story 11: Logo und Kopfzeile', () => {
  it('[S11-AC1] Referenztest 06: Das Logo steht genau einmal in der Kopfzeile, als SVG mit role="img" und Namen', () => {
    const { container } = renderApp(scenario('eingabe'));
    const logos = screen.getAllByRole('img', { name: 'WallJudge' });
    expect(logos).toHaveLength(1);
    expect([logos[0].tagName.toLowerCase(), logos[0].getAttribute('viewBox'), logos[0].closest('header') !== null]).toEqual(['svg', '7.11 5.52 283.55 60.06', true]);
    const link = screen.getByRole('link', { name: 'johannesvollmer.de' });
    expect([link.getAttribute('href'), link.parentElement.textContent]).toEqual(['https://johannesvollmer.de/', 'johannesvollmer.de / walljudge']);
    expect(container.querySelector('header').firstChild.firstChild.firstChild).toBe(logos[0]);
  });

  it('[S11-AC1] Das Logo entspricht reference/logo/WallJudge-Logo.svg (gleiche Pfade und Farben)', () => {
    const ref = fs.readFileSync(path.join(HANDOFF, 'logo/WallJudge-Logo.svg'), 'utf8');
    const { container } = renderApp();
    const paths = Array.from(container.querySelectorAll('header svg path')).map(p => p.getAttribute('d'));
    expect(paths).toHaveLength(4);
    paths.forEach(d => expect(ref).toContain(d));
    expect(Array.from(container.querySelectorAll('header svg path')).map(p => p.getAttribute('stroke') || p.getAttribute('fill'))).toEqual(['#22383C', '#FFFFFF', '#C97B4A', '#22383C']);
  });

  it.each([['mobile', 28], ['tablet-hoch', 36], ['tablet-quer', 36], ['desktop', 44]])('[S11-AC2] Ohne Titel im Layout %s: Logo %i px hoch, Überschrift nur für Screenreader', (layout, h) => {
    const v = device(scenario('eingabe')).v(layout);
    expect([v.noTitle, v.hasTitle, size(v.logoStyle)[0]]).toEqual([true, false, h]);
    const { container } = renderApp(scenario('eingabe'), layout);
    const h1 = container.querySelectorAll('h1');
    expect([h1.length, h1[0].textContent, h1[0].style.width, h1[0].style.overflow]).toEqual([1, 'WallJudge', '1px', 'hidden']);
    expect(container.querySelector('header svg').style.height).toBe(h + 'px');
  });

  it.each([['mobile', 22, '24px'], ['tablet-hoch', 24, '28px'], ['tablet-quer', 24, '28px'], ['desktop', 28, '36px']])('[S11-AC3] Mit Titel im Layout %s: Logo %i px hoch, Titel als h1 in %s', (layout, h, font) => {
    const { container } = renderApp(scenario('abgeschlossen'), layout);
    const h1 = container.querySelectorAll('h1');
    expect([h1.length, h1[0].textContent, h1[0].style.fontSize, h1[0].style.fontWeight]).toEqual([1, 'West Cup Boulder • AK weiblich', font, '600']);
    expect(h1[0].style.fontFamily).toContain('IBM Plex Sans Condensed');
    expect(container.querySelector('header svg').style.height).toBe(h + 'px');
    const logo = container.querySelector('header svg');
    expect(logo.compareDocumentPosition(h1[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('[S11-AC4] Referenztest 06: Das Logo behält sein Seitenverhältnis', () => {
    for (const layout of ['mobile', 'tablet-quer', 'desktop']) for (const sc of ['eingabe', 'abgeschlossen']) {
      const [h, w] = size(device(scenario(sc)).v(layout).logoStyle);
      expect(Math.abs(w / h - 283.55 / 60.06)).toBeLessThan(0.05);
    }
  });

  it('[S11-AC5] App-Symbol liegt lokal bereit: Favicon, Apple-Touch-Icon und Bild für Open Graph stammen aus reference/logo', () => {
    const pub = path.join(process.cwd(), 'public/walljudge');
    for (const [file, src] of [['icon.svg', 'WallJudge-App-Symbol.svg'], ['icon-16.png', 'WallJudge-App-Symbol-16.png'], ['icon-32.png', 'WallJudge-App-Symbol-32.png'], ['icon-192.png', 'WallJudge-App-Symbol-192.png'], ['icon-512.png', 'WallJudge-App-Symbol-512.png'], ['apple-touch-icon.png', 'WallJudge-App-Symbol-180.png']]) {
      expect(fs.readFileSync(path.join(pub, file)).equals(fs.readFileSync(path.join(HANDOFF, 'logo', src)))).toBe(true);
    }
  });
});
