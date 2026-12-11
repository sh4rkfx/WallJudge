/* Beispieldaten aus dem Prototyp (seed, tieSet, leadSet, sampleSig). Nur für Tests – nicht in der ausgelieferten Seite. */
import fs from 'node:fs';
import path from 'node:path';
import { mk, initialState, derive } from '../src/walljudge/core/model.mjs';

export const HANDOFF = path.join(process.cwd(), 'docs/walljudge-handoff/reference');
/* Die Vorlagen nennen noch die alte Adresse johannesvollmer.de/walljudge; seit #32 gilt GitHub Pages.
   Beide Adressen sind gleich lang, so bleiben die Beispiel-PDFs bis auf diese Stelle Byte für Byte gültig. */
export const OLD_ADDR = 'johannesvollmer.de/walljudge', NEW_ADDR = 'sh4rkfx.github.io/WallJudge/';
const OLD_LINK = 'https://johannesvollmer.de/walljudge#w=', NEW_LINK = 'https://sh4rkfx.github.io/WallJudge/#w=';
export const golden = JSON.parse(fs.readFileSync(path.join(HANDOFF, 'golden/golden.json'), 'utf8').replaceAll(OLD_LINK, NEW_LINK));
/** Beispiel-PDF aus der Vorlage, mit der neuen Adresse (#32). */
export const refPdf = (n) => Buffer.from(fs.readFileSync(path.join(HANDOFF, 'pdf-beispiele', n)).toString('latin1').replaceAll(OLD_ADDR, NEW_ADDR), 'latin1');

export function bibs(list, nums) { list.forEach((a, i) => { a.bib = nums[i] ? String(nums[i]) : ''; }); return list; }

export function tieSet() {
  return bibs([mk(1, 'Anna Moser', [[1, 1], [2, 3], [1, 0], [3, 0]]), mk(2, 'Ben Leitner', [[1, 2], [1, 2], [2, 0], [1, 0]]), mk(3, 'Clara Wimmer', [[1, 1], [1, 0], [2, 3], [2, 0]]), Object.assign(mk(4, 'Dora Brandl'), { dns: true })], [12, 7, 23, 4]);
}

export function leadSet() {
  return bibs([mk(1, 'Anna Moser', null, 31, true, 3), mk(2, 'Ben Leitner', null, 29, false, 2), mk(3, 'Clara Wimmer', null, 31, true, 1)], [12, 7, 23]);
}

export function sampleSig() {
  const a = [], b = [], c = [];
  for (let x = 60; x <= 200; x += 6) a.push([x, Math.round(140 - 55 * Math.abs(Math.sin((x - 60) / 30)) - (x - 60) * 0.12)]);
  for (let x = 210; x <= 430; x += 6) b.push([x, Math.round(128 - 26 * Math.sin((x - 210) / 14) - 10 * Math.cos((x - 210) / 37))]);
  for (let x = 80; x <= 470; x += 10) c.push([x, Math.round(168 - (x - 80) * 0.05)]);
  return [a, b, c];
}

export const SIGNED_AT = new Date(2026, 11, 7, 19, 5).getTime();
export const AMEND_AT = new Date(2026, 11, 7, 18, 42).getTime();
const NOTE = 'B2: Start fraglich – Fuß auf dem Volumen? Video prüfen';

