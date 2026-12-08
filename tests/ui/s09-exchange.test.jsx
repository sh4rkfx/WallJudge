// @vitest-environment jsdom
/* Story 9 (#10): Austausch in der Oberfläche, Kamera-Dialog als Komponente. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, within, act } from '@testing-library/react';
import { renderApp, texts } from './render.jsx';
import { scenario, golden } from '../fixtures.mjs';

afterEach(() => { vi.useRealTimers(); });
const X = golden.exchange;
const camera = (results) => { const tracks = [{ stop: vi.fn() }]; return { tracks, scan: { stream: { getTracks: () => tracks }, detector: { detect: vi.fn(async () => results.shift() || []) } } }; };

describe('Story 9: Austausch (Oberfläche)', () => {
  it('[S9-AC5] Öffnen mit #w=…: Vorschau erscheint, das Fragment verschwindet aus der Adresse, nichts wird übernommen', () => {
    window.history.replaceState(null, '', '/walljudge?x=1#w=' + X.setup.encoded);
    const d = renderApp();
    expect(window.location.href.endsWith('/walljudge?x=1')).toBe(true);
    expect(window.location.hash).toBe('');
    expect(screen.getByRole('region', { name: 'Setup übernehmen?' })).toBeTruthy();
    expect(d.S.st().athletes).toEqual([]);
    window.history.replaceState(null, '', '/');
  });

  it('[S9-AC5] Ohne Daten im Fragment bleibt die Adresse unberührt', () => {
    window.history.replaceState(null, '', '/walljudge#abschnitt');
    renderApp();
    expect(window.location.hash).toBe('#abschnitt');
    expect(screen.queryByRole('region', { name: /übernehmen/ })).toBe(null);
    window.history.replaceState(null, '', '/');
  });

  it('[S9-AC6] Vorschau mit „Verwerfen“ und „Setup übernehmen“', () => {
    const d = renderApp({ tab: 'austausch' });
    fireEvent.change(screen.getByLabelText('Link einfügen'), { target: { value: X.setup.link } });
    const box = screen.getByRole('region', { name: 'Setup übernehmen?' });
    expect(texts(box.querySelectorAll('p'))).toEqual(['West Cup Boulder • AK weiblich · Qualifikation · 4 Boulder', '4 Athleten: MOSER Anna, LEITNER Ben, WIMMER Clara, BRANDL Dora']);
    expect(texts(within(box).getAllByRole('button'))).toEqual(['Verwerfen', 'Setup übernehmen']);
    expect(screen.getByLabelText('Link einfügen').value).toBe('');
    fireEvent.click(within(box).getByRole('button', { name: 'Setup übernehmen' }));
    expect(d.S.st().athletes).toHaveLength(4);
    expect(screen.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' })).toBeTruthy();
  });

  it('[S9-AC8] „Lässt sich nicht übernehmen“ hat nur „Verwerfen“', () => {
    renderApp(Object.assign(scenario('austausch'), { comp: 'zzz' }));
    fireEvent.change(screen.getByLabelText('Link einfügen'), { target: { value: 'w=' + X.boulderResults.encoded } });
    const box = screen.getByRole('region', { name: 'Lässt sich nicht übernehmen' });
    expect(texts(within(box).getAllByRole('button'))).toEqual(['Verwerfen']);
    fireEvent.click(within(box).getByRole('button'));
    expect(screen.getByRole('status').textContent).toBe('Verworfen.');
  });

  it('[S9-AC9] Übersicht je Boulder und Liste „Eingelesen“', () => {
    renderApp(Object.assign(scenario('austausch'), { recv: [{ f: 'Lena Hofer', bs: [2], at: new Date(2026, 11, 7, 18, 45).getTime(), sg: 1, n: 4, got: new Date(2026, 11, 7, 19, 1).getTime() }] }));
    expect(screen.getByText('B1: dieses Gerät · B2: dieses Gerät · B3: Lena Hofer · B4: offen')).toBeTruthy();
    expect(texts(screen.getByRole('list', { name: 'Eingelesen' }).querySelectorAll('li'))).toEqual(['B3 · Lena Hofer · unterschrieben 18:45 Uhr · eingelesen 19:01 Uhr']);
  });

  it('[S9-AC10] [S9-AC11] Teilen: QR-Code als SVG, WhatsApp-Link, „Link kopieren“', () => {
    renderApp(scenario('austausch'));
    expect(screen.getByRole('heading', { name: 'Austausch zwischen Geräten' })).toBeTruthy();
    expect(screen.getByText('Setup und Ergebnisse per QR-Code oder WhatsApp weitergeben. Die Daten gehen an keinen Server.')).toBeTruthy();
    const qr = screen.getByRole('img', { name: 'QR-Code: Ergebnisse B1, B2' });
    expect([qr.tagName.toLowerCase(), qr.querySelector('path').getAttribute('d').startsWith('M4 4h7v1h-7z')]).toEqual(['svg', true]);
    const wa = screen.getByRole('link', { name: 'Per WhatsApp senden' });
    expect([wa.getAttribute('href').startsWith('https://wa.me/?text=Wertung%20West%20Cup'), wa.getAttribute('target'), wa.getAttribute('rel')]).toEqual([true, '_blank', 'noopener']);
    expect(screen.getByRole('button', { name: 'Link kopieren' })).toBeTruthy();
    expect(texts(screen.getByRole('group', { name: 'Was teilen?' }).querySelectorAll('button'))).toEqual(['Meine Ergebnisse', 'Setup']);
    fireEvent.click(screen.getByRole('button', { name: 'Setup' }));
    expect(screen.getByRole('img', { name: 'QR-Code: Setup' })).toBeTruthy();
  });

  it('[S9-AC12] Ohne Kamera-Unterstützung erklärt ein Text den anderen Weg (jsdom kennt keinen BarcodeDetector)', async () => {
    renderApp(scenario('austausch'));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Mit Kamera scannen' })); });
    expect(screen.getByRole('status').textContent).toBe('Dieser Browser kann QR-Codes nicht selbst lesen. Scanne den Code mit der Kamera-App – er enthält einen Link, der die Wertung öffnet und die Daten einliest. Oder füge den Link unten ein.');
    expect(screen.queryByRole('dialog')).toBe(null);
  });

  it('[S9-AC12] Kamera-Dialog: erkannter Code führt zur Vorschau und beendet die Kamera', async () => {
    vi.useFakeTimers();
    const d = renderApp({ tab: 'austausch' });
    const cam = camera([[], [{ rawValue: X.setup.link }]]);
    await act(async () => { d.S.setState({ scan: cam.scan }); });
    const dlg = screen.getByRole('dialog', { name: 'QR-Code scannen' });
    expect(within(dlg).getByText('QR-Code des anderen Geräts ins Bild halten')).toBeTruthy();
    expect(document.activeElement).toBe(within(dlg).getByRole('button', { name: 'Abbrechen' }));
    expect(dlg.querySelector('video').srcObject).toBe(cam.scan.stream);
    await act(async () => { await vi.advanceTimersByTimeAsync(250); });
    expect(screen.queryByRole('dialog')).toBe(null);
    expect(screen.getByRole('region', { name: 'Setup übernehmen?' })).toBeTruthy();
    expect([cam.tracks[0].stop.mock.calls.length > 0, d.S.st().athletes.length]).toEqual([true, 0]);
  });

  it('[S9-AC12] „Abbrechen“ schließt den Dialog und stoppt die Kamera', async () => {
    vi.useFakeTimers();
    const d = renderApp({ tab: 'austausch' });
    const cam = camera([]);
    await act(async () => { d.S.setState({ scan: cam.scan }); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' })); });
    expect(screen.queryByRole('dialog')).toBe(null);
    expect(cam.tracks[0].stop).toHaveBeenCalled();
    const calls = cam.scan.detector.detect.mock.calls.length;
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(cam.scan.detector.detect.mock.calls.length).toBe(calls);
  });

  it('[S9-AC14] Beim Bedienen in jsdom wird kein fetch ausgelöst', async () => {
    const spy = vi.fn(); vi.stubGlobal('fetch', spy);
    const d = renderApp(scenario('austausch'));
    fireEvent.click(screen.getByRole('button', { name: 'Setup' }));
    fireEvent.change(screen.getByLabelText('Link einfügen'), { target: { value: X.setup.link } });
    fireEvent.click(screen.getByRole('button', { name: 'Setup übernehmen' }));
    act(() => d.S.upd({ tab: 'rangliste' }));
    expect(spy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
