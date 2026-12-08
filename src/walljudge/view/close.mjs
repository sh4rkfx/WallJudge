/* Abschluss: Prüfliste, Unterschrift, gesperrter Zustand, neue Fassung. */
import { isMine, mineList } from '../core/scoring.mjs';
import { nmb, dDate, dTime, sigD } from '../core/format.mjs';
import { pdfSend } from '../browser.mjs';
import { mono } from './context.mjs';

export function closeView(c) {
  const { S, s, isSplit, isB, rk, sel, sa, signed, closing, card, primBtn, myB, nameOk } = c;
  const actA = s.athletes.filter(a => !a.dns), dnsA = s.athletes.length - actA.length;
  const runningA = s.athletes.map((a, i) => ({ a: a, i: i })).filter(x => !x.a.dns && (x.a.lst === 'klettert' || x.a.lst === 'ende'));
  const chk = (kind, text, actLabel, act) => ({
    text: text, hasAct: !!act, actLabel: actLabel || '', act: act || (() => {}), sr: kind === 'stop' ? 'Blockiert: ' : kind === 'warn' ? 'Hinweis: ' : 'In Ordnung: ',
    icon: kind === 'stop' ? '!' : kind === 'warn' ? '=' : '✓',
    iconStyle: 'flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 11px; font: 600 13px ' + mono + '; ' + (kind === 'stop' ? 'background: #C97B4A; color: #FFFFFF' : kind === 'warn' ? 'border: 1.5px solid #22383C; color: #22383C; box-sizing: border-box' : 'background: #5FA38F; color: #FFFFFF'),
    style: 'display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 4px; font-size: 14px; line-height: 1.5; color: #1A1A1A; ' + (kind === 'stop' ? 'border: 2px solid #C97B4A; background: #FBF3EE' : kind === 'warn' ? 'border: 1px dashed #22383C; background: #F5F7FA' : 'border: 1px solid #D0D7E0; background: #FFFFFF')
  });
  const closeChecks = [];
  runningA.forEach(x => closeChecks.push(chk('stop', nmb(x.a, x.i) + ': Der Versuch läuft noch. Erst in der Eingabe beenden.')));
  if (!actA.length) closeChecks.push(chk('stop', 'Niemand am Start – es gibt nichts zu werten.'));
  if (actA.length) closeChecks.push(chk('ok', 'Gewertet: ' + actA.length + (dnsA ? ' · nicht angetreten (DNS): ' + dnsA : '') + '.'));
  const seenP = {};
  rk.filter(e => !e.isDns && e.unresolved).forEach(e => { if (seenP[e.place]) return; seenP[e.place] = 1; const g = rk.filter(o => !o.isDns && o.place === e.place).map(o => o.nm); closeChecks.push(chk('warn', 'Gleichstand: ' + g.slice(0, -1).join(', ') + ' und ' + g[g.length - 1] + ' teilen sich Platz ' + e.place + '.' + ((s.round || 'quali') !== 'quali' ? ' Steht ein Vorrunden-Platz fest, im Setup nachtragen.' : ''))); });
  s.athletes.map((a, i) => ({ a: a, i: i })).filter(x => isB && isMine(s, 0) && !x.a.dns && x.a.b[0] && x.a.b[0].na).forEach(x => closeChecks.push(chk('stop', nmb(x.a, x.i) + ' hat Boulder 1 nicht versucht. Laut Regelwerk gilt das als „nicht angetreten“ (DNS), ohne Platz.', 'Als DNS markieren', () => S.setAf(x.a.id, () => ({ dns: true }))))); 
  const emptyA = s.athletes.map((a, i) => ({ a: a, i: i })).filter(x => !x.a.dns && (isB ? x.a.b.slice(0, s.nB).filter((c, k) => isMine(s, k)).every(c => !c.z && !c.t && !c.na) : (!x.a.hold && !x.a.top)));
  if (emptyA.length) closeChecks.push(chk('warn', 'Ohne Ergebnis: ' + emptyA.map(x => nmb(x.a, x.i)).join(', ') + '. Bitte prüfen, ob das stimmt.'));
  const nNotes = s.athletes.filter(a => a.note && a.note.trim()).length;
  if (nNotes) closeChecks.push(chk('ok', nNotes + (nNotes === 1 ? ' Notiz für die Jury kommt' : ' Notizen für die Jury kommen') + ' mit ins Jury-Protokoll.'));
  if (isB && mineList(s).length < s.nB) closeChecks.push(chk('ok', 'Das Jury-Protokoll enthält nur die Boulder dieses Geräts: ' + mineList(s).map(k => 'B' + (k + 1)).join(', ') + '.'));
  if ((s.amend || []).length) closeChecks.push(chk('warn', 'Neue Fassung: Das Jury-Protokoll bekommt einen Änderungsvermerk zur Fassung vom ' + dDate(s.amend[s.amend.length - 1].at) + ', ' + dTime(s.amend[s.amend.length - 1].at) + ' Uhr.'));
  const sigPts = (s.sig || []).reduce((n, st) => n + st.length, 0);
  const missing = [];
  if (closeChecks.some(c => c.sr === 'Blockiert: ')) missing.push('die mit „!“ markierten Punkte');
  if (!(s.signer || '').trim()) missing.push('Name');
  if (sigPts < 6) missing.push('Unterschrift');
  const canSign = missing.length === 0;
  const padXY = (ev) => { const el = ev.currentTarget || ev.target; const svg = el && el.closest ? (el.closest('svg') || el) : el; const r = svg.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(600, (ev.clientX - r.left) / r.width * 600))), Math.round(Math.max(0, Math.min(200, (ev.clientY - r.top) / r.height * 200)))]; };
  return {
    closing: closing, isSigned: signed, showCloseBtn: !signed && s.athletes.length > 0 && (!isB || myB.length > 0) && !(sel && sa),
    closeStyle: isSplit ? card + '; max-width: 720px' : 'display: flex; flex-direction: column; gap: 16px',
    closeChecks: closeChecks,
    closeStart: () => S.upd({ closing: true, sel: null, pdfMsg: '' }),
    closeCancel: () => S.upd({ closing: false }),
    signerVal: s.signer || '', onSigner: (ev) => { const v = ev.target.value; S.upd({ signer: v, signerOk: false }); },
    onSignerBlur: (ev) => { const v = String((ev && ev.target && ev.target.value) || S.st().signer || '').trim(); if (v) S.upd({ signer: v, signerOk: true }); },
    nameAsk: !nameOk, nameKnown: nameOk, signerShow: (s.signer || '').trim(), nameEdit: () => S.upd({ signerOk: false }),
    sigPath: sigD(s.sig), sigEmpty: !sigPts,
    sigClear: () => S.upd({ sig: [] }),
    sigDown: (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.preventDefault) ev.preventDefault();
      try { (ev.currentTarget || ev.target).setPointerCapture(ev.pointerId); } catch (e) { /* ohne Pointer-Capture weiterzeichnen */ }
      S._draw = true; const s2 = S.st(); S.upd({ sig: (s2.sig || []).concat([[padXY(ev)]]) });
    },
    sigMove: (ev) => {
      if (!S._draw) return;
      const p = padXY(ev), s2 = S.st(), sg = (s2.sig || []).slice(); if (!sg.length) return;
      const last = sg[sg.length - 1].slice(), q = last[last.length - 1];
      if (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 4) return;
      last.push(p); sg[sg.length - 1] = last; S.upd({ sig: sg });
    },
    sigUp: () => { S._draw = false; },
    signMissing: 'Es fehlt noch: ' + missing.join(', ') + '.', signMissingShow: !canSign, signOff: !canSign,
    doSign: () => { if (!canSign) return; const s2 = S.st(); S.upd({ signerOk: true, signed: { name: s2.signer.trim(), sig: s2.sig, at: S.now() }, closing: false, tab: 'eingabe', sel: null, pdfMsg: '' }); },
    signBtnStyle: primBtn + '; flex: 1 1 240px; border: 0; ' + (canSign ? 'background: #4A6B70; color: #FFFFFF' : 'background: #D0D7E0; color: #555555; cursor: not-allowed'),
    signedName: signed ? s.signed.name : '', signedAt: signed ? dDate(s.signed.at) + ', ' + dTime(s.signed.at) + ' Uhr' : '',
    signedPath: signed ? sigD(s.signed.sig) : '', sigAria: signed ? 'Unterschrift von ' + s.signed.name : '',
    reopen: () => { const s2 = S.st(); S.upd({ amend: (s2.amend || []).concat(s2.signed ? [{ name: s2.signed.name, at: s2.signed.at }] : []), signed: null, sig: [], pdfMsg: '', tab: 'eingabe' }); },
    pdfShare: () => pdfSend(S, true), pdfSave: () => pdfSend(S, false),
    pdfMsg: s.pdfMsg || '', hasPdfMsg: !!s.pdfMsg,
    closeBackLabel: isSplit ? 'Zurück zur Wertung' : 'Zurück zur Eingabe',
    closeHint: (isB && mineList(s).length < s.nB) || s.imported ? 'Danach unterschreibst du und übergibst deine Ergebnisse an den Auswerter.' : 'Danach unterschreibst du und kannst das Jury-Protokoll senden.',
    handoverFirst: (isB && mineList(s).length < s.nB) || !!s.imported,
    goHandover: () => S.upd({ tab: 'austausch', xOut: 'res', outMsg: '' }),
    pdfShareStyle: ((isB && mineList(s).length < s.nB) || s.imported) ? primBtn + '; border: 1px solid #22383C; background: #FFFFFF; color: #22383C' : primBtn + '; border: 0; background: #4A6B70; color: #FFFFFF',
    isAmended: signed && (s.amend || []).length > 0,
    amendText: (s.amend || []).length ? 'Fassung ' + (s.amend.length + 1) + ' – ersetzt die Fassung vom ' + dDate(s.amend[s.amend.length - 1].at) + ', ' + dTime(s.amend[s.amend.length - 1].at) + ' Uhr' : '',
  };
}
