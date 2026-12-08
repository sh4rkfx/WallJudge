/* Story 11 (#12): Seitentitel, Symbole, Weiterleitung und Logo im Browser. */
import { test, expect } from '@playwright/test';
import { open, seed, WIDTHS } from './helpers.mjs';
import { golden } from '../fixtures.mjs';

const X = golden.exchange;

test('[S11-AC5] Seitentitel „WallJudge“; Favicon, Apple-Touch-Icon und Open-Graph-Bild kommen lokal aus dem App-Symbol', async ({ page, request }) => {
  await page.goto('/walljudge');
  await expect(page).toHaveTitle('WallJudge');
  const href = (sel) => page.locator(sel).first().getAttribute('href');
  expect(await page.locator('link[rel="icon"]').evaluateAll(els => els.map(e => e.getAttribute('href').split('?')[0]).sort())).toEqual(['/walljudge/icon-16.png', '/walljudge/icon-192.png', '/walljudge/icon-32.png', '/walljudge/icon.svg']);
  expect((await href('link[rel="apple-touch-icon"]')).split('?')[0]).toBe('/walljudge/apple-touch-icon.png');
  expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toBe('https://johannesvollmer.de/walljudge/icon-512.png');
  expect(await page.locator('meta[property="og:title"]').getAttribute('content')).toBe('WallJudge');
  expect(await page.locator('html').getAttribute('lang')).toBe('de');
  for (const [url, type] of [['/walljudge/icon.svg', 'image/svg+xml'], ['/walljudge/icon-32.png', 'image/png'], ['/walljudge/apple-touch-icon.png', 'image/png'], ['/walljudge/icon-512.png', 'image/png']]) {
    const res = await request.get(url);
    expect([url, res.status(), res.headers()['content-type']]).toEqual([url, 200, type]);
  }
});

test('[S11-AC6] /wertung leitet dauerhaft (308) auf /walljudge um', async ({ request, page }) => {
  const res = await request.get('/wertung', { maxRedirects: 0 });
  expect([res.status(), res.headers()['location']]).toEqual([308, '/walljudge']);
  await page.goto('/wertung');
  expect(page.url()).toBe('http://localhost:3210/walljudge');
  await expect(page.getByRole('img', { name: 'WallJudge' })).toBeVisible();
});

for (const [layout, bare, titled, h1] of [['mobile', 28, 22, 24], ['tablet-hoch', 36, 24, 28], ['tablet-quer', 36, 24, 28], ['desktop', 44, 28, 36]]) {
  test('[S11-AC2] [S11-AC3] [S11-AC4] Logo im Layout ' + layout + ': ' + bare + ' px ohne Titel, ' + titled + ' px mit Titel', async ({ page }) => {
    await page.setViewportSize({ width: WIDTHS[layout][0], height: WIDTHS[layout][1] });
    await open(page);
    const logo = page.getByRole('img', { name: 'WallJudge' });
    await expect(logo).toHaveCount(1);
    let b = await logo.boundingBox();
    expect([Math.round(b.height), Math.abs(b.width / b.height - 4.72) < 0.05]).toEqual([bare, true]);
    const hidden = await page.getByRole('heading', { level: 1 }).boundingBox();
    expect([hidden.width, hidden.height]).toEqual([1, 1]);
    await expect(page.getByRole('link', { name: 'johannesvollmer.de' })).toBeVisible();
    await page.getByRole('button', { name: 'Wettbewerb anlegen' }).click();
    await page.getByPlaceholder('z. B. West Cup').fill('West Cup');
    b = await logo.boundingBox();
    expect(Math.round(b.height)).toBe(titled);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText('West Cup Boulder');
    expect(await title.evaluate(e => getComputedStyle(e).fontSize)).toBe(h1 + 'px');
    expect((await title.boundingBox()).y).toBeGreaterThan(b.y + b.height);
  });
}

test('[S11-AC1] Das Logo erscheint ohne eigene Anfrage (Inline-SVG)', async ({ page }) => {
  const urls = []; page.on('request', r => urls.push(r.url()));
  await seed(page, 'eingabe'); await open(page);
  await expect(page.locator('header svg[role=img]')).toBeVisible();
  expect(urls.filter(u => /logo/i.test(u))).toEqual([]);
});

test('[S11-AC6] Alter Link /wertung#w=… wird weitergeleitet und gelesen: Das Fragment mit den Daten bleibt erhalten', async ({ page }) => {
  await page.goto('/wertung#w=' + X.setup.encoded);
  await expect(page.getByRole('region', { name: 'Setup übernehmen?' })).toBeVisible();
  expect(page.url()).toBe('http://localhost:3210/walljudge');
});
