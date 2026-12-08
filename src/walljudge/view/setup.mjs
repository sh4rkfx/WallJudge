/* Setup: Wettbewerb, Runde, Athletinnen und Athleten. */
import { fullTitle, clock, nm as nameOf, bibOf } from '../core/format.mjs';
import { mk } from '../core/model.mjs';
import { mono } from './context.mjs';

export function setup(c) {
  const { S, s, isB, isL, signed, seg, chip } = c;
  const dupBib = {}; { const seen = {}; s.athletes.forEach(a => { const b = bibOf(a); if (!b) return; if (seen[b]) dupBib[b] = 1; seen[b] = 1; }); }
  return {
    discSwitch: [{ label: 'Boulder', id: 'boulder' }, { label: 'Lead', id: 'lead' }].map(d => ({ label: d.label, sel: s.disc === d.id, style: seg(s.disc === d.id), pick: () => S.upd({ disc: d.id, explain: null, last: null, sel: null, blocked: null, qi: 0, qIn: '', qChecked: false }) })),
    titleVal: s.title || '', onTitle: (ev) => { const v = ev.target.value; S.upd({ title: v }); },
    nbShow: String(s.nB), nbMinus: () => S.upd({ nB: Math.max(1, s.nB - 1), sel: null }), nbPlus: () => S.upd({ nB: Math.min(8, s.nB + 1), sel: null }),
    sexSwitch: [{ label: 'weiblich', id: 'weiblich' }, { label: 'männlich', id: 'männlich' }].map(g => { const on = s.sex === g.id; return { label: g.label, sel: on, style: seg(on), pick: () => S.upd({ sex: on ? '' : g.id }) }; }),
    ageChips: ['U7', 'U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'U21', 'AK'].map(k => { const on = s.age === k; return { label: k, sel: on, style: chip(on) + '; min-width: 52px', pick: () => S.upd({ age: on ? '' : k }) }; }),
    fullTitle: fullTitle(s),
    showPrevCol: (s.round || 'quali') !== 'quali', resetIdleShow: !s.resetAsk && (s.athletes.length > 0 || !!(s.title || '').trim() || signed),
    showStart: s.athletes.length === 0 && !s.startOwn && !s.title && !signed, showSetupForm: !(s.athletes.length === 0 && !s.startOwn && !s.title && !signed),
    startOwn: () => S.upd({ startOwn: true }), startJoin: () => S.upd({ tab: 'austausch', xMsg: '' }),
    roundSwitch: [['quali', 'Qualifikation'], ['halb', 'Halbfinale'], ['finale', 'Finale']].map(r => { const on = (s.round || 'quali') === r[0]; return { label: r[1], sel: on, style: seg(on), pick: () => S.upd({ round: r[0], final: r[0] === 'finale', limitB: r[0] === 'finale' ? 240 : 300 }) }; }),
          roundHint: (s.round || 'quali') === 'quali' ? 'Ohne Vorrunde – bei Gleichstand entscheiden die Versuche.' : 'Bei Gleichstand zählt zuerst der Platz aus der Vorrunde (Countback).' + (isL && s.round === 'finale' ? ' Im Finale entscheidet um Podiumsplätze danach die Kletterzeit.' : ''),
    timeHint: (isB ? 'World Climbing: 5 Minuten in Qualifikation und Halbfinale, höchstens 4 Minuten im Finale.' : 'World Climbing: 6 Minuten je Route in jeder Runde.') + ' Nationale Ausschreibungen können abweichen.',
    resetIdle: !s.resetAsk, resetAsk: !!s.resetAsk,
    resetStart: () => S.upd({ resetAsk: true }), resetCancel: () => S.upd({ resetAsk: false }),
    resetDo: () => S.reset(),
    limBShow: clock((s.limitB || 300) * 1000), limBMinus: () => S.upd({ limitB: Math.max(60, (s.limitB || 300) - 30) }), limBPlus: () => S.upd({ limitB: Math.min(900, (s.limitB || 300) + 30) }),
    limShow: clock(s.limit * 1000), limMinus: () => S.upd({ limit: Math.max(60, s.limit - 30) }), limPlus: () => S.upd({ limit: Math.min(900, s.limit + 30) }),
    R: s.R, rMinus: () => S.upd({ R: Math.max(10, s.R - 1) }), rPlus: () => S.upd({ R: Math.min(99, s.R + 1) }),
    noAth: s.athletes.length === 0, hasAth: s.athletes.length > 0,
    setupTitle: 'Athletinnen und Athleten (' + s.athletes.length + ')',
    goEingabe: () => S.upd({ tab: 'eingabe', sel: null }),
    bibWarn: Object.keys(dupBib).length ? 'Startnummer ' + Object.keys(dupBib).join(', ') + (Object.keys(dupBib).length === 1 ? ' ist' : ' sind') + ' doppelt vergeben.' : '', hasBibWarn: Object.keys(dupBib).length > 0,
    setupRows: s.athletes.map((a, i) => { const id = a.id; const nm = nameOf(a, i); return {
      bibVal: a.bib || '', bibLabel: 'Startnummer von ' + nm, bibDup: !!(a.bib && dupBib[a.bib]),
      bibInput: 'width: 64px; box-sizing: border-box; height: 48px; padding: 0 8px; border-radius: 4px; text-align: center; font: 500 16px ' + mono + '; color: #1A1A1A; background: #FFFFFF; border: ' + (a.bib && dupBib[a.bib] ? '2px solid #C97B4A' : '1px solid #7D8C99'),
      onBib: (ev) => { const v = String(ev.target.value || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 6); S.setAf(id, () => ({ bib: v })); },
      nr: String(i + 1), name: a.name, placeholder: 'Vorname Nachname', nameLabel: 'Name von Athlet ' + (i + 1),
      onName: (ev) => { const v = ev.target.value; S.setAf(id, () => ({ name: v })); },
      showPrev: (s.round || 'quali') !== 'quali', prevLabel: 'Platz in der Vorrunde für ' + nm, prevVal: a.prev ? String(a.prev) : '',
      onPrev: (ev) => { const v = parseInt(String(ev.target.value || '').replace(/[^0-9]/g, ''), 10); S.setAf(id, () => ({ prev: v > 0 ? Math.min(999, v) : 0 })); },
      removeLabel: nm + ' entfernen',
      remove: () => { const s2 = S.st(); S.upd({ athletes: s2.athletes.filter(x => x.id !== id), sel: null }); },
      liStyle: 'display: flex; align-items: center; gap: 6px; padding: 6px 0'
    }; }),
    addAthlete: () => { const s2 = S.st(); const id = s2.nextId; S.upd({ athletes: s2.athletes.concat([mk(id, '')]), nextId: id + 1 }); },
  };
}
