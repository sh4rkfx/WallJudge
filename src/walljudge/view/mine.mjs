/* Eigene Boulder: Welche Boulder wertet dieses Gerät? */
import { isMine, mineList } from '../core/scoring.mjs';
import { sans } from './context.mjs';

export function mineView(c) {
  const { S, s, isB, signed, chip, primBtn, myB } = c;
  return {
    mineChips: Array.from({ length: s.nB }, (_, k) => { const on = isMine(s, k); return { label: 'B' + (k + 1), sel: on, style: chip(on) + '; min-width: 52px', pick: () => { const m = (s.mine || []).slice(); while (m.length < 8) m.push(true); m[k] = !on; S.upd({ mine: m, sel: null, mineSet: true }); } }; }),
    showMinePick: isB && !signed && s.athletes.length > 0 && (!!s.mineOpen || myB.length < s.nB), mineOpen: !!s.mineOpen, mineClosed: !s.mineOpen,
    minePickTitle: s.mineOpen ? 'Welche Boulder wertest du auf diesem Gerät?' : 'Ich werte: ' + (myB.length === s.nB ? 'alle Boulder' : myB.length ? myB.map(k => 'B' + (k + 1)).join(', ') : 'keinen (nur Auswertung)'),
    minePickTitleStyle: 'margin: 0; font: ' + (s.mineOpen ? '600 16px' : '500 14px') + ' ' + sans + '; color: ' + (s.mineOpen ? '#22383C' : '#1A1A1A'),
    minePickStyle: 'display: flex; flex-direction: column; gap: 10px; padding: ' + (s.mineOpen ? '16px' : '8px 12px') + '; border-radius: 4px; ' + (s.mineOpen ? 'border: 2px solid #22383C; background: #F5F7FA' : 'border: 1px solid #D0D7E0; background: #FFFFFF'),
    mineNone: !myB.length && s.mineSet !== false, mineNoneStyle: chip(!myB.length && s.mineSet !== false),
    mineNoneDo: () => S.upd({ mine: [false, false, false, false, false, false, false, false], sel: null, mineSet: true }),
    mineOpenDo: () => S.upd({ mineOpen: true, sel: null }),
    mineDoneOff: s.mineSet === false && !myB.length,
    mineDone: () => { const s2 = S.st(); if (s2.mineSet === false && !mineList(s2).length) return; S.upd({ mineOpen: false, mineSet: true, signerOk: (s2.signer || '').trim() ? true : s2.signerOk }); },
    mineDoneStyle: primBtn + '; align-self: flex-start; border: 0; ' + (s.mineSet === false && !myB.length ? 'background: #D0D7E0; color: #555555; cursor: not-allowed' : 'background: #4A6B70; color: #FFFFFF'),
  };
}
