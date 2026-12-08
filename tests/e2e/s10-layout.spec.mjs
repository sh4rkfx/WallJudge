/* Story 10 (#11): Vier Layouts im Browser – Maße, Spalten, Tippflächen. Bildschirmfotos landen in test-results/screens/. */
import { test, expect } from '@playwright/test';
import { open, seed, WIDTHS } from './helpers.mjs';

const box = async (loc) => loc.first().boundingBox();

test('[S10-AC1] Handy 390 px: eine Spalte, vier Tabs, Rand 16 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 'eingabe'); await open(page);
  await expect(page.getByRole('tab')).toHaveText(['Setup', 'Eingabe', 'Rangliste', 'Austausch']);
  const card = await box(page.getByRole('region', { name: 'Eingabe' }));
  expect([card.x, card.width]).toEqual([16, 358]);
  await expect(page.getByRole('region', { name: 'Rangliste' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('[S10-AC2] Tablet hoch 820 px: Tabs rechts im Kopf, Eingabe und Rangliste untereinander, Rand 24 px', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await seed(page, 'tablet'); await open(page);
  await expect(page.getByRole('tab')).toHaveText(['Setup', 'Wertung', 'Austausch']);
  const tabs = await box(page.locator('header [role=tablist]')), e = await box(page.getByRole('region', { name: 'Eingabe' })), r = await box(page.getByRole('region', { name: 'Rangliste' }));
  expect(tabs.y + tabs.height).toBeLessThanOrEqual(e.y);
  expect([e.x, Math.round(e.width)]).toEqual([24, 772]);
  expect(r.y).toBeGreaterThan(e.y + e.height);
  /* Wie im Prototyp (reference/screens/tablet-hoch-live-zaehlen.png): Ist die Zeile mit den Eckdaten zu lang, rutschen die Tabs im Kopf unter das Logo. */
  expect(Math.round(tabs.x + tabs.width)).toBeLessThanOrEqual(820 - 24);
});

test('[S10-AC2] Tablet hoch: Passen Logo und Eckdaten nebeneinander, stehen die Tabs rechts im Kopf', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await seed(page, 'lead-rangliste'); await open(page);
  const tabs = await box(page.locator('header [role=tablist]')), logo = await box(page.locator('header').getByRole('link', { name: 'johannesvollmer.de' }));
  expect(Math.round(tabs.x + tabs.width)).toBe(820 - 24);
  expect(tabs.y).toBeLessThan(logo.y + logo.height + 40);
});

test('[S10-AC3] Tablet quer 1180 px: zwei Spalten, Rangliste 400 px, Abstand 24 px', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await seed(page, 'tablet'); await open(page);
  const e = await box(page.getByRole('region', { name: 'Eingabe' })), right = await box(page.locator('section[aria-labelledby=rang-h]').locator('..'));
  expect([e.x, Math.round(e.width), Math.round(right.width), Math.round(right.x - (e.x + e.width))]).toEqual([24, 708, 400, 24]);
  expect(Math.abs(right.y - e.y)).toBeLessThan(1);
});

test('[S10-AC4] Desktop 1440 px: Rangliste 440 px, Inhalt höchstens 1280 px, Rand 40 und 64 px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await seed(page, 'tablet'); await open(page);
  const e = await box(page.getByRole('region', { name: 'Eingabe' })), right = await box(page.locator('section[aria-labelledby=rang-h]').locator('..')), head = await box(page.locator('header'));
  expect([e.x, Math.round(right.width), Math.round(right.x + right.width), head.y]).toEqual([80 + 64, 440, 1440 - 80 - 64, 40]);
  await page.setViewportSize({ width: 2000, height: 900 });
  const wide = await box(page.locator('header'));
  expect(Math.round(wide.width)).toBe(1280 - 128);
});

test('[S10-AC1] [S10-AC4] Das Layout folgt der Fensterbreite ohne Neuladen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 'eingabe'); await open(page);
  await expect(page.getByRole('tab')).toHaveCount(4);
  await page.setViewportSize({ width: 1300, height: 844 });
  await expect(page.getByRole('tab')).toHaveCount(3);
  await page.setViewportSize({ width: 767, height: 844 });
  await expect(page.getByRole('tab')).toHaveCount(4);
});

