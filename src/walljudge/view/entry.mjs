/* Eingabe: Zeilen und Zellen je Athlet, das Eingabe-Panel (Details, DNS, Notiz, Zurück/Weiter) und Boulder „Nachtragen“. */
import { sB, code, desc, isMine } from '../core/scoring.mjs';
import { f, nm as nameOf, nmb, bibOf, clock } from '../core/format.mjs';
import { order } from '../core/model.mjs';
import { sans, mono, TA } from './context.mjs';

export function entry(c) {
  const { S, s, isSplit, big, isB, isL, byId, sel, sa, recvSet, visB, fullView, seg } = c;
  const cellSt = (st, on, h) => {
    const c = st === 'top' ? 'background: #22383C; color: #FFFFFF; border: 1px solid #22383C' : st === 'zone' ? 'background: #E3EBEC; color: #22383C; border: 1px solid #4A6B70' : st === 'invalid' ? 'background: #FBF1EE; color: #8E3B2A; border: 1px dashed #8E3B2A' : 'background: #FFFFFF; color: #1A1A1A; border: 1px solid #7D8C99';
    return 'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; min-width: 0; min-height: ' + h + 'px; padding: 4px; border-radius: 4px; cursor: pointer; box-sizing: border-box; font-family: ' + mono + '; ' + c + (on ? '; box-shadow: 0 0 0 3px #FFFFFF, 0 0 0 6px #C97B4A' : '') + TA;
  };
  const nameSt = (on) => 'display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; flex: 1; min-width: 0; min-height: ' + (big ? 64 : 48) + 'px; padding: 4px 8px; border: 1px solid ' + (on ? '#22383C' : 'transparent') + '; border-radius: 4px; background: transparent; text-align: left; cursor: pointer; font-family: ' + sans + (on ? '; box-shadow: 0 0 0 3px #C97B4A' : '') + TA;
  const mRowStyle = 'display: grid; align-items: center; gap: 8px; grid-template-columns: minmax(120px, 1.4fr) ' + (isB ? (visB.length ? 'repeat(' + visB.length + ', minmax(' + (visB.length > 5 ? 52 : 60) + 'px, 1fr))' : '') + (fullView ? ' 72px' : '') : 'minmax(96px, 1fr)' + (s.final ? ' 84px' : ''));
  const hSt = 'font-size: 12px; font-weight: 500; color: #555555; text-align: center';
  const mHead = [{ label: 'Athlet', style: hSt + '; text-align: left; padding-left: 8px' }]
    .concat(isB ? visB.map(k => ({ label: 'B' + (k + 1), style: hSt })).concat(fullView ? [{ label: 'Punkte', style: hSt + '; text-align: right' }] : [])
      : [{ label: 'Griff', style: hSt }].concat(s.final ? [{ label: 'Zeit', style: hSt }] : []));
  
  const rows = s.athletes.map((a, i) => {
    const e = byId[a.id]; const id = a.id; const nm = e ? e.nm : nameOf(a, i);
    const dSel = !!(sel && sel.id === id && sel.k === -1);
    const cells = isB ? visB.map(k => [a.b[k], k]).map(([c, k]) => {
      if (!isMine(s, k) && recvSet[k]) { const r0 = sB(c.z, c.t); return { head: 'B' + (k + 1), code: a.dns ? '–' : c.na ? 'k. V.' : code(c), pts: a.dns ? '' : r0.st === 'none' ? '0' : f(r0.p), sel: false, style: cellSt(r0.st, false, 64) + '; border-style: dotted; cursor: default', aria: nm + ', Boulder ' + (k + 1) + ': ' + desc(c) + '. Übernommen von ' + recvSet[k], pick: () => {} }; }
      if (!isMine(s, k)) return { head: 'B' + (k + 1), code: '·', pts: 'anderes Gerät', sel: false, style: cellSt('none', false, 64) + '; opacity: 0.45; border-style: dotted; cursor: default', aria: 'Boulder ' + (k + 1) + ' wird auf einem anderen Gerät gewertet', pick: () => {} };
      const r = sB(c.z, c.t); const on = !!(sel && sel.id === id && sel.k === k);
      return { head: 'B' + (k + 1), code: a.dns ? '–' : code(c), pts: a.dns ? '' : r.st === 'invalid' ? 'ungültig' : (r.st === 'none' ? '0' : f(r.p)), sel: on, style: cellSt(r.st, on, big ? 64 : 64) + (a.dns || c.na ? '; opacity: 0.55; border-style: dashed' : ''), aria: nm + ', Boulder ' + (k + 1) + ': ' + desc(c) + '. Bearbeiten', pick: () => S.upd({ sel: { id: id, k: k }, blocked: null }) };
    }) : [(() => { const on = !!(sel && sel.id === id && sel.k === 0); const lab = a.dns ? 'DNS' : e ? e.lab : '–'; return { head: 'Griff', code: lab, pts: '', sel: on, style: cellSt(a.top ? 'top' : a.hold ? 'zone' : 'none', on, 64) + (a.dns ? '; opacity: 0.55; border-style: dashed' : ''), aria: nm + ', erreichter Griff ' + lab + '. Bearbeiten', pick: () => S.upd({ sel: { id: id, k: 0 }, blocked: null }) }; })()];
    const xSt = 'text-align: right; font: 600 20px ' + mono + '; color: #22383C';
    const extra = isB ? (fullView ? [{ label: a.dns ? 'DNS' : e ? e.lab : '', style: xSt }] : []) : [].concat(s.final ? [{ label: a.time ? clock(a.time * 1000) : '–', style: xSt + '; text-align: center; font-size: 16px; font-weight: 500' }] : []);
    return {
      bib: bibOf(a), bibStyle: (bibOf(a) ? 'margin-right: 8px; font: 500 14px ' + mono + '; color: #555555' : 'display: none'),
      nm: nm, sub: [a.dns ? 'nicht angetreten' : '', a.note && a.note.trim() ? 'Notiz' : ''].filter(Boolean).join(' · '), total: a.dns ? 'DNS' : (e && fullView) ? e.lab : '', cells: cells, extra: extra, dSel: dSel,
      cellsStyle: 'display: grid; gap: 6px; grid-template-columns: repeat(' + (isB ? Math.max(1, visB.length > 5 && !isSplit ? Math.ceil(visB.length / 2) : visB.length) : 1) + ', minmax(0, 1fr))',
      nameStyle: nameSt(dSel), detailsLabel: nm + ': Status und Notiz',
      openDetails: () => S.upd({ sel: { id: id, k: -1 }, blocked: null })
    };
  });

  /* Eingabe-Panel */
  let P = { hasSel: false };
  if (sa && s.disc) {
    const i = s.athletes.indexOf(sa); const id = sa.id; const nm = nmb(sa, i);
    const ord = order(s); const pos = ord.findIndex(o => o.id === id && o.k === sel.k);
    const nxt = ord[(pos + 1) % ord.length], prv = ord[(pos - 1 + ord.length) % ord.length];
    const nxtA = s.athletes.find(a => a.id === nxt.id);
    P = {
      hasSel: true, pIsB: isB && sel.k >= 0 && !sa.dns, pIsL: isL && sel.k >= 0 && !sa.dns, pIsD: sel.k === -1, pDns: sel.k >= 0 && !!sa.dns,
      dnsToggle: () => S.setAf(id, x => ({ dns: !x.dns })),
      dStarted: !sa.dns, dStartText: sa.dns ? 'Nicht angetreten (DNS)' : 'Angetreten',
      dTrack: 'position: relative; display: inline-block; width: 44px; height: 26px; border-radius: 13px; box-sizing: border-box; border: 2px solid ' + (!sa.dns ? '#22383C' : '#7D8C99') + '; background: ' + (!sa.dns ? '#22383C' : '#FFFFFF'),
      dKnob: 'position: absolute; top: 2px; left: ' + (!sa.dns ? '20px' : '2px') + '; width: 18px; height: 18px; border-radius: 9px; background: ' + (!sa.dns ? '#FFFFFF' : '#7D8C99'),
      navPrev: () => S.upd({ sel: prv, blocked: null }), navNext: () => S.upd({ sel: nxt, blocked: null }),
      navPrevAria: 'Zurück: ' + nmb(s.athletes.find(a => a.id === prv.id), s.athletes.findIndex(a => a.id === prv.id)) + (isB && prv.k >= 0 ? ', Boulder ' + (prv.k + 1) : ''),
      navNextAria: 'Weiter: ' + nmb(nxtA, s.athletes.indexOf(nxtA)) + (isB && nxt.k >= 0 ? ', Boulder ' + (nxt.k + 1) : ''),
      close: () => S.upd({ sel: null, blocked: null }),
      noteShow: !!(sa.note && sa.note.trim()) || s.noteOpen === id, noteHidden: !(sa.note && sa.note.trim()) && s.noteOpen !== id, noteAdd: () => S.upd({ noteOpen: id }),
      noteVal: sa.note || '', onNote: (ev) => { const v = ev.target.value; S.setAf(id, () => ({ note: v })); }
    };
    if (P.pIsD) Object.assign(P, {
      pTitle: nm, pResult: sa.dns ? 'nicht angetreten (DNS)' : 'angetreten', pAria: 'Angaben zu ' + nm,
      dName: sa.name, dPlaceholder: 'Athlet ' + (i + 1),
      onName: (ev) => { const v = ev.target.value; S.setAf(id, () => ({ name: v })); },
      prevShow: sa.prev ? sa.prev + '.' : '–',
      prevMinus: () => S.setAf(id, x => ({ prev: Math.max(0, x.prev - 1) })),
      prevPlus: () => S.setAf(id, x => ({ prev: Math.min(99, x.prev + 1) })),
      removeLabel: nm + ' entfernen',
      remove: () => { const s2 = S.st(); S.upd({ athletes: s2.athletes.filter(x => x.id !== id), sel: null }); }
    });
    if (P.pDns) Object.assign(P, { pTitle: nm + (isB ? ' · Boulder ' + (sel.k + 1) : ' · Lead'), pResult: 'nicht angetreten', pAria: nm + ', nicht angetreten' });
    if (P.pIsB) {
      const k = sel.k; const c = sa.b[k]; const r = sB(c.z, c.t);
      Object.assign(P, { pNa: !!c.na, pNotNa: !c.na, naToggle: () => S.setCell(id, k, x => (x.na ? { na: false } : { na: true, z: 0, t: 0, a: 0 })) });
      const cs = (on, dis) => 'flex: none; min-width: ' + (big ? 56 : 44) + 'px; height: ' + (big ? 56 : 48) + 'px; padding: 0 8px; border-radius: 4px; cursor: pointer; box-sizing: border-box; font: 600 18px ' + mono + '; ' + (on ? 'background: #22383C; color: #FFFFFF; border: 2px solid #22383C' : dis ? 'background: #F5F7FA; color: #7D8C99; border: 1px dashed #B9C3CF; text-decoration: line-through' : 'background: #FFFFFF; color: #22383C; border: 1px solid #7D8C99') + TA;
      const mkChips = (kind) => {
        const v = c[kind]; const vals = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        return vals.map(n => {
          const isMore = n === 10;
          const on = isMore ? v >= 10 : v === n;
          const dis = !isMore && n > 0 && (kind === 't' ? (c.z > 0 && n < c.z) : (c.t > 0 && n > c.t));
          const label = n === 0 ? '–' : isMore ? (v >= 10 ? String(v) : '10+') : String(n);
          const what = kind === 't' ? 'Top' : 'Zone';
          const aria = n === 0 ? what + ' nicht erreicht' : isMore ? what + ' im ' + (v >= 10 ? v + 1 : 10) + '. Versuch' : what + ' im ' + n + '. Versuch' + (dis ? ', nicht möglich' : '');
          const pick = () => {
            const target = isMore ? (v >= 10 ? Math.min(99, v + 1) : 10) : n;
            const cc = S.st().athletes.find(a => a.id === id).b[k];
            if (kind === 't' && target > 0 && cc.z > 0 && target < cc.z) return S.upd({ blocked: 'Top im ' + target + '. Versuch geht nicht: Die Zone kam erst im ' + cc.z + '. Versuch – das Top kann nicht davor liegen. Ändere zuerst die Zone.' });
            if (kind === 'z' && target > 0 && cc.t > 0 && target > cc.t) return S.upd({ blocked: 'Zone im ' + target + '. Versuch geht nicht: Das Top kam schon im ' + cc.t + '. Versuch. Ändere zuerst das Top.' });
            S.setCell(id, k, () => (kind === 't' ? { t: target } : { z: target }));
          };
          return { label: label, sel: on, dis: dis, aria: aria, style: cs(on, dis), pick: pick };
        });
      };
      Object.assign(P, {
        pTitle: isSplit ? nm + ' · Boulder ' + (k + 1) : 'Boulder ' + (k + 1), pAria: 'Ergebnis ' + nm + ', Boulder ' + (k + 1),
        pResult: r.st === 'none' ? '0 Punkte' : r.st === 'invalid' ? desc(c) : f(r.p) + ' Punkte · ' + [c.t ? 'T' + c.t : '', c.z ? 'z' + c.z : ''].filter(Boolean).join(' '),
        modeSwitch: [{ label: 'Live', id: 'live' }, { label: 'Nachtragen', id: 'nach' }].map(m => ({ label: m.label, sel: s.mode === m.id, style: seg(s.mode === m.id), pick: () => S.upd({ mode: m.id, blocked: null }) })),
        modeN: s.mode !== 'live', modeLive: s.mode === 'live',
        zChips: mkChips('z'), tChips: mkChips('t'),
        chipGroupStyle: 'display: flex; flex-wrap: wrap; gap: ' + (big ? 8 : 6) + 'px',
        hasBlocked: !!s.blocked, blocked: s.blocked || '',
      });
    }
  }
  const panelStyle = isSplit
    ? 'display: flex; flex-direction: column; gap: 16px; padding: 16px; border: 2px solid #22383C; border-radius: 4px; background: #FFFFFF'
    : 'display: flex; flex-direction: column; gap: 12px; padding: 12px; border: 2px solid #22383C; border-radius: 4px; background: #FFFFFF';
  const navBtn = 'display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: ' + (big ? 56 : 48) + 'px; padding: 0 14px; border-radius: 4px; cursor: pointer; font: 600 16px ' + sans + TA;

  return Object.assign({
    rows: rows, mRowStyle: mRowStyle, mHead: mHead,
    focus: !!(sel && sa), notFocus: !(sel && sa),
    rowsShown: sel && sa ? (isL ? [] : rows.filter((x, i) => s.athletes[i].id === sel.id)) : rows,
    showMHead: !(sel && sa && isL), showEH: isSplit || !(sel && sa), bSettings: isB && !(sel && sa), lSettings: isL && !(sel && sa),
    focusBack: 'Alle Athleten zeigen (' + s.athletes.length + ')',
    showPlaceholder: isSplit && !P.hasSel && s.athletes.length > 0,
    panelStyle: panelStyle,
    navBtnStyle: navBtn + '; border: 1px solid #D0D7E0; background: #FFFFFF; color: #22383C',
    navNextStyle: navBtn + '; flex: 1; border: 0; background: #4A6B70; color: #FFFFFF',
    helpOpen: !!s.helpOpen, helpToggle: () => S.upd({ helpOpen: !S.st().helpOpen }), helpLabel: s.helpOpen ? 'Erklärung ausblenden' : 'Erklärung anzeigen',
    goSetup: () => S.upd({ tab: 'setup', sel: null }),
    /* Panel-Vorgaben, damit jede Lücke definiert ist */
    pTitle: '', pResult: '', pAria: '', bTimerBox: '', bClockLabel: '', bClockAria: '', bClockColor: '#22383C', bClock: '', bCanStart: false, bStart: null, bCanReset: false, bReset: null, bOver: false, pIsB: false, pIsL: false, pIsD: false, leadLive: false, leadN: false, ll: { log: [], checkLines: [] }, modeSwitch: [], modeN: false, modeLive: false, zChips: [], tChips: [], chipGroupStyle: '', hasBlocked: false, blocked: '',
    navNextAria: 'Weiter', navPrevAria: 'Zurück', navPrev: null, navNext: null, close: null, pDns: false, pNa: false, pNotNa: false, naToggle: null, dnsToggle: null, dStarted: false, dStartText: '', dTrack: '', dKnob: '', noteVal: '', onNote: null, noteShow: false, noteHidden: false, noteAdd: null
  }, P);
}
