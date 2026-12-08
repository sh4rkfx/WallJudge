/* Gemeinsame Werte für alle Teile der Anzeige: Zustand, Layout, Rangliste, Stil-Bausteine.
   Layout: 'mobile' | 'tablet-hoch' | 'tablet-quer' | 'desktop' (aus den Breakpoints der Seite). */
import { rank, isMine, mineList } from '../core/scoring.mjs';

export const sans = "'IBM Plex Sans', sans-serif", mono = "'IBM Plex Mono', monospace";
export const TA = '; touch-action: manipulation; -webkit-tap-highlight-color: transparent';

export function context(S, layout) {
  const s = S.st();
  const L = layout || 'mobile';
  const isSplit = L !== 'mobile', desk = L === 'desktop', tab = L === 'tablet-quer' || L === 'tablet-hoch';
  const big = isSplit;
  const isB = s.disc === 'boulder', isL = s.disc === 'lead';
  const rk = s.disc ? rank(s) : [];
  const byId = {}; rk.forEach(e => { byId[e.a.id] = e; });

  const seg = (sel) => 'min-height: ' + (big ? 52 : 44) + 'px; min-width: 64px; padding: 0 16px; border: 0; cursor: pointer; font: ' + (sel ? '600' : '500') + ' 16px ' + sans + '; background: ' + (sel ? '#22383C' : '#FFFFFF') + '; color: ' + (sel ? '#FFFFFF' : '#22383C') + TA;
  const chip = (sel) => 'min-height: ' + (big ? 52 : 44) + 'px; padding: 0 14px; border-radius: 4px; cursor: pointer; font: ' + (sel ? '600' : '500') + ' 14px ' + sans + '; border: 1px solid ' + (sel ? '#22383C' : '#D0D7E0') + '; background: ' + (sel ? '#22383C' : '#FFFFFF') + '; color: ' + (sel ? '#FFFFFF' : '#22383C') + TA;
  const primBtn = 'display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: ' + (big ? 56 : 52) + 'px; padding: 0 20px; border-radius: 4px; cursor: pointer; font: 600 16px ' + sans + TA;
  const card = 'display: flex; flex-direction: column; gap: 16px; padding: 24px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(26,26,26,0.06); box-sizing: border-box; min-width: 0';

  const inSetup = s.tab === 'setup', inX = s.tab === 'austausch', away = inSetup || inX;
  const signed = !!s.signed, closing = !!s.closing && !signed;
  const sel = s.sel;
  const sa = sel ? s.athletes.find(a => a.id === sel.id) : null;

  /* Boulder: eigene, eingelesene und offene */
  const recvSet = {}; (s.recv || []).forEach(r => (r.bs || []).forEach(k => { recvSet[k] = r.f; }));
  const visB = isB ? Array.from({ length: s.nB }, (_, k) => k).filter(k => isMine(s, k) || recvSet[k]) : [];
  const fullView = !isB || visB.length === s.nB;
  const myB = isB ? mineList(s) : [];
  const openB = []; if (isB) for (let k = 0; k < s.nB; k++) if (!isMine(s, k) && !recvSet[k]) openB.push(k);
  const nameOk = s.signerOk === true || (s.signerOk === undefined && !!(s.signer || '').trim());

  return { S, s, L, isSplit, desk, tab, big, isB, isL, rk, byId, seg, chip, primBtn, card, inSetup, inX, away, signed, closing, sel, sa, recvSet, visB, fullView, myB, openB, nameOk };
}
