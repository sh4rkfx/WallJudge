/* Story 6 (#7): Prüfen und unterschreiben, bevor Ergebnisse gelten. */
import { describe, it, expect } from 'vitest';
import { device } from '../helpers.mjs';
import { scenario, sampleSig, SIGNED_AT } from '../fixtures.mjs';
import { dDate, dTime } from '../../src/walljudge/core/format.mjs';

const checks = (d) => d.v().closeChecks.map(c => c.icon + ' ' + c.text + (c.hasAct ? ' [' + c.actLabel + ']' : ''));
const svgEvent = (x, y, extra) => Object.assign({ pointerType: 'touch', pointerId: 1, clientX: x, clientY: y, preventDefault() {}, currentTarget: { setPointerCapture() {}, closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 100 }) } }, extra || {});

describe('Story 6: Abschluss und Unterschrift', () => {
  it('[S6-AC1] „Eingabe abschließen“ steht am Ende der Eingabe und öffnet die Prüfliste', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: null }));
    expect([d.v().showCloseBtn, d.v().closeHint]).toEqual([true, 'Danach unterschreibst du und kannst das Jury-Protokoll senden.']);
    d.v().closeStart();
    expect([d.v().closing, d.v().showMain, d.v().stackTabs]).toEqual([true, false, false]);
    expect(d.v().closeChecks.map(c => c.icon + ' ' + c.sr + c.text)).toEqual(['✓ In Ordnung: Gewertet: 3 · nicht angetreten (DNS): 1.']);
    d.v().closeCancel();
    expect([d.v().closing, d.v().showMain]).toEqual([false, true]);
  });

  it('[S6-AC1] Während ein Ergebnis bearbeitet wird, ist der Abschluss nicht im Weg', () => {
    expect(device(scenario('eingabe')).v().showCloseBtn).toBe(false);
  });

  it('[S6-AC2] Ein laufender Versuch blockiert', () => {
    const d = device(Object.assign(scenario('lead-live', 1800000000000), { closing: true }), { now: 1800000000000 });
    expect(checks(d)[0]).toBe('! #12 MOSER Anna: Der Versuch läuft noch. Erst in der Eingabe beenden.');
    expect(d.v().signMissing).toBe('Es fehlt noch: die mit „!“ markierten Punkte, Name, Unterschrift.');
  });

  it('[S6-AC2] Niemand am Start blockiert', () => {
    const st = scenario('abschluss'); st.athletes.forEach(a => { a.dns = true; });
    expect(checks(device(st))[0]).toBe('! Niemand am Start – es gibt nichts zu werten.');
  });

  it('[S6-AC3] Referenztest 03: Boulder 1 nicht versucht blockiert und bietet „Als DNS markieren“ an', () => {
    const d = device(scenario('tablet-teil'), { layout: 'tablet-quer' });
    expect(checks(d)).toEqual([
      '✓ Gewertet: 4.',
      '! #4 BRANDL Dora hat Boulder 1 nicht versucht. Laut Regelwerk gilt das als „nicht angetreten“ (DNS), ohne Platz. [Als DNS markieren]',
      '✓ Das Jury-Protokoll enthält nur die Boulder dieses Geräts: B1, B2.',
    ]);
    expect([d.v().signOff, d.v().signMissing]).toEqual([true, 'Es fehlt noch: die mit „!“ markierten Punkte.']);
    d.v().closeChecks.find(c => c.hasAct).act();
    expect(checks(d)[0]).toBe('✓ Gewertet: 3 · nicht angetreten (DNS): 1.');
    expect([d.v().signOff, d.v().signMissingShow]).toEqual([false, false]);
  });

  it('[S6-AC3] Wertet das Gerät Boulder 1 nicht, blockiert der fehlende Versuch dort nicht', () => {
    const st = scenario('tablet-teil'); st.mine = [false, true, true, true, true, true, true, true];
    expect(checks(device(st)).filter(c => c.startsWith('!'))).toEqual([]);
  });

  it('[S6-AC4] Hinweise im Wortlaut: Gewertet/DNS, Notizen', () => {
    expect(checks(device(scenario('abschluss')))).toEqual(['✓ Gewertet: 3 · nicht angetreten (DNS): 1.', '✓ 1 Notiz für die Jury kommt mit ins Jury-Protokoll.']);
    const st = scenario('abschluss'); st.athletes[0].note = 'x';
    expect(checks(device(st))[1]).toBe('✓ 2 Notizen für die Jury kommen mit ins Jury-Protokoll.');
  });

  it('[S6-AC4] Hinweise im Wortlaut: Gleichstand und ohne Ergebnis', () => {
    const st = scenario('abschluss'); st.athletes[2].b = st.athletes[1].b.map(c => Object.assign({}, c)); st.athletes[3].dns = false; st.athletes[1].note = '';
    expect(checks(device(st))).toEqual([
      '✓ Gewertet: 4.',
      '= Gleichstand: LEITNER Ben und WIMMER Clara teilen sich Platz 1. Steht ein Vorrunden-Platz fest, im Setup nachtragen.',
      '= Ohne Ergebnis: #4 BRANDL Dora. Bitte prüfen, ob das stimmt.',
    ]);
    st.round = 'quali';
    expect(checks(device(st))[1]).toBe('= Gleichstand: LEITNER Ben und WIMMER Clara teilen sich Platz 1.');
  });

  it('[S6-AC5] Unterschreiben erst mit Name und Unterschrift aus mindestens 6 Punkten', () => {
    const d = device(scenario('abschluss'));
    expect([d.v().signOff, d.v().signMissing]).toEqual([true, 'Es fehlt noch: Name, Unterschrift.']);
    d.v().doSign(); expect(d.S.st().signed).toBe(null);
    d.v().onSigner({ target: { value: 'Kim Berger' } });
    expect(d.v().signMissing).toBe('Es fehlt noch: Unterschrift.');
    d.S.upd({ sig: [[[10, 10], [20, 20], [30, 30], [40, 40], [50, 50]]] });
    expect(d.v().signOff).toBe(true);
    d.S.upd({ sig: [[[10, 10], [20, 20], [30, 30], [40, 40], [50, 50]], [[60, 60]]] });
    expect([d.v().signOff, d.v().signMissingShow]).toEqual([false, false]);
    expect(d.v().signBtnStyle).toContain('background: #4A6B70');
    d.v().doSign();
    expect(d.S.st().signed).toEqual({ name: 'Kim Berger', sig: d.S.st().sig, at: d.clock.t });
  });

  it('[S6-AC6] Das Namensfeld bleibt beim Tippen offen und wird beim Verlassen übernommen', () => {
    const d = device(scenario('abschluss'));
    expect([d.v().nameAsk, d.v().nameKnown]).toEqual([true, false]);
    d.v().onSigner({ target: { value: 'K' } }); d.v().onSigner({ target: { value: 'Kim Berger ' } });
    expect([d.v().nameAsk, d.v().signerVal]).toEqual([true, 'Kim Berger ']);
    d.v().onSignerBlur({ target: { value: 'Kim Berger ' } });
    expect([d.v().nameAsk, d.v().nameKnown, d.v().signerShow]).toEqual([false, true, 'Kim Berger']);
    d.v().nameEdit();
    expect([d.v().nameAsk, d.v().signerVal]).toEqual([true, 'Kim Berger']);
  });

  it('[S6-AC6] Ein leeres Namensfeld wird beim Verlassen nicht übernommen', () => {
    const d = device(scenario('abschluss'));
    d.v().onSigner({ target: { value: '  ' } }); d.v().onSignerBlur({ target: { value: '  ' } });
    expect(d.v().nameAsk).toBe(true);
  });

  it('[S6-AC7] Unterschrift zeichnen im Raster 600 × 200; „Löschen“ leert sie', () => {
    const d = device(scenario('abschluss'));
    expect(d.v().sigEmpty).toBe(true);
    d.v().sigDown(svgEvent(30, 50));
    d.v().sigMove(svgEvent(31, 50)); // unter 4 Rasterpunkten Abstand: kein neuer Punkt
    d.v().sigMove(svgEvent(60, 60)); d.v().sigMove(svgEvent(500, 500));
    d.v().sigUp();
    d.v().sigMove(svgEvent(10, 10)); // nicht mehr am Zeichnen
    expect(d.S.st().sig).toEqual([[[60, 100], [120, 120], [600, 200]]]);
    expect([d.v().sigPath, d.v().sigEmpty]).toEqual(['M60 100 L120 120 L600 200', false]);
    d.v().sigDown(svgEvent(150, 50)); d.v().sigUp();
    expect(d.v().sigPath).toBe('M60 100 L120 120 L600 200 M300 100 l0.1 0');
    d.v().sigDown(svgEvent(1, 1, { pointerType: 'mouse', button: 2 }));
    expect(d.S.st().sig).toHaveLength(2);
    d.v().sigClear();
    expect([d.S.st().sig, d.v().sigEmpty]).toEqual([[], true]);
  });

  it('[S6-AC8] Nach der Unterschrift sind Setup und Eingabe gesperrt', () => {
    const d = device(scenario('tablet-abschluss'));
    d.v().doSign();
    let v = d.v();
    expect([v.isSigned, v.closing, v.showE, v.showLockE, v.showCloseBtn]).toEqual([true, false, false, true, false]);
    expect([v.signedName, v.signedAt, v.sigAria]).toEqual(['Kim Berger', dDate(d.clock.t) + ', ' + dTime(d.clock.t) + ' Uhr', 'Unterschrift von Kim Berger']);
    expect(v.signedPath.startsWith('M60 140 L66 ')).toBe(true);
    d.v().tabs.find(t => t.label === 'Setup').pick();
    v = d.v();
    expect([v.showSetup, v.showLockSetup]).toEqual([false, true]);
    d.v().tabs.find(t => t.label === 'Rangliste').pick();
    expect([d.v().showR, d.v().showLockE]).toEqual([true, false]);
    expect(d.saved().signed.name).toBe('Kim Berger');
  });

  it('[S6-AC9] Referenztest 03: „Eingabe wieder öffnen“ löscht die Unterschrift; die nächste Fassung trägt den Änderungsvermerk', () => {
    const d = device(scenario('abgeschlossen'));
    expect(d.v().isAmended).toBe(false);
    d.v().reopen();
    expect([d.S.st().signed, d.S.st().sig, d.S.st().amend, d.v().showE]).toEqual([null, [], [{ name: 'Kim Berger', at: SIGNED_AT }], true]);
    d.S.upd({ signer: 'Kim Berger', sig: sampleSig() });
    d.v().closeStart();
    expect(checks(d).slice(-1)[0]).toBe('= Neue Fassung: Das Jury-Protokoll bekommt einen Änderungsvermerk zur Fassung vom 07.12.2026, 19:05 Uhr.');
    d.v().doSign();
    expect([d.v().isAmended, d.v().amendText]).toEqual([true, 'Fassung 2 – ersetzt die Fassung vom 07.12.2026, 19:05 Uhr']);
  });
});
