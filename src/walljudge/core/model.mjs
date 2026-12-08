/* Datenmodell: Athlet, leerer Wettbewerb, Speicherformat. Reine Funktionen ohne DOM und ohne Uhr. */
import { isMine } from './scoring.mjs';

export const STORAGE_KEY = 'walljudge-v1';

/* Athlet. b: je Boulder { z, t, a, na } (Zone-Versuch, Top-Versuch, gezählte Versuche, kein Versuch),
   live kommen t0 (Start der Boulderzeit) und over (Zeit abgelaufen) dazu. Lead: hold, plus, top, time, log, lst, t0, tEnd. */
export function mk(id, name, b, hold, plus, prev, time) {
  const bb = [];
  for (let i = 0; i < 8; i++) { const p = (b && b[i]) || [0, 0, 0]; bb.push({ z: p[0], t: p[1], a: p[2] || 0, na: false }); }
  return { id: id, name: name, b: bb, hold: hold || 0, plus: !!plus, top: false, prev: prev || 0, time: time || 0, note: '', dns: false, bib: '', log: [], lst: 'bereit', t0: 0, tEnd: 0 };
}

/* Wettbewerbskennung: 6 Zeichen Basis 36. rand liefert eine Zahl in [0, 1). */
export function newCompId(rand) {
  return (rand().toString(36).slice(2, 8) + '000000').slice(0, 6);
}

/* Leerer Start. */
export function initialState(comp) {
  return {
    disc: 'boulder', tab: 'setup', nB: 4, R: 40, limit: 360, limitB: 300, final: false, round: 'quali',
    mine: [true, true, true, true, true, true, true, true], mineOpen: false, mineSet: false,
    amend: [], comp: comp, recv: [], athletes: [], mode: 'nach', nextId: 1,
    title: '', sex: '', age: '', signer: '', sig: [], signed: null,
    /* flüchtig – wird nicht gespeichert */
    sel: null, blocked: null, last: null, closing: false, resetAsk: false, xOut: null, inbox: null, xMsg: '', outMsg: '', pdfMsg: ''
  };
}

/* Genau diese Felder bleiben auf dem Gerät gespeichert. */
export const KEEP = ['disc', 'tab', 'nB', 'R', 'limit', 'limitB', 'final', 'round', 'mine', 'athletes', 'mode', 'nextId', 'title', 'sex', 'age', 'signer', 'sig', 'signed', 'amend', 'comp', 'recv', 'mineOpen', 'mineSet', 'imported', 'startOwn', 'signerOk'];

/* Beim Laden gelten flüchtige Felder nicht. */
export const VOLATILE = { sel: null, blocked: null, closing: false, resetAsk: false, pdfMsg: '', inbox: null, xMsg: '', outMsg: '' };

export function toSaved(s) {
  const o = { v: 1 };
  KEEP.forEach(k => { o[k] = s[k]; });
  return JSON.stringify(o);
}

/* Ungültige oder fremde Daten ergeben null – nie einen Fehler. */
export function fromSaved(raw) {
  try {
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || o.v !== 1 || !Array.isArray(o.athletes)) return null;
    delete o.v;
    return o;
  } catch (e) { return null; }
}

/* Live-Protokoll Lead: Das Ergebnis wird nur aus dem Protokoll abgeleitet. */
export function derive(log) {
  let hold = 0, plus = false, top = false;
  log.forEach(e => {
    if (e.k === 'hold' && e.n > hold) hold = e.n;
    if (e.k === 'res') { plus = e.r === 'plus'; top = e.r === 'top'; }
  });
  return { hold: hold, plus: plus, top: top };
}

/* Rotationsreihenfolge für Zurück/Weiter: erst alle am selben Boulder, dann der nächste Boulder.
   Nur eigene Boulder; DNS wird übersprungen (außer dem gerade ausgewählten Athleten). */
export function order(s) {
  const ids = s.athletes.filter(a => !a.dns || (s.sel && a.id === s.sel.id)).map(a => a.id);
  if (!s.sel) return [];
  if (s.disc === 'boulder' && s.sel.k >= 0) { const o = []; for (let k = 0; k < s.nB; k++) if (isMine(s, k)) ids.forEach(id => o.push({ id: id, k: k })); return o.length ? o : [{ id: s.sel.id, k: s.sel.k }]; }
  return ids.map(id => ({ id: id, k: s.sel.k }));
}
