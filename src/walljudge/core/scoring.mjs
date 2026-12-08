/* Wertung nach World Climbing (Event Regulations V3, 01/2026): Boulder Annex C §7.1 A–C, Lead Annex A §7.3.
   Reine Funktionen: kein DOM, kein window, keine Uhr. Punkte in ganzen Zehnteln (250 = 25,0). */
import { f, nm as nameOf } from './format.mjs';

export function sB(z, t) {
  if (t > 0 && z > t) return { p: 0, st: 'invalid', d: 0 };
  if (t > 0) return { p: Math.max(0, 250 - (t - 1)), st: 'top', d: t - 1 };
  if (z > 0) return { p: Math.max(0, 100 - (z - 1)), st: 'zone', d: z - 1 };
  return { p: 0, st: 'none', d: 0 };
}

export function code(c) { if (c.na) return 'k. V.'; const r = sB(c.z, c.t); return r.st === 'top' ? 'T' + c.t : r.st === 'zone' ? 'Z' + c.z : r.st === 'invalid' ? '!' : '–'; }

export function desc(c) {
  const r = sB(c.z, c.t);
  if (r.st === 'invalid') return 'ungültig, Zone nach dem Top';
  const parts = [];
  if (c.z) parts.push('Zone im ' + c.z + '. Versuch');
  if (c.t) parts.push('Top im ' + c.t + '. Versuch');
  if (!parts.length) parts.push('nichts erreicht');
  return parts.join(', ') + ', ' + f(r.p) + ' Punkte';
}

export function cellTxt(c) { if (c.na) return 'k. V.'; if (!c.z && !c.t) return 'leer'; const r = sB(c.z, c.t); return f(r.p) + ' (' + [c.t ? 'T' + c.t : '', c.z ? 'z' + c.z : ''].filter(Boolean).join(' ') + ')'; }

export function isMine(s, k) { return s.disc !== 'boulder' || !s.mine || s.mine[k] !== false; }

export function mineList(s) { const o = []; for (let k = 0; k < s.nB; k++) if (isMine(s, k)) o.push(k); return o; }

export function hasRes(s) { return s.athletes.some(a => s.disc === 'lead' ? (a.hold || a.top) : mineList(s).some(k => a.b[k] && (a.b[k].z || a.b[k].t || a.b[k].na))); }

export function ev(a, i, s) {
  const nm = nameOf(a, i);
  if (s.disc === 'lead') {
    const top = !!a.top;
    const key = top ? 2 * s.R + 2 : 2 * a.hold + (a.plus ? 1 : 0);
    const lab = top ? 'Top' : (a.hold === 0 ? '–' : a.hold + (a.plus ? '+' : ''));
    return { a: a, nm: nm, key: key, lab: lab, prev: s.round === 'quali' ? 0 : a.prev, time: a.time };
  }
  let tot = 0, tops = 0, zones = 0, inv = 0, tAtt = 0, zAtt = 0, ded = 0; const per = [];
  for (let k = 0; k < s.nB; k++) {
    const c = a.b[k]; const r = sB(c.z, c.t); per.push(r); tot += r.p; ded += r.d || 0;
    if (r.st === 'top') { tops++; tAtt += c.t; }
    /* Zonen auch auf getoppten Bouldern (wie Austria Climbing); Top ohne Zone: Zone gilt mit dem Top-Versuch */
    if (r.st === 'zone' || r.st === 'top') { zones++; zAtt += c.z || c.t; }
    if (r.st === 'invalid') inv++;
  }
  return { a: a, nm: nm, key: tot, lab: f(tot), tops: tops, zones: zones, inv: inv, per: per, prev: s.round === 'quali' ? 0 : a.prev, tAtt: tAtt, zAtt: zAtt, ded: ded };
}

export function cmpD(x, y, s) {
  if (x.key !== y.key) return { d: y.key - x.key, by: 'key' };
  if (x.prev && y.prev && x.prev !== y.prev) return { d: x.prev - y.prev, by: 'cb' };
  if (s.disc === 'boulder') {
    if (x.tAtt !== y.tAtt) return { d: x.tAtt - y.tAtt, by: 'tAtt' };
    if (x.zAtt !== y.zAtt) return { d: x.zAtt - y.zAtt, by: 'zAtt' };
  }
  return { d: 0, by: 'none' };
}

export function rank(s) {
  const all = s.athletes.map((a, i) => ev(a, i, s));
  const act = all.filter(e => !e.a.dns), dnsL = all.filter(e => e.a.dns);
  let so = act.slice().sort((x, y) => cmpD(x, y, s).d);
  /* Lead, Medaillenphase: Podiums-Gleichstand nach Countback per Kletterzeit (Annex A §7.3 B) */
  const useTime = s.disc === 'lead' && s.final;
  if (useTime) {
    let i = 0; const out = [];
    while (i < so.length) {
      let j = i + 1; while (j < so.length && cmpD(so[i], so[j], s).d === 0) j++;
      let g = so.slice(i, j);
      if (i < 3 && g.length > 1) g = g.slice().sort((x, y) => (x.time || 1e9) - (y.time || 1e9));
      g.forEach(e => { e.grpStart = i; }); out.push.apply(out, g); i = j;
    }
    so = out;
  }
  const tb = (x, y) => useTime && x.grpStart < 3 && x.grpStart === y.grpStart && x.time && y.time && x.time !== y.time;
  so.forEach((e, i) => {
    const p = so[i - 1];
    e.place = (p && cmpD(p, e, s).d === 0 && !tb(p, e)) ? p.place : i + 1;
  });
  so.forEach(e => {
    e.tieWith = so.filter(o => o !== e && o.key === e.key);
    e.unresolved = so.some(o => o !== e && o.place === e.place);
  });
  dnsL.forEach(e => { e.place = null; e.tieWith = []; e.unresolved = false; e.isDns = true; });
  so = so.concat(dnsL);
  so.tb = tb;
  return so;
}