/* Szenarien des Prototyps (seed). now wird nur für laufende Versuche gebraucht. */
export function scenario(sc, now) {
  const s = Object.assign(initialState('demo01'), { tab: 'eingabe', round: 'halb', nextId: 5 });
  const B = (o) => Object.assign(s, { disc: 'boulder' }, o);
  const Lead = (o) => Object.assign(s, { disc: 'lead' }, o);
  const west = { title: 'West Cup', sex: 'weiblich', age: 'AK' };
  if (sc === 'leer') return Object.assign(s, { tab: 'setup', round: 'quali' });
  if (sc === 'setup') return B({ tab: 'setup', athletes: tieSet() });
  if (sc === 'setup-lead') return Lead({ tab: 'setup', athletes: leadSet() });
  if (sc === 'eingabe') return B({ athletes: tieSet(), sel: { id: 1, k: 1 } });
  if (sc === 'gleichstand') return B({ tab: 'rangliste', athletes: tieSet() });
  if (sc === 'lead-eingabe') return Lead({ athletes: leadSet(), sel: { id: 1, k: 0 } });
  if (sc === 'lead-rangliste') return Lead({ tab: 'rangliste', athletes: leadSet() });
  if (sc === 'lead-live' || sc === 'lead-pruefen') {
    const end = sc === 'lead-pruefen'; const t0 = now - (end ? 151000 : 102000); const log = [{ k: 'start', t: t0 }];
    for (let n = 1; n <= 23; n++) log.push({ k: 'hold', n: n, t: t0 + n * 4200 });
    const a = leadSet(); const x = a[0];
    if (end) log.push({ k: 'fall', t: t0 + 151000 });
    Object.assign(x, derive(log), { log: log, lst: end ? 'ende' : 'klettert', t0: t0, tEnd: end ? t0 + 151000 : 0, time: 0 });
    x.note = 'Griff 19: Expresse spät geclippt – Last Clipping Position mit JP klären';
    return Lead({ mode: 'live', athletes: a, sel: { id: 1, k: 0 } });
  }
  if (sc === 'tablet' || sc === 'desktop') { const a = tieSet(); if (sc === 'tablet') a[1].note = NOTE; return B({ nB: 5, athletes: a, sel: { id: 1, k: 1 } }); }
  if (sc === 'tablet-live') { const a = tieSet(); a[0].b[4] = { z: 2, t: 0, a: 3, t0: now - 95000 }; return B({ nB: 5, athletes: a, sel: { id: 1, k: 4 }, mode: 'live' }); }
  if (sc === 'tablet-lead') { const a = leadSet(); a[0].prev = 0; a[2].prev = 0; a[0].time = 214; a[2].time = 198; return Lead({ final: true, round: 'finale', athletes: a, sel: { id: 1, k: 0 } }); }
  if (sc === 'abschluss' || sc === 'tablet-abschluss' || sc === 'abgeschlossen' || sc === 'tablet-abgeschlossen') {
    const a = tieSet(); a[1].note = NOTE;
    const base = Object.assign({ athletes: a }, west);
    if (sc === 'abschluss') return B(Object.assign(base, { closing: true }));
    const sig = sampleSig();
    if (sc === 'tablet-abschluss') return B(Object.assign(base, { closing: true, signer: 'Kim Berger', sig: sig }));
    return B(Object.assign(base, { tab: 'eingabe', signer: 'Kim Berger', signed: { name: 'Kim Berger', sig: sig, at: SIGNED_AT }, amend: sc === 'tablet-abgeschlossen' ? [{ name: 'Kim Berger', at: AMEND_AT }] : [] }));
  }
  if (sc === 'teil' || sc === 'tablet-teil') {
    const a = tieSet(); a[3].dns = false; a[3].b[0] = { z: 0, t: 0, a: 0, na: true };
    return B(Object.assign({ athletes: a, round: 'quali', mine: [true, true, false, false, true, true, true, true], tab: 'eingabe', closing: sc === 'tablet-teil', signer: 'Kim Berger', sig: sc === 'tablet-teil' ? sampleSig() : [] }, west));
  }
  if (sc === 'austausch' || sc === 'austausch-setup') {
    const a = tieSet(); a[3].dns = false;
    return B(Object.assign({ athletes: sc === 'austausch-setup' ? a.map(x => mk(x.id, x.name, null, 0, false, x.prev)) : a, round: 'quali', mine: [true, true, false, false, true, true, true, true], tab: 'austausch', signer: sc === 'austausch' ? 'Kim Berger' : '', xOut: sc === 'austausch' ? 'res' : 'setup' }, west));
  }
  if (sc === 'nach-setup') {
    const a = tieSet().map(x => mk(x.id, x.name, null, 0, false, x.prev));
    return B(Object.assign({ athletes: a, round: 'quali', mine: [false, true, false, false, false, false, false, false], mineOpen: true, mineSet: true, tab: 'eingabe' }, west));
  }
  throw new Error('Unbekanntes Szenario: ' + sc);
}

/* Speicher wie localStorage, aber im Test einsehbar. */
export function memoryStorage(initial) {
  const data = Object.assign({}, initial || {});
  return { data: data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
}
