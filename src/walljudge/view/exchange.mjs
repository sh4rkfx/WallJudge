/* Austausch zwischen Geräten: Teilen (QR-Code, WhatsApp, Link) und Einlesen (Vorschau, Übernehmen). */
import { isMine, mineList, hasRes } from '../core/scoring.mjs';
import { fullTitle, roundLab, dTime } from '../core/format.mjs';
import { pkRes, pkSetup, linkOf, parseIn, applyIn } from '../core/exchange.mjs';
import { qrMake, qrPath } from '../core/qr.mjs';
import { scanStart } from '../browser.mjs';

export function exchangeView(c) {
  const { S, s, L, isSplit, isB, card, seg, recvSet, myB } = c;
  const canRes = !isB || myB.length > 0; const xOut = canRes ? (s.xOut || (hasRes(s) ? 'res' : 'setup')) : 'setup';
  const outP = xOut === 'res' ? pkRes(s) : pkSetup(s), outLink = linkOf(outP), outQ = qrMake(outLink);
  const mineLab = isB ? mineList(s).map(k => 'B' + (k + 1)).join(', ') : 'Lead-Route';
  const outName = (s.signed ? s.signed.name : (s.signer || '').trim());
  const waText = xOut === 'res' ? 'Wertung ' + fullTitle(s) + ' – ' + mineLab + (outName ? ' von ' + outName : '') + (s.signed ? '' : ' (Zwischenstand)') + '. Antippen zum Einlesen:\n' + outLink : 'Setup ' + fullTitle(s) + ' (' + roundLab(s) + '). Antippen zum Übernehmen:\n' + outLink;
  const cover = isB ? Array.from({ length: s.nB }, (_, k) => 'B' + (k + 1) + ': ' + (isMine(s, k) ? 'dieses Gerät' : recvSet[k] ? recvSet[k] : 'offen')).join(' · ') : '';
  return {
    scan: s.scan || null,
    showTeilen: s.athletes.length > 0,
    xCardIn: (isSplit ? card : 'display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF') + ((s.athletes.length === 0 || (isB && !mineList(s).length)) ? '; order: -1' : ''),
    xOutSwitch: [['res', 'Meine Ergebnisse'], ['setup', 'Setup']].filter(o => canRes || o[0] === 'setup').map(o => { const on = xOut === o[0]; return { label: o[1], sel: on, style: seg(on), pick: () => S.upd({ xOut: o[0], outMsg: '' }) }; }),
    outTitle: xOut === 'res' ? 'Meine Ergebnisse übergeben: ' + mineLab : 'Setup an die Schiedsrichter verteilen',
    outText: xOut === 'res' ? 'Der Auswerter scannt den Code oder bekommt den Link per WhatsApp.' + (s.signed ? '' : ' Noch nicht unterschrieben: Er sieht die Werte als Zwischenstand.') : 'Athleten, Runde und Boulder für alle Geräte. Erst danach passen die Ergebnisse zusammen.',
    outNeedName: xOut === 'res' && !s.signed,
    qrPath: qrPath(outQ), qrBox: outQ ? '0 0 ' + (outQ.size + 8) + ' ' + (outQ.size + 8) : '0 0 10 10', hasQr: !!outQ, noQr: !outQ,
    qrAria: 'QR-Code: ' + (xOut === 'res' ? 'Ergebnisse ' + mineLab : 'Setup'),
    qrInfo: outQ ? 'Dieser Code ist sehr dicht und lässt sich schwer scannen – per WhatsApp geht es leichter.' : 'Zu viele Daten für einen QR-Code – bitte per WhatsApp senden.', hasQrWarn: !outQ || outQ.ver > 20,
    waHref: 'https://wa.me/?text=' + encodeURIComponent(waText.replace(/\\n/g, '\n')),
    copyLink: () => { try { navigator.clipboard.writeText(outLink).then(() => S.upd({ outMsg: 'Link kopiert.' }), () => S.upd({ outMsg: 'Kopieren hat nicht geklappt. Nutze „Per WhatsApp senden“.' })); } catch (e) { S.upd({ outMsg: 'Kopieren hat nicht geklappt. Nutze „Per WhatsApp senden“.' }); } },
    outMsg: s.outMsg || '', hasOutMsg: !!s.outMsg,
    scanStart: () => scanStart(S),
    onPaste: (ev) => { const v = (ev.target.value || '').trim(); if (!v) return S.upd({ xMsg: '' }); if (/w=/.test(v) || /^[sr]1~/.test(v) || v.length >= 40) S.upd(parseIn(v, S.st())); },
    hasInbox: !!s.inbox, inTitle: s.inbox ? s.inbox.title : '', inLines: s.inbox ? s.inbox.lines.map(l => ({ t: l.t, warn: l.warn, style: 'margin: 0; font-size: 14px; line-height: 1.5; color: ' + (l.warn ? '#8A4B24; font-weight: 600' : '#1A1A1A') })) : [], inOk: !!(s.inbox && s.inbox.ok), inApply: s.inbox ? s.inbox.apply : '',
    inDo: () => { const s2 = S.st(); S.upd(applyIn(s2, S.now())); }, inDrop: () => S.upd({ inbox: null, xMsg: 'Verworfen.' }),
    xMsg: s.xMsg || '', hasXMsg: !!s.xMsg,
    recvList: (s.recv || []).map(r => ({ t: (r.bs && r.bs.length ? r.bs.map(k => 'B' + (k + 1)).join(', ') : 'Lead-Route') + ' · ' + r.f + ' · ' + (r.sg ? 'unterschrieben ' + dTime(r.at) + ' Uhr' : 'Zwischenstand') + ' · eingelesen ' + dTime(r.got) + ' Uhr' })),
    hasRecv: (s.recv || []).length > 0, coverText: cover, hasCover: !!cover,
    xCard: isSplit ? card : 'display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF',
    xGrid: isSplit && L !== 'tablet-hoch' ? 'display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: start' : 'display: flex; flex-direction: column; gap: 16px',
  };
}
