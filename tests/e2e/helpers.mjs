/* Hilfen für Browser-Tests: Stand vorgeben, Anfragen mitschreiben. */
import { scenario } from '../fixtures.mjs';
import { toSaved } from '../../src/walljudge/core/model.mjs';

/* Legt den Stand vor dem ersten Laden in den localStorage (nur einmal je Seite). */
export async function seed(page, sc, patch) {
  const raw = toSaved(Object.assign(scenario(sc, Date.now()), patch || {}));
  await page.addInitScript((r) => { if (!sessionStorage.getItem('wj-seeded')) { localStorage.setItem('walljudge-v1', r); sessionStorage.setItem('wj-seeded', '1'); } }, raw);
}

export async function open(page, hash) {
  await page.goto('/walljudge' + (hash || ''));
  await page.getByRole('tablist').first().waitFor();
}

/* Schreibt jede Anfrage der Seite mit. */
export function record(page) {
  const all = [];
  page.on('request', r => all.push({ url: r.url(), method: r.method(), body: r.postData() || '' }));
  return all;
}

export const WIDTHS = { mobile: [390, 844], 'tablet-hoch': [820, 1180], 'tablet-quer': [1180, 820], desktop: [1440, 900] };
