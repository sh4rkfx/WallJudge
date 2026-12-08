/* Kopfzeile, Tabs und Rahmen der Seite. */
import { fullTitle, roundLab, clock } from '../core/format.mjs';
import { sans, TA } from './context.mjs';

export function header(c) {
  const { S, s, L, isSplit, desk, tab, big, isB, isL, inSetup, inX, away, signed, closing, card, primBtn, sel, sa } = c;
  const tabSt = (on, grow) => 'flex: ' + (grow ? '1 1 0' : '0 0 auto') + '; min-height: ' + (big ? 52 : 48) + 'px; padding: 0 ' + (grow ? '4px' : '20px') + '; border: 0; border-bottom: 3px solid ' + (on ? '#22383C' : 'transparent') + '; margin-bottom: -1px; background: transparent; cursor: pointer; font: ' + (on ? '600' : '500') + ' ' + (big ? 16 : 14) + 'px ' + sans + '; color: ' + (on ? '#22383C' : '#555555') + TA;
  const tabs = isSplit
    ? [{ label: 'Setup', id: 'setup', sel: inSetup }, { label: 'Wertung', id: 'eingabe', sel: !away }, { label: 'Austausch', id: 'austausch', sel: inX }]
    : [{ label: 'Setup', id: 'setup' }, { label: 'Eingabe', id: 'eingabe' }, { label: 'Rangliste', id: 'rangliste' }, { label: 'Austausch', id: 'austausch' }].map(t => Object.assign(t, { sel: (inSetup ? 'setup' : inX ? 'austausch' : s.tab === 'rangliste' ? 'rangliste' : 'eingabe') === t.id }));
  tabs.forEach(t => { t.style = tabSt(t.sel, !isSplit); const id = t.id; t.pick = () => S.upd({ tab: id, sel: id === 'setup' || id === 'austausch' ? null : s.sel, xMsg: '', outMsg: '' }); });
  const hasTitle = !!(s.title || '').trim();
  const baseRoot = "background: #FFFFFF; color: #1A1A1A; font-family: 'IBM Plex Sans', system-ui, sans-serif; font-variant-numeric: tabular-nums; position: relative; box-sizing: border-box";
  return {
    /* Die Seite hat keine feste Höhe: Sie scrollt normal. */
    rootStyle: 'width: 100%; min-height: 100vh; ' + baseRoot,
    wrapStyle: desk ? 'max-width: 1280px; margin: 0 auto; padding: 40px 64px 64px; box-sizing: border-box' : tab ? 'padding: 24px 24px 32px; box-sizing: border-box' : 'padding: 16px 16px 32px; box-sizing: border-box',
    headerStyle: 'display: flex; gap: 16px; padding-bottom: 16px; ' + (isSplit && s.disc ? 'align-items: flex-end; justify-content: space-between; flex-wrap: wrap' : 'flex-direction: column'),
    h1Style: "margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; line-height: 1.2; color: #22383C; font-size: " + (desk ? '36px' : isSplit ? '28px' : '24px'),
    h1Text: hasTitle ? fullTitle(s) : 'WallJudge',
    hasTitle: hasTitle, noTitle: !hasTitle,
    logoStyle: ((h) => 'display: block; flex: none; height: ' + h + 'px; width: ' + Math.round(h * 4.7209) + 'px')(hasTitle ? (desk ? 28 : isSplit ? 24 : 22) : (desk ? 44 : isSplit ? 36 : 28)),
    showSubline: !s.disc,
    splitHeaderControls: isSplit && !!s.disc && !closing, isStack: !isSplit, stackTabs: !isSplit && !closing, isSplit: isSplit,
    mainStyle: !isSplit ? 'display: flex; flex-direction: column; gap: 16px' : L === 'tablet-hoch' ? 'display: flex; flex-direction: column; gap: 24px' : 'display: grid; grid-template-columns: minmax(0, 1fr) ' + (desk ? '440px' : '400px') + '; gap: 24px; align-items: start',
    leftStyle: isSplit ? card : 'display: flex; flex-direction: column; gap: 16px',
    rightStyle: isSplit ? card + '; gap: 12px' : 'display: flex; flex-direction: column; gap: 16px',
    hasDisc: !!s.disc, isB: isB, isL: isL,
    tabs: tabs,
    showE: !away && !signed && (isSplit ? true : s.tab !== 'rangliste'),
    showR: !away && (isSplit ? true : s.tab === 'rangliste'),
    showSetup: !!s.disc && inSetup && !signed && !closing, showMain: !!s.disc && !away && !closing, showX: !!s.disc && inX && !closing,
    showLockSetup: !!s.disc && inSetup && signed, showLockE: signed && !away && (isSplit || s.tab !== 'rangliste'),
    showCompLine: isSplit || !(sel && sa),
    compLabel: [hasTitle ? '' : fullTitle(s), roundLab(s), isB ? s.nB + ' Boulder · ' + clock((s.limitB || 300) * 1000) + ' je Boulder' : isL ? s.R + ' Griffe · ' + clock(s.limit * 1000) : '', s.athletes.filter(a => !a.dns).length + ' am Start'].filter(Boolean).join(' · '),
    setupStyle: 'display: flex; flex-direction: column; gap: 16px; max-width: 760px',
    primBtnStyle: primBtn + '; border: 0; background: #4A6B70; color: #FFFFFF',
    secBtnStyle: primBtn + '; border: 1px solid #22383C; background: #FFFFFF; color: #22383C',
    dangerBtnStyle: primBtn + '; border: 0; background: #C97B4A; color: #FFFFFF'
  };
}