for (const [layout, seg, prim] of [['mobile', 44, 52], ['tablet-hoch', 52, 56], ['tablet-quer', 52, 56], ['desktop', 52, 56]]) {
  test('[S10-AC5] Tippflächen im Layout ' + layout + ': Segmente und Chips ' + seg + ' px, Primärschaltflächen ' + prim + ' px', async ({ page }) => {
    await page.setViewportSize({ width: WIDTHS[layout][0], height: WIDTHS[layout][1] });
    await seed(page, 'setup'); await open(page);
    const h = async (loc) => Math.round((await box(loc)).height);
    expect(await h(page.getByRole('button', { name: 'Halbfinale' }))).toBe(seg);
    expect(await h(page.getByRole('button', { name: 'U15' }))).toBe(seg);
    expect(await h(page.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }))).toBe(prim);
    for (const t of await page.getByRole('tab').all()) expect(Math.round((await t.boundingBox()).height)).toBeGreaterThanOrEqual(layout === 'mobile' ? 44 : 52);
    const small = await page.locator('.wj-root button, .wj-root a[target]').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent || e.getAttribute('aria-label'), h: Math.round(r.height), w: Math.round(r.width) }; }).filter(x => x.h < 44 || x.w < 44));
    expect(small).toEqual([]);
  });
}

test('[S10-AC5] Live-Schaltfläche im Lead: 104 px auf dem Handy, 120 px auf dem Tablet', async ({ page }) => {
  for (const [w, want] of [[390, 104], [1180, 120]]) {
    await page.setViewportSize({ width: w, height: 844 });
    await seed(page, 'lead-eingabe'); await open(page);
    await page.getByRole('button', { name: /LEITNER Ben, erreichter Griff/ }).click();
    await page.getByRole('button', { name: 'Live' }).click();
    await page.getByRole('button', { name: 'Start – verlässt den Boden' }).click();
    expect(Math.round((await box(page.getByRole('button', { name: /kontrolliert/ }))).height)).toBe(want);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  }
});

test('[S10-AC6] Die Seite scrollt normal: Inhalt bestimmt die Höhe', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await seed(page, 'setup'); await open(page);
  const m = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, root: document.querySelector('.wj-root').getBoundingClientRect().height, overflow: getComputedStyle(document.querySelector('.wj-root')).overflowY }));
  expect(m.doc).toBeGreaterThan(1200);
  expect(Math.round(m.root)).toBe(m.doc);
  expect(m.overflow).toBe('visible');
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
});

/* Zustände der Vorlagen in reference/screens/, je Breite. Der Abgleich der Bilder ist eine Sichtprüfung (die Vorlagen zeigen eine Ersatzschrift). */
const SHOTS = [['mobil-erste-nutzung-leeres-setup', 'mobile', 'leer'], ['mobil-setup', 'mobile', 'setup'], ['mobil-boulder-eingabe', 'mobile', 'eingabe'], ['mobil-rangliste-mit-gleichstand', 'mobile', 'gleichstand'], ['mobil-lead-eingabe-mit-plus', 'mobile', 'lead-eingabe'], ['mobil-lead-rangliste-mit-countback', 'mobile', 'lead-rangliste'],
  ['mobil-abgeschlossen-pdf-senden', 'mobile', 'abgeschlossen'], ['mobil-austausch-setup-verteilen', 'mobile', 'austausch-setup'], ['mobil-austausch-ergebnisse-teilen', 'mobile', 'austausch'], ['mobil-schiedsrichter-eigene-boulder-waehlen', 'mobile', 'nach-setup'], ['mobil-teilwertung-andere-boulder-gesperrt', 'mobile', 'teil'],
  ['tablet-matrix-und-rangliste', 'tablet-quer', 'tablet'], ['tablet-setup-lead', 'tablet-quer', 'setup-lead'], ['tablet-lead-finale-mit-kletterzeit', 'tablet-quer', 'tablet-lead'], ['tablet-gesperrt-und-pdf', 'tablet-quer', 'tablet-abgeschlossen'], ['tablet-hoch-matrix', 'tablet-hoch', 'tablet'], ['desktop-matrix-und-rangliste', 'desktop', 'desktop']];
test('[S10-AC7] Bildschirmfotos der Vorlagen-Zustände in den vier Breiten', async ({ browser }) => {
  test.setTimeout(120000);
  for (const [name, layout, sc] of SHOTS) {
    const ctx = await browser.newContext({ viewport: { width: WIDTHS[layout][0], height: WIDTHS[layout][1] }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await seed(page, sc); await open(page);
    await page.evaluate(() => document.fonts.ready);
    const shot = await page.screenshot({ path: 'test-results/screens/' + name + '.png', fullPage: true });
    expect(shot.length).toBeGreaterThan(5000);
    expect([name, errors]).toEqual([name, []]);
    expect([name, await page.getByRole('tab').count()]).toEqual([name, layout === 'mobile' ? 4 : 3]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await ctx.close();
  }
});
