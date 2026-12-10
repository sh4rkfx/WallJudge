/* Story 9 (#10): Austausch im Browser – zwei Geräte, kein Server. Zugleich der Durchlauf aus der Abnahme (Abschnitt 13, Punkt 5). */
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { open, record, seed } from './helpers.mjs';
import { golden } from '../fixtures.mjs';

const X = golden.exchange;
const NAMES = ['Anna', 'Moser', 'Ben', 'Leitner', 'Kim', 'Berger', 'West'];
const linkOf = async (page) => decodeURIComponent((await page.getByRole('link', { name: 'Per WhatsApp senden' }).getAttribute('href')).split('text=')[1]).split('\n').pop();

test('[S9-AC5] Link mit Daten: Vorschau erscheint, das Fragment verschwindet aus der Adresse, übernommen wird erst auf Knopfdruck', async ({ page }) => {
  const reqs = record(page);
  await page.goto('/walljudge#w=' + X.setup.encoded);
  await expect(page.getByRole('region', { name: 'Setup übernehmen?' })).toBeVisible();
  expect(page.url()).toBe('http://localhost:3210/walljudge');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('walljudge-v1')).athletes.length)).toBe(0);
  expect(reqs.filter(r => r.url.includes('w=') || r.url.includes('demo01'))).toEqual([]);
  await page.getByRole('button', { name: 'Setup übernehmen' }).click();
  await expect(page.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' })).toBeVisible();
});

