/* Story 2 (#3): /walljudge im Browser – ohne Anmeldung, Stand bleibt auf dem Gerät. */
import { test, expect } from '@playwright/test';
import { open } from './helpers.mjs';

test('[S2-AC1] /walljudge ist ohne Anmeldung erreichbar und zeigt das Setup', async ({ page }) => {
  const res = await page.goto('/walljudge');
  expect(res.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Setup' })).toBeVisible();
  await expect(page.getByText('Wie fängst du an?')).toBeVisible();
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await expect(page.getByText(/anmelden|login/i)).toHaveCount(0);
});

test('[S2-AC9] Eingaben überstehen das Neuladen; [S2-AC11] Neu beginnen leert den Speicher', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Wettbewerb anlegen' }).click();
  await page.getByPlaceholder('z. B. West Cup').fill('West Cup');
  await page.getByRole('button', { name: 'Finale', exact: true }).click();
  await page.getByRole('button', { name: 'Athlet hinzufügen' }).click();
  await page.getByLabel('Name von Athlet 1').fill('Anna Moser');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('West Cup Boulder');
  await expect(page.getByLabel('Name von Athlet 1')).toHaveValue('Anna Moser');
  await expect(page.getByRole('button', { name: 'Finale', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(Object.keys(await page.evaluate(() => Object.assign({}, localStorage)))).toEqual(['walljudge-v1']);
  await page.getByRole('button', { name: 'Neuen Wettbewerb beginnen' }).click();
  await page.getByRole('button', { name: 'Löschen und neu beginnen' }).click();
  await expect(page.getByText('Wie fängst du an?')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Wie fängst du an?')).toBeVisible();
});

test('[S2-AC10] Fremde Daten im Speicher: leerer Start ohne Fehler', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('walljudge-v1', '{"kaputt":'));
  await open(page);
  await expect(page.getByText('Wie fängst du an?')).toBeVisible();
  expect(errors).toEqual([]);
});
