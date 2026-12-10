/* Austausch per Link (QR-Code oder WhatsApp): Die Daten stehen hinter dem „#“ und gehen an keinen Server.
   Kompaktes Textformat: nur URL-sichere Zeichen, Zahlen in Basis 36, Texte prozentkodiert. */
import { bibOf, nmb, fmtName, roundLab, dDate, dTime } from './format.mjs';
import { isMine, mineList, hasRes, cellTxt } from './scoring.mjs';
import { mk } from './model.mjs';

export function enc(x) { return encodeURIComponent(String(x || '')).replace(/[!'()*._~-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, '_'); }

export function dec(x) { return decodeURIComponent(String(x || '').replace(/_/g, ' ')); }

export function pack(p) {
  const n36 = (v) => Math.max(0, Math.round(v || 0)).toString(36);
  if (p.k === 's') return ['s1', p.c, p.d, p.r, n36(p.n), n36(p.R), n36(p.l), enc(p.t), enc(p.ag), enc(p.sx), p.a.map(a => n36(a[0]) + (a[3] ? '!' : '') + (a[2] ? ':' + n36(a[2]) : '') + (a[4] ? ',' + String(a[4]).replace(/[^0-9A-Za-z]/g, '') : '') + '*' + enc(a[1])).join('.')].join('~');
  return ['r1', p.c, p.d, enc(p.f), n36(p.at), p.sg ? 1 : 0, p.bs.join(''), p.a.map(a => n36(a[0]) + (a[1] ? '!' : '') + ':' + (p.d === 'l' ? [n36(a[2]), a[3], a[4], n36(a[5])].join(',') : p.bs.map((k, j) => a[4 + j * 3] ? 'n' : n36(a[2 + j * 3]) + ',' + n36(a[3 + j * 3])).join(','))).join('.')].join('~');
}

export function unpack(str) {
  const f = str.split('~'), n = (v) => parseInt(v, 36) || 0;
  if (f[0] === 's1' && f.length === 11) return { v: 1, k: 's', c: f[1], d: f[2], r: f[3], n: n(f[4]), R: n(f[5]), l: n(f[6]), t: dec(f[7]), ag: dec(f[8]), sx: dec(f[9]),
    a: f[10] ? f[10].split('.').map(x => { const m = x.match(/^([0-9a-z]+)(!?)(?::([0-9a-z]+))?(?:,([0-9A-Za-z]+))?\*(.*)$/); if (!m) throw new Error('Athlet'); return [n(m[1]), dec(m[5]), m[3] ? n(m[3]) : 0, m[2] ? 1 : 0, m[4] || '']; }) : [] };
  if (f[0] === 'r1' && f.length === 8) {
    const bs = f[6] ? f[6].split('').map(Number) : [];
    return { v: 1, k: 'r', c: f[1], d: f[2], f: dec(f[3]), at: n(f[4]), sg: f[5] === '1' ? 1 : 0, bs: bs,
      a: f[7] ? f[7].split('.').map(x => { const m = x.match(/^([0-9a-z]+)(!?):(.*)$/); if (!m) throw new Error('Athlet'); const r = [n(m[1]), m[2] ? 1 : 0];
        if (f[2] === 'l') { const q = m[3].split(','); return r.concat([n(q[0]), q[1] === '1' ? 1 : 0, q[2] === '1' ? 1 : 0, n(q[3])]); }
        const q = m[3].split(','); let i = 0; bs.forEach(() => { if (q[i] === 'n') { r.push(0, 0, 1); i++; } else { r.push(n(q[i]), n(q[i + 1]), 0); i += 2; } }); return r; }) : [] };
  }
  throw new Error('Format');
}

/** Austausch-Adresse (#32). Alte Links mit johannesvollmer.de/walljudge#w= liest parseIn weiterhin ein. */
export const LINK = 'https://sh4rkfx.github.io/WallJudge/#w=';

export function linkOf(p) { return LINK + pack(p); }

export function pkSetup(s) { return { v: 1, k: 's', c: s.comp, d: s.disc === 'lead' ? 'l' : 'b', r: s.round || 'quali', n: s.nB, R: s.R, l: s.disc === 'lead' ? s.limit : (s.limitB || 300), t: s.title || '', ag: s.age || '', sx: s.sex || '', a: s.athletes.map(a => [a.id, a.name || '', a.prev || 0, a.dns ? 1 : 0, bibOf(a)]) }; }

export function pkRes(s) {
  const isB = s.disc !== 'lead', bs = isB ? mineList(s) : [];
  return { v: 1, k: 'r', c: s.comp, d: isB ? 'b' : 'l', f: s.signed ? s.signed.name : (s.signer || '').trim(), at: s.signed ? s.signed.at : 0, sg: s.signed ? 1 : 0, bs: bs,
    a: s.athletes.map(a => isB ? [a.id, a.dns ? 1 : 0].concat(...bs.map(k => [a.b[k].z || 0, a.b[k].t || 0, a.b[k].na ? 1 : 0])) : [a.id, a.dns ? 1 : 0, a.hold || 0, a.plus ? 1 : 0, a.top ? 1 : 0, a.time || 0]) };
}

export function parseIn(text, s) {
  const str = String(text || '').trim();
  const m = str.match(/[#&?]w=([^\s&#]+)/) || str.match(/^w=([^\s&#]+)$/) || str.match(/^([sr]1~\S+)$/);
  if (!m) return { tab: 'austausch', inbox: null, xMsg: 'Das ist kein Wertungs-Link. Er beginnt mit „https://sh4rkfx.github.io/WallJudge/#w=“.' };
  let p; try { p = unpack(m[1]); } catch (e) { return { tab: 'austausch', inbox: null, xMsg: 'Der Link ist unvollständig oder beschädigt. Bitte erneut scannen oder senden lassen.' }; }
  if (!p || p.v !== 1 || !Array.isArray(p.a)) return { tab: 'austausch', inbox: null, xMsg: 'Der Link ist nicht lesbar – vermutlich aus einer anderen Version der App. Bitte neu senden lassen.' };
  const L = (t, warn) => ({ t: t, warn: !!warn });
  const head = [p.t, p.d === 'l' ? 'Lead' : 'Boulder'].filter(Boolean).join(' ') + (p.ag || p.sx ? ' • ' + [p.ag, p.sx].filter(Boolean).join(' ') : '');
  if (p.k === 's') {
    const lines = [L(head + ' · ' + roundLab({ round: p.r }) + ' · ' + (p.d === 'l' ? p.R + ' Griffe' : p.n + ' Boulder')), L(p.a.length + ' Athleten: ' + p.a.slice(0, 6).map(x => (x[4] ? '#' + x[4] + ' ' : '') + (x[1] ? fmtName(String(x[1]).trim().replace(/\s+/g, ' ')) : 'ohne Namen')).join(', ') + (p.a.length > 6 ? ' …' : ''))];
    if (hasRes(s) || s.signed) lines.push(L('Achtung: Dieses Gerät hat schon Ergebnisse. Mit dem neuen Setup werden sie gelöscht.', true));
    return { tab: 'austausch', xMsg: '', inbox: { kind: 's', p: p, title: 'Setup übernehmen?', lines: lines, ok: true, apply: 'Setup übernehmen' } };
  }
  const lines = []; let ok = true;
  const who = p.f || 'Gerät ohne Namen';
  lines.push(L('Von ' + who + (p.sg ? ' · unterschrieben am ' + dDate(p.at) + ', ' + dTime(p.at) + ' Uhr' : ' · noch nicht unterschrieben (Zwischenstand)')));
  if (p.c !== s.comp || (p.d === 'l') !== (s.disc === 'lead')) { ok = false; lines.push(L('Gehört zu einem anderen Wettbewerb oder Setup. Beide Geräte brauchen dasselbe Setup – verteile es zuerst von hier aus.', true)); }
  else {
    lines.push(L(p.d === 'l' ? 'Lead-Route, ' + p.a.length + ' Athleten' : 'Boulder ' + p.bs.map(k => 'B' + (k + 1)).join(', ') + ' für ' + p.a.length + ' Athleten'));
    const own = p.d === 'l' ? [] : p.bs.filter(k => isMine(s, k));
    if (own.length) lines.push(L(own.map(k => 'B' + (k + 1)).join(', ') + ' wertest du auch auf diesem Gerät. Beim Übernehmen werden deine Werte ersetzt.', true));
    const conf = []; let miss = 0;
    p.a.forEach(r => {
      const a = s.athletes.find(x => x.id === r[0]); if (!a) { miss++; return; }
      const nm = nmb(a, s.athletes.indexOf(a));
      if (p.d === 'l') { if ((a.hold || a.top) && (a.hold !== r[2] || !!a.plus !== !!r[3] || !!a.top !== !!r[4])) conf.push(nm); return; }
      p.bs.forEach((k, j) => { const c = a.b[k], z = r[2 + j * 3], t = r[3 + j * 3], na = !!r[4 + j * 3]; if ((c.z || c.t || c.na) && (c.z !== z || c.t !== t || !!c.na !== na)) conf.push(nm + ' B' + (k + 1) + ': hier ' + cellTxt(c) + ', neu ' + cellTxt({ z: z, t: t, na: na })); });
    });
    if (miss) lines.push(L(miss + ' Athleten fehlen auf diesem Gerät – sie werden übersprungen.', true));
    conf.slice(0, 5).forEach(c => lines.push(L('Abweichung: ' + c, true)));
    if (conf.length > 5) lines.push(L('… und ' + (conf.length - 5) + ' weitere Abweichungen.', true));
  }
  return { tab: 'austausch', xMsg: '', inbox: { kind: 'r', p: p, title: ok ? 'Ergebnisse übernehmen?' : 'Lässt sich nicht übernehmen', lines: lines, ok: ok, apply: 'Ergebnisse übernehmen' } };
}

export function applyIn(s, now) {
  const ib = s.inbox; if (!ib || !ib.ok) return {};
  const p = ib.p;
  if (ib.kind === 's') {
    const athletes = p.a.map(r => { const a = mk(r[0], r[1], null, 0, false, r[2]); a.dns = !!r[3]; a.bib = r[4] || ''; return a; });
    return { disc: p.d === 'l' ? 'lead' : 'boulder', round: p.r, final: p.r === 'finale', nB: p.n, R: p.R, limit: p.d === 'l' ? p.l : 360, limitB: p.d === 'l' ? 300 : p.l, title: p.t, age: p.ag, sex: p.sx, comp: p.c, athletes: athletes, imported: true, startOwn: true,
      nextId: athletes.reduce((m, a) => Math.max(m, a.id), 0) + 1, recv: [], signed: null, amend: [], sig: [], mine: [false, false, false, false, false, false, false, false], mineOpen: p.d !== 'l', mineSet: false, inbox: null, sel: null, tab: p.d === 'l' ? 'eingabe' : 'eingabe',
      xMsg: '' };
  }
  const athletes = s.athletes.map(a => {
    const r = p.a.find(x => x[0] === a.id); if (!r) return a;
    const n = Object.assign({}, a, { dns: a.dns || !!r[1] });
    if (p.d === 'l') return Object.assign(n, { hold: r[2], plus: !!r[3], top: !!r[4], time: r[5], lst: r[2] || r[4] ? 'fertig' : a.lst });
    n.b = a.b.slice(); p.bs.forEach((k, j) => { const z = r[2 + j * 3], t = r[3 + j * 3]; n.b[k] = { z: z, t: t, a: Math.max(z, t), na: !!r[4 + j * 3] }; });
    return n;
  });
  const key = (x) => x.f + '|' + x.bs.join(',');
  const recv = (s.recv || []).filter(x => key(x) !== key(p)).concat([{ f: p.f || 'Gerät ohne Namen', bs: p.bs, at: p.at, sg: p.sg, n: p.a.length, got: now }]);
  return { athletes: athletes, recv: recv, inbox: null, xMsg: 'Übernommen: ' + (p.d === 'l' ? 'Lead-Route' : p.bs.map(k => 'B' + (k + 1)).join(', ')) + ' von ' + (p.f || 'Gerät ohne Namen') + '.' };
}