test('[S9-AC11] „Link kopieren“ legt den Link in die Zwischenablage und meldet es', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await seed(page, 'austausch-setup');
  await open(page);
  await page.getByRole('button', { name: 'Link kopieren' }).click();
  await expect(page.getByText('Link kopiert.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(X.setup.link);
});

test('[S9-AC12] Kamera verweigert: Text erklärt den anderen Weg', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  await seed(page, 'austausch-setup');
  await open(page);
  await page.getByRole('button', { name: 'Mit Kamera scannen' }).click();
  await expect(page.getByRole('status').filter({ hasText: /Kein Zugriff auf die Kamera|Dieser Browser kann QR-Codes nicht selbst lesen/ })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('[S9-AC14] [S9-AC9] Durchlauf mit zwei Geräten: Setup verteilen, werten, unterschreiben, zurückgeben, einlesen, PDF speichern – ohne Anfrage mit Daten und ohne fremde Hosts', async ({ browser }) => {
  test.setTimeout(120000);
  const phone = { viewport: { width: 390, height: 844 }, acceptDownloads: true };
  const chiefCtx = await browser.newContext(phone), judgeCtx = await browser.newContext(phone);
  const chief = await chiefCtx.newPage(), judge = await judgeCtx.newPage();
  const all = [record(chief), record(judge)];
  /* Jurypräsident: Setup anlegen */
  await open(chief);
  await chief.getByRole('button', { name: 'Wettbewerb anlegen' }).click();
  await chief.getByPlaceholder('z. B. West Cup').fill('West Cup');
  await chief.getByRole('button', { name: 'U15' }).click();
  for (const [i, n] of [[1, 'Anna Moser'], [2, 'Ben Leitner']]) { await chief.getByRole('button', { name: 'Athlet hinzufügen' }).click(); await chief.getByLabel('Name von Athlet ' + i).fill(n); }
  for (let i = 0; i < 2; i++) await chief.getByRole('button', { name: 'Weniger Boulder' }).click();
  await chief.getByRole('tab', { name: 'Austausch' }).click();
  await expect(chief.getByRole('img', { name: 'QR-Code: Setup' })).toBeVisible();
  const setupLink = await linkOf(chief);
  expect(setupLink).toMatch(/^https:\/\/sh4rkfx\.github\.io\/WallJudge\/#w=s1~/);
  /* Schiedsrichter: Setup per Link übernehmen, Boulder 2 wählen und werten */
  await judge.goto(setupLink.replace('https://sh4rkfx.github.io/WallJudge/', 'http://localhost:3210/walljudge'));
  await judge.getByRole('button', { name: 'Setup übernehmen' }).click();
  const pick = judge.getByRole('group', { name: 'Welche Boulder wertest du auf diesem Gerät?' });
  await pick.getByLabel(/Dein Name/).fill('Kim Berger');
  await pick.getByLabel(/Dein Name/).press('Tab'); // Feld verlassen: Der Name wird übernommen, die Auswahl rückt nach oben
  await pick.getByRole('button', { name: 'B2' }).click();
  await pick.getByRole('button', { name: 'Fertig' }).click();
  await judge.getByRole('button', { name: /MOSER Anna, Boulder 2/ }).click();
  await judge.getByRole('group', { name: 'Zone im Versuch' }).getByRole('button', { name: 'Zone im 2. Versuch' }).click();
  await judge.getByRole('group', { name: 'Top im Versuch' }).getByRole('button', { name: 'Top im 3. Versuch' }).click();
  await expect(judge.getByText('24,8 Punkte · T3 z2')).toBeVisible();
  await judge.getByRole('button', { name: /^Weiter/ }).click();
  await judge.getByRole('group', { name: 'Zone im Versuch' }).getByRole('button', { name: 'Zone im 1. Versuch' }).click();
  await judge.getByRole('button', { name: 'Fertig' }).click();
  /* unterschreiben */
  await judge.getByRole('button', { name: 'Eingabe abschließen' }).click();
  await expect(judge.getByText('Es fehlt noch: Unterschrift.')).toBeVisible();
  const box = await judge.getByRole('img', { name: 'Unterschrift' }).boundingBox();
  await judge.mouse.move(box.x + 40, box.y + 60); await judge.mouse.down();
  for (let i = 1; i <= 12; i++) await judge.mouse.move(box.x + 40 + i * 20, box.y + 60 + (i % 2 ? 25 : -15));
  await judge.mouse.up();
  await judge.getByRole('button', { name: 'Unterschreiben und abschließen' }).click();
  await expect(judge.getByRole('region', { name: 'Eingabe gesperrt' })).toContainText('Kim Berger');
  /* Ergebnisse zurückgeben */
  await judge.getByRole('button', { name: 'Ergebnisse an Auswerter übergeben' }).click();
  await expect(judge.getByText('Meine Ergebnisse übergeben: B2')).toBeVisible();
  const resLink = await linkOf(judge);
  /* Jurypräsident: B1 selbst werten, B2 einlesen */
  await chief.getByRole('tab', { name: 'Eingabe' }).click();
  await chief.getByRole('button', { name: /MOSER Anna, Boulder 1/ }).click();
  await chief.getByRole('group', { name: 'Top im Versuch' }).getByRole('button', { name: 'Top im 1. Versuch' }).click();
  await chief.getByRole('button', { name: /^Weiter/ }).click();
  await chief.getByRole('group', { name: 'Top im Versuch' }).getByRole('button', { name: 'Top im 2. Versuch' }).click();
  await chief.getByRole('button', { name: 'Fertig' }).click();
  await chief.getByRole('tab', { name: 'Austausch' }).click();
  await chief.getByLabel('Link einfügen').fill(resLink);
  const preview = chief.getByRole('region', { name: 'Ergebnisse übernehmen?' });
  await expect(preview).toContainText('Von Kim Berger · unterschrieben am');
  await expect(preview).toContainText('Boulder B2 für 2 Athleten');
  await expect(preview).toContainText('B2 wertest du auch auf diesem Gerät. Beim Übernehmen werden deine Werte ersetzt.');
  await preview.getByRole('button', { name: 'Ergebnisse übernehmen' }).click();
  await expect(chief.getByRole('status')).toHaveText('Übernommen: B2 von Kim Berger.');
  await expect(chief.getByRole('list', { name: 'Eingelesen' })).toContainText('B2 · Kim Berger · unterschrieben');
  await chief.getByRole('tab', { name: 'Rangliste' }).click();
  const rows = chief.getByRole('region', { name: 'Rangliste' }).locator('ol > li');
  await expect(rows.nth(0)).toContainText('MOSER Anna'); await expect(rows.nth(0)).toContainText('49,8');
  await expect(rows.nth(1)).toContainText('LEITNER Ben'); await expect(rows.nth(1)).toContainText('34,9');
  /* Jury-Protokoll auf dem Gerät des Schiedsrichters speichern */
  await judge.getByRole('tab', { name: 'Eingabe' }).click();
  const [download] = await Promise.all([judge.waitForEvent('download'), judge.getByRole('button', { name: 'Als PDF speichern' }).click()]);
  {
    expect(download.suggestedFilename()).toMatch(/^Jury-Protokoll West Cup Boulder U15 Qualifikation \d{4}-\d\d-\d\d\.pdf$/);
    const pdf = fs.readFileSync(await download.path()).toString('latin1');
    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect(pdf).toContain('gewertet auf diesem Ger\xe4t: B2 von 2 Bouldern');
    await expect(judge.getByText(/^Gespeichert: Jury-Protokoll/)).toBeVisible();
  }
  /* Netzwerk: nur der eigene Host, nur GET, nirgends Wettkampfdaten */
  for (const list of all) {
    expect(list.length).toBeGreaterThan(0);
    for (const r of list) {
      if (r.url.startsWith('blob:')) continue;
      expect(new URL(r.url).host).toBe('localhost:3210');
      expect(r.method).toBe('GET');
      expect(r.body).toBe('');
      expect(decodeURIComponent(r.url)).not.toMatch(new RegExp('w=|' + NAMES.join('|')));
    }
  }
  await chiefCtx.close(); await judgeCtx.close();
});
