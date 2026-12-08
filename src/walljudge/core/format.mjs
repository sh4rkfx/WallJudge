/* Anzeigeformate: Punkte, Zeiten, Datum, Namen und Titel. Reine Funktionen ohne DOM. */

export function f(x) { return (x / 10).toFixed(1).replace('.', ','); }

export function clock(ms) { const sec = Math.max(0, Math.floor(ms / 1000)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }

export function two(n) { return (n < 10 ? '0' : '') + n; }

export function dDate(t) { const d = new Date(t); return two(d.getDate()) + '.' + two(d.getMonth() + 1) + '.' + d.getFullYear(); }

export function dTime(t) { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); }

export function bibOf(a) { return (a && a.bib ? String(a.bib) : '').trim(); }

export function nm(a, i) { const raw = String(a.name || '').trim().replace(/\s+/g, ' '); return raw ? fmtName(raw) : 'Athlet ' + (i + 1); }

export function nmb(a, i) { const b = bibOf(a); return (b ? '#' + b + ' ' : '') + nm(a, i); }

export function fmtName(raw) {
  let last, first;
  if (raw.indexOf(',') >= 0) { const i = raw.indexOf(','); last = raw.slice(0, i).trim(); first = raw.slice(i + 1).trim(); }
  else {
    const t = raw.split(' '); if (t.length < 2) return raw;
    const P = ['van', 'von', 'vom', 'de', 'der', 'den', 'di', 'da', 'du', 'del', 'della', 'des', 'dos', 'das', 'le', 'la', 'zu', 'zur', 'ten', 'ter', 'af', 'av'];
    let k = t.length - 1; while (k > 1 && P.indexOf(t[k - 1].toLowerCase()) >= 0) k--;
    last = t.slice(k).join(' '); first = t.slice(0, k).join(' ');
  }
  if (!last) return first || raw;
  return (last.toLocaleUpperCase('de-DE') + (first ? ' ' + first : '')).trim();
}

export function roundLab(s) { return { quali: 'Qualifikation', halb: 'Halbfinale', finale: 'Finale' }[s.round || 'quali']; }

export function fullTitle(s) {
  const disc = s.disc === 'lead' ? 'Lead' : 'Boulder';
  const name = (s.title || '').trim();
  const head = name ? name + ' ' + disc : disc;
  const cls = [s.age, s.sex].filter(Boolean).join(' ');
  return cls ? head + ' • ' + cls : head;
}

export function sigD(sig) {
  return (sig || []).map(st => st.length === 1 ? 'M' + st[0][0] + ' ' + st[0][1] + ' l0.1 0' : 'M' + st.map(p => p[0] + ' ' + p[1]).join(' L')).join(' ');
}
