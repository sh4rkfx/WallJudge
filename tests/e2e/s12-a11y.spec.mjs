/* Story 12 (#13): Tastaturfokus im Browser und keine fremden Hosts im Produktions-Build. */
import { test, expect } from '@playwright/test';
import { open, seed, record } from './helpers.mjs';

test('[S12-AC1] Tastaturfokus ist sichtbar und unterscheidet sich vom Auswahlring', async ({ page }) => {
  await seed(page, 'eingabe'); await open(page);
  const styleOf = (loc) => loc.evaluate(e => { const c = getComputedStyle(e); return { outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, offset: c.outlineOffset, shadow: c.boxShadow }; });
  const selected = page.getByRole('button', { name: /MOSER Anna, Boulder 2/ });
  await selected.click();
  await page.mouse.click(5, 5);
  const before = await styleOf(selected);
  expect(before.outline.startsWith('none')).toBe(true);
  expect(before.shadow).toContain('rgb(201, 123, 74)');
  await page.keyboard.press('Tab');
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e); return { key: e.tagName + ':' + (e.getAttribute('role') || '') + ':' + (e.getAttribute('aria-disabled') || ''), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, offset: c.outlineOffset, inApp: !!e.closest('.wj-root') }; });
    if (f && f.inApp) {
      expect(f.outline).toBe('solid 3px rgb(74, 107, 112)');
      expect(f.offset).toBe('3px');
      seen.add(f.key);
    }
    await page.keyboard.press('Tab');
  }
  expect(seen.size).toBeGreaterThan(3);
  expect([...seen].some(x => x.startsWith('A:'))).toBe(true);
  expect([...seen].some(x => x.includes(':tab:'))).toBe(true);
  expect([...seen].some(x => x.endsWith(':true'))).toBe(true); // gesperrter Chip bleibt erreichbar
  await selected.focus();
  const both = await styleOf(selected);
  expect(both.shadow).toContain('rgb(201, 123, 74)');
});

test('[S12-AC1] Ein Mausklick zeigt keinen Tastaturfokus', async ({ page }) => {
  await seed(page, 'eingabe'); await open(page);
  const btn = page.getByRole('button', { name: /LEITNER Ben, Boulder 1/ });
  await btn.click();
  expect(await btn.evaluate(e => getComputedStyle(e).outlineStyle)).toBe('none');
});

test('[S12-AC2] [S12-AC6] Mit der Tastatur: Tab wechseln, gesperrten Chip auslösen und die Erklärung bekommen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, 'eingabe'); await open(page);
  await page.getByRole('tab', { name: 'Eingabe' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Rangliste' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Rangliste' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await page.getByRole('button', { name: /MOSER Anna, Boulder 2/ }).click();
  const chip = page.getByRole('group', { name: 'Top im Versuch' }).getByRole('button', { name: 'Top im 1. Versuch, nicht möglich' });
  await chip.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.wj-root').getByRole('alert')).toContainText('Top im 1. Versuch geht nicht');
});

test('[S12-AC3] Rückfrage per Tastatur: Fokus im Dialog, Escape bricht ab', async ({ page }) => {
  await seed(page, 'setup'); await open(page);
  await page.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog').getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByLabel('Name von Athlet 1')).toHaveValue('Anna Moser');
});

test('[S12-AC8] Produktions-Build: keine Anfrage an fremde Hosts; IBM Plex kommt vom eigenen Host', async ({ page }) => {
  const reqs = record(page);
  await seed(page, 'tablet'); await open(page);
  await page.getByRole('button', { name: /MOSER Anna, Boulder 2/ }).click();
  await page.getByRole('tab', { name: 'Austausch' }).click();
  await page.getByRole('tab', { name: 'Setup' }).click();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  const hosts = [...new Set(reqs.filter(r => !/^(data|blob):/.test(r.url)).map(r => new URL(r.url).host))];
  expect(hosts).toEqual(['localhost:3210']);
  const fonts = reqs.filter(r => /\.woff2?(\?|$)/.test(r.url)).map(r => r.url);
  expect(fonts.length).toBeGreaterThan(0);
  expect(fonts.some(u => /ibm-plex-sans/.test(u)) && fonts.some(u => /ibm-plex-mono/.test(u))).toBe(true);
  const loaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')));
  expect([...new Set(loaded)].sort()).toEqual(['IBM Plex Mono', 'IBM Plex Sans', 'IBM Plex Sans Condensed']);
  expect(await page.locator('link[href*="fonts.googleapis"], script[src^="http"]').count()).toBe(0);
  expect(await page.getByRole('heading', { name: 'Setup' }).evaluate(e => getComputedStyle(e).fontFamily)).toContain('IBM Plex Sans Condensed');
});
