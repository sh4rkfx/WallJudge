/* Rangliste mit Gleichstandshinweis, Notizen für die Jury und Ansage für Screenreader. */
import { desc } from '../core/scoring.mjs';
import { f, nm, bibOf, clock } from '../core/format.mjs';
import { mono } from './context.mjs';

export function ranking(c) {
  const { S, s, isB, isL, rk, byId, openB } = c;
  const list = rk.map((e, i) => {
    if (e.isDns) return {
      bib: bibOf(e.a), bibStyle: (bibOf(e.a) ? 'margin-right: 8px; font: 500 14px ' + mono + '; color: #555555' : 'display: none'), name: e.nm, placeLabel: 'DNS', value: '–', sub: 'nicht angetreten' + (e.a.note && e.a.note.trim() ? ' · Notiz' : ''),
      tie: false, tieShow: false, tieFirst: false, tieHintShow: false, tieText: '', tieHint: '',
      liStyle: 'border-radius: 4px; background: #F5F7FA; border: 1px dashed #7D8C99; opacity: 0.8'
    };
    const tie = e.tieWith.length > 0;
    const tieShow = tie && i > 0 && rk[i - 1].key === e.key && !rk[i - 1].isDns;
    const tieFirst = tie && !(i > 0 && rk[i - 1].key === e.key);
    const sub = isB
      ? e.per.map((x, k) => (e.a.b[k].na ? 'k. V.' : x.st === 'invalid' ? '–' : f(x.p))).join(' · ')
      : [(s.round || 'quali') !== 'quali' ? 'Vorrunde ' + (e.prev ? e.prev + '.' : '–') : '', s.final && e.time ? 'Zeit ' + clock(e.time * 1000) : ''].filter(Boolean).join(' · ');
    const tieHint = e.unresolved
      ? (isB ? 'Auch Versuche für Tops und Zonen sind gleich. Es bleibt der Countback auf die Vorrunde: Vorrunden-Plätze im Setup eintragen. Er entfällt, wenn die Vorrunde in mehreren Startgruppen lief.' : 'Countback auf die Vorrunde: Vorrunden-Plätze im Setup eintragen.' + (s.final ? ' Im Finale entscheidet um Podiumsplätze danach die Kletterzeit.' : ''))
      : 'Punktgleich – per Tie-Break aufgelöst.';
    return {
      bib: bibOf(e.a), bibStyle: (bibOf(e.a) ? 'margin-right: 8px; font: 500 14px ' + mono + '; color: #555555' : 'display: none'), name: e.nm, placeLabel: e.place + '.', value: e.lab, sub: sub + (e.a.note && e.a.note.trim() ? ' · Notiz' : ''),
      tie: tie, tieShow: tieShow, tieFirst: tieFirst, tieHintShow: false,
      tieText: (e.unresolved ? 'geteilter Platz mit ' : (isL ? 'gleiche Höhe wie ' : 'punktgleich mit ')) + e.tieWith.map(o => o.nm).join(', ') + (e.unresolved ? '' : ' – Tie-Break'),
      tieHint: tieHint,
      liStyle: 'border-radius: 4px; background: ' + (tie ? '#F5F7FA' : '#FFFFFF') + '; border: 1px ' + (tie ? 'dashed #22383C' : 'solid #D0D7E0')
    };
  });

  /* Ansage für Screenreader */
  let announce = '';
  if (s.last && s.disc) {
    const e = rk.find(x => x.a.id === s.last.id);
    if (e) announce = (isB ? e.nm + ', Boulder ' + (s.last.k + 1) + ': ' + desc(e.a.b[s.last.k]) + '. ' : '') + e.nm + ' jetzt auf Platz ' + e.place + '.';
  }

  return {
    ranking: list,
    notes: s.athletes.map((a, i) => ({ a: a, i: i })).filter(x => x.a.note && x.a.note.trim()).map(x => { const e = byId[x.a.id]; const id = x.a.id; return { nm: nm(x.a, x.i), meta: e ? (e.isDns ? 'DNS' : e.place + '. Platz · ' + e.lab) : '', text: x.a.note.trim(), open: () => S.upd({ sel: { id: id, k: isL ? 0 : -1 }, tab: 'eingabe' }) }; }),
    hasNotes: s.athletes.some(a => a.note && a.note.trim()), notesTitle: 'Notizen für die Jury (' + s.athletes.filter(a => a.note && a.note.trim()).length + ')', notesCount: s.athletes.filter(a => a.note && a.note.trim()).length,
    tieRuleB: 'Bei Punktgleichheit: ' + ((s.round || 'quali') !== 'quali' ? '1. Countback auf die Vorrunde, 2. weniger Versuche für die Tops, 3. weniger Versuche für die Zonen.' : '1. weniger Versuche für die Tops, 2. weniger Versuche für die Zonen.'),
    tieRuleL: (s.round || 'quali') !== 'quali' ? 'Bei gleicher Höhe: Countback auf die Vorrunde.' + (s.round === 'finale' ? ' Um Podiumsplätze entscheidet danach die Kletterzeit.' : '') : 'Bei gleicher Höhe teilen sich die Athletinnen und Athleten den Platz.',
    partial: isB && openB.length > 0,
    partialText: 'Noch offen: ' + openB.map(k => 'B' + (k + 1)).join(', ') + '. Ergebnisse der anderen Geräte im Tab „Austausch“ einlesen – bis dahin ist die Rangliste unvollständig.',
    announce: announce
  };
}
