/* Lead: Nachtragen (Griff, Plus, Top) und Live-Protokoll Griff für Griff mit Kletterzeit. */
import { clock, nmb } from '../core/format.mjs';
import { sans, mono, TA } from './context.mjs';

export function leadPanel(c) {
  const { S, s, big, byId, sa, seg } = c;
  const id = sa.id, nm = nmb(sa, s.athletes.indexOf(sa));
  const top = !!sa.top; const atLast = sa.hold >= s.R;
  const log = sa.log || []; const lst = sa.lst || 'bereit';
  const lastHoldEntry = log.slice().reverse().find(e => e.k === 'hold');
  const next = sa.hold + 1;
  const now = S.now();
  const elapsed = lst === 'bereit' ? 0 : ((lst === 'klettert' ? now : sa.tEnd) - sa.t0);
  const txt = (e) => e.k === 'start' ? 'Start' : e.k === 'hold' ? 'Griff ' + e.n + ' kontrolliert' : e.k === 'fall' ? (e.timeout ? 'Zeit abgelaufen' : 'Versuch beendet') : e.r === 'top' ? 'Umlenkung geclippt – Top' : 'Ergebnis: ' + e.code;
  const undoTxt = log.length ? txt(log[log.length - 1]) : '';
  const hh = sa.hold;
  const choiceSt = (main) => 'display: flex; align-items: center; gap: 16px; min-height: ' + (big ? 72 : 64) + 'px; padding: 0 16px; border-radius: 4px; cursor: pointer; color: #22383C; ' + (main ? 'background: #FFFFFF; border: 2px solid #22383C' : 'background: #FFFFFF; border: 1px solid #7D8C99') + TA;
  const choose = (r, code) => S.setLog(id, x => ({ log: x.log.concat([{ k: 'res', r: r, code: code, t: S.now() }]), lst: 'fertig', time: Math.floor((x.tEnd - x.t0) / 1000) }));
  const finish = (r, code) => S.setLog(id, x => { const t = S.now(); return { log: x.log.concat([{ k: 'fall', t: t }, { k: 'res', r: r, code: code, auto: true, t: t }]), lst: 'fertig', tEnd: t, time: Math.floor((t - x.t0) / 1000), hint: '' }; });
  const choices = [
    { code: String(hh), text: 'Keine Bewegung weiter', sub: '', pick: () => choose('none', String(hh)), style: choiceSt(true) },
    { code: hh + '+', text: 'Bewegung Richtung Griff ' + (hh + 1), sub: 'kein + bei Fehlclip, Ausclippen oder über die Last Safe Position', pick: () => choose('plus', hh + '+'), style: choiceSt(true) }
  ];
  const ll = {
    isReady: lst === 'bereit', isClimbing: lst === 'klettert', isEnd: lst === 'ende', isDone: lst === 'fertig',
    status: lst === 'bereit' ? 'Bereit' : lst === 'klettert' ? 'Klettert' : lst === 'ende' ? 'Beendet' : 'Gespeichert',
    dot: 'display: inline-block; width: 10px; height: 10px; border-radius: 5px; ' + (lst === 'klettert' ? 'background: #C97B4A' : 'background: #FFFFFF; border: 2px solid #22383C; box-sizing: border-box'),
    clock: clock(Math.max(0, s.limit * 1000 - elapsed)), clockLabel: 'Restzeit',
    timeAria: 'Restzeit ' + clock(Math.max(0, s.limit * 1000 - elapsed)) + ', geklettert ' + clock(elapsed),
    clockStyle: 'font: 600 24px ' + mono + '; color: ' + (lst === 'klettert' && s.limit * 1000 - elapsed <= 60000 ? '#8E3B2A; text-decoration: underline' : '#22383C'),
    result: top ? 'Top' : hh ? hh + (sa.plus ? '+' : '') : '–',
    resultNote: lst === 'bereit' ? '' : 'geklettert ' + clock(elapsed), resultAria: 'Ergebnis ' + (top ? 'Top' : hh ? hh + (sa.plus ? ' plus' : '') : 'noch keins'),
    hugeStyle: 'min-height: ' + (big ? 96 : 80) + 'px; padding: 0 16px; border: 0; border-radius: 4px; background: #4A6B70; color: #FFFFFF; font: 600 20px ' + sans + '; cursor: pointer' + TA,
    start: () => { const t = S.now(); S.setLog(id, () => ({ log: [{ k: 'start', t: t }], lst: 'klettert', t0: t, tEnd: 0 })); },
    nextDis: false, nextLabel: s.pressing === id ? 'Weiter halten für Top …' : atLast ? 'Top – Umlenkung geclippt' : 'Griff ' + next + ' kontrolliert',
    nextStyle: 'min-height: ' + (big ? 120 : 104) + 'px; padding: 0 16px; border-radius: 4px; cursor: pointer; font: 600 28px ' + sans + '; ' + (atLast ? 'background: #22383C; color: #FFFFFF; border: 3px solid #C97B4A' : 'background: #4A6B70; color: #FFFFFF; border: 0') + TA,
    pressStart: (ev) => {
      if (ev && ev.pointerType === 'mouse' && ev.button !== 0) return;
      clearTimeout(S.lpT); S.lpFired = false;
      S.setState(Object.assign({}, S.st(), { pressing: id, pressT0: S.now() }));
      S.lpRaf = setInterval(() => S.emit(), 100);
      S.lpT = setTimeout(() => {
        clearInterval(S.lpRaf); S.lpFired = true;
        S.setState(Object.assign({}, S.st(), { pressing: null }));
        const a2 = S.st().athletes.find(x => x.id === id);
        if (a2 && a2.lst === 'klettert') finish('top', 'Top');
      }, 2000);
    },
    pressEnd: () => {
      clearTimeout(S.lpT); clearInterval(S.lpRaf);
      if (S.st().pressing) S.setState(Object.assign({}, S.st(), { pressing: null }));
    },
    noMenu: (ev) => { if (ev && ev.preventDefault) ev.preventDefault(); },
    pressHint: atLast ? 'Tippen = Top' : 'Tippen = nächster Griff · 2 Sekunden halten = Top',
    pressBar: 'display: block; width: 160px; height: 6px; border-radius: 3px; overflow: hidden; background: ' + (s.pressing === id ? 'rgba(255,255,255,0.35)' : 'transparent'),
    pressFill: 'display: block; height: 100%; background: #C97B4A; width: ' + (s.pressing === id ? Math.min(100, (S.now() - (s.pressT0 || S.now())) / 20) : 0) + '%',
    holdNext: () => {
      if (S.lpFired) { S.lpFired = false; return; }
      if (lastHoldEntry && S.now() - lastHoldEntry.t < 700) return S.setAf(id, () => ({ hint: 'Doppeltipp ignoriert: Griff ' + hh + ' ist schon erfasst.' }));
      if (atLast) return finish('top', 'Top');
      S.setLog(id, x => ({ log: x.log.concat([{ k: 'hold', n: next, t: S.now() }]), hint: '' }));
    },
    endStyle: 'min-height: ' + (big ? 64 : 56) + 'px; padding: 0 16px; border-radius: 4px; cursor: pointer; font: 600 16px ' + sans + '; background: #FFFFFF; color: #22383C; border: 2px solid #22383C' + TA,
    end: () => { if (hh === 0) return finish('none', '–'); if (atLast) return finish('none', String(hh)); S.setLog(id, x => ({ log: x.log.concat([{ k: 'fall', t: S.now() }]), lst: 'ende', tEnd: S.now(), hint: '' })); },
    choices: choices,
    canUndo: lst !== 'bereit' && log.length > 0,
    undoLabel: lst === 'fertig' ? 'Ergebnis ändern' : 'Rückgängig: „' + undoTxt + '“',
    undo: () => S.setLog(id, x => {
      const lg = x.log.slice(0, -1); const lastK = x.log[x.log.length - 1].k;
      const lastE = x.log[x.log.length - 1];
      if (lastK === 'res' && lastE.auto) return { log: x.log.slice(0, -2), lst: 'klettert', tEnd: 0, time: 0 };
      if (lastK === 'res') return { log: lg, lst: 'ende', time: 0 };
      if (lastK === 'fall') return { log: lg, lst: 'klettert', tEnd: 0 };
      return { log: lg, lst: lg.length ? 'klettert' : 'bereit', t0: lg.length ? x.t0 : 0 };
    }),
    hasHint: !!sa.hint && lst !== 'fertig', hint: sa.hint || '',
    log: log.slice().reverse().slice(0, big ? 8 : 3).map((e, j) => ({ time: clock(e.t - sa.t0), text: txt(e), style: 'display: flex; gap: 12px; padding: 8px 12px; font-size: 14px; ' + (j ? 'color: #1A1A1A; border-top: 1px solid #EEF1F5' : 'font-weight: 600; color: #22383C; background: #F5F7FA') }))
  };
  return {
    pTitle: nm + ' · Lead', pAria: 'Ergebnis ' + nm + ', Lead',
    pResult: s.mode === 'live' ? '' : 'Höhe ' + (byId[id] ? byId[id].lab : '–'),
    modeSwitch: [{ label: 'Live', id: 'live' }, { label: 'Nachtragen', id: 'nach' }].map(m => ({ label: m.label, sel: s.mode === m.id, style: seg(s.mode === m.id), pick: () => S.upd({ mode: m.id }) })),
    leadLive: s.mode === 'live', leadN: s.mode !== 'live', ll: ll,
    holdShow: top ? 'Top' : sa.hold ? String(sa.hold) : '–',
    bigBtn: 'width: ' + (big ? 64 : 56) + 'px; height: ' + (big ? 64 : 56) + 'px; border: 1px solid #7D8C99; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 500 28px/1 ' + mono + '; cursor: pointer' + TA,
    smallBtn: 'min-width: 52px; height: ' + (big ? 64 : 56) + 'px; border: 1px solid #D0D7E0; border-radius: 4px; background: #F5F7FA; color: #22383C; font: 600 16px ' + mono + '; cursor: pointer' + TA,
    holdMinus: () => S.setAf(id, x => ({ hold: Math.max(0, x.hold - 1), top: false })),
    holdPlus: () => S.setAf(id, x => ({ hold: Math.min(s.R, x.hold + 1), plus: x.hold + 1 >= s.R ? false : x.plus })),
    holdM5: () => S.setAf(id, x => ({ hold: Math.max(0, x.hold - 5), top: false })),
    holdP5: () => S.setAf(id, x => ({ hold: Math.min(s.R, x.hold + 5), plus: x.hold + 5 >= s.R ? false : x.plus })),
    plusOn: !!sa.plus, plusText: sa.plus ? 'an' : 'aus', plusDisabled: top || atLast,
    plusToggle: () => S.setAf(id, x => ({ plus: !x.plus })),
    trackStyle: 'position: relative; display: inline-block; width: 44px; height: 26px; border-radius: 13px; box-sizing: border-box; border: 2px solid ' + (sa.plus ? '#22383C' : '#7D8C99') + '; background: ' + (sa.plus ? '#22383C' : '#FFFFFF') + (top || atLast ? '; opacity: 0.4' : ''),
    knobStyle: 'position: absolute; top: 2px; left: ' + (sa.plus ? '20px' : '2px') + '; width: 18px; height: 18px; border-radius: 9px; background: ' + (sa.plus ? '#FFFFFF' : '#7D8C99'),
    isTop: top, setTop: () => S.setAf(id, x => ({ top: !x.top, plus: false })),
    topBtnStyle: 'min-height: 52px; padding: 0 20px; border-radius: 4px; cursor: pointer; font: 600 16px ' + sans + '; ' + (top ? 'background: #22383C; color: #FFFFFF; border: 2px solid #22383C' : 'background: #FFFFFF; color: #22383C; border: 2px solid #22383C') + TA,
    timeId: 'time-' + id, timeShow: clock((sa.time || 0) * 1000),
    timeBtn: 'min-width: 48px; height: ' + (big ? 52 : 44) + 'px; padding: 0 6px; border: 1px solid #D0D7E0; border-radius: 4px; background: #F5F7FA; color: #22383C; font: 600 14px ' + mono + '; cursor: pointer' + TA,
    timeM10: () => S.setAf(id, x => ({ time: Math.max(0, (x.time || 0) - 10) })),
    timeM1: () => S.setAf(id, x => ({ time: Math.max(0, (x.time || 0) - 1) })),
    timeP1: () => S.setAf(id, x => ({ time: Math.min(s.limit, (x.time || 0) + 1) })),
    timeP10: () => S.setAf(id, x => ({ time: Math.min(s.limit, (x.time || 0) + 10) })),
    showTimeCorr: s.round === 'finale', savedTime: s.round === 'finale' && sa && sa.time ? ' · Kletterzeit ' + clock(sa.time * 1000) : ''
  };
}
