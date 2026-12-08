/* Story 8 (#9): Das Gerät wertet nur die zugewiesenen Boulder. */
import { describe, it, expect } from 'vitest';
import { pdfBytes } from '../../src/walljudge/core/pdf.mjs';
import { device } from '../helpers.mjs';
import { scenario } from '../fixtures.mjs';

const text = (bytes) => Buffer.from(bytes).toString('latin1');

describe('Story 8: Eigene Boulder', () => {
  it('[S8-AC1] Die Auswahl steht in der Eingabe: ein Chip je Boulder, „nur auswerten“, Name, Fertig', () => {
    const d = device(scenario('nach-setup'));
    const v = d.v();
    expect([v.showMinePick, v.mineOpen, v.minePickTitle]).toEqual([true, true, 'Welche Boulder wertest du auf diesem Gerät?']);
    expect(v.mineChips.map(c => c.label + (c.sel ? '*' : ''))).toEqual(['B1', 'B2*', 'B3', 'B4']);
    expect([v.nameAsk, v.mineNone]).toEqual([true, false]);
    v.mineChips[2].pick();
    expect(d.S.st().mine.slice(0, 4)).toEqual([false, true, true, false]);
    d.v().mineChips[1].pick();
    expect(d.v().mineChips.map(c => c.sel)).toEqual([false, false, true, false]);
    d.v().onSigner({ target: { value: 'Kim Berger' } });
    d.v().mineDone();
    expect([d.v().mineOpen, d.v().nameKnown, d.S.st().signerOk]).toEqual([false, true, true]);
  });

  it('[S8-AC1] Die Auswahl gehört nicht ins Setup: Das Setup kennt sie nicht, und sie reist nicht mit dem Setup', () => {
    const d = device(scenario('nach-setup'));
    d.v().tabs.find(t => t.label === 'Setup').pick();
    expect([d.v().showSetup, d.v().showE]).toEqual([true, false]); // die Auswahl hängt an der Eingabe
  });

  it('[S8-AC2] Zugeklappt: „Ich werte: …“ mit „Ändern“', () => {
    const d = device(Object.assign(scenario('teil'), { sel: null }));
    expect([d.v().showMinePick, d.v().mineClosed, d.v().minePickTitle]).toEqual([true, true, 'Ich werte: B1, B2']);
    d.v().mineOpenDo();
    expect([d.v().mineOpen, d.v().minePickTitle]).toEqual([true, 'Welche Boulder wertest du auf diesem Gerät?']);
    d.v().mineNoneDo(); d.v().mineDone();
    expect([d.v().mineNone, d.v().minePickTitle]).toEqual([true, 'Ich werte: keinen (nur Auswertung)']);
    expect(device(scenario('eingabe')).v().showMinePick).toBe(false); // wertet alles und hat nie gewählt: keine Auswahlzeile
    const all = device(Object.assign(scenario('eingabe'), { mineOpen: true }));
    all.v().mineDone(); all.S.upd({ mineOpen: true });
    expect(all.v().mineChips.every(c => c.sel)).toBe(true);
  });

  it('[S8-AC3] Referenztest 03: Boulder anderer Geräte sind gesperrt', () => {
    const d = device(Object.assign(scenario('teil'), { sel: null }));
    const cells = d.v().rows[1].cells;
    expect(cells.map(c => c.head + '=' + c.pts)).toEqual(['B1=24,9', 'B2=24,9']);
    const all = device(Object.assign(scenario('teil'), { sel: null, recv: [{ f: 'Lena Hofer', bs: [2], at: 0, sg: 0, n: 4, got: 0 }] })).v().rows[1].cells;
    expect(all.map(c => c.head)).toEqual(['B1', 'B2', 'B3']);
    const st = scenario('teil'); st.mine = [true, false, true, true, true, true, true, true]; st.recv = []; st.sel = null;
    const e = device(st);
    expect(e.v().rows[0].cells.map(c => c.head)).toEqual(['B1', 'B3', 'B4']);
  });

  it('[S8-AC3] Eine fremde Zelle zeigt „anderes Gerät“ und lässt sich nicht auswählen', () => {
    /* Sichtbar werden fremde Boulder erst, wenn sie eingelesen sind; bis dahin fehlt die Spalte. Eingelesen sind sie gesperrt. */
    const st = Object.assign(scenario('teil'), { sel: null, recv: [{ f: 'Lena Hofer', bs: [2, 3], at: 0, sg: 1, n: 4, got: 0 }] });
    const d = device(st);
    const c = d.v().rows[0].cells[2];
    expect(c.aria).toBe('MOSER Anna, Boulder 3: Zone im 1. Versuch, 10,0 Punkte. Übernommen von Lena Hofer');
    expect(c.style).toContain('border-style: dotted; cursor: default');
    c.pick();
    expect(d.S.st().sel).toBe(null);
  });

  it('[S8-AC3] Zurück und Weiter überspringen fremde Boulder', () => {
    const d = device(Object.assign(scenario('teil'), { sel: { id: 1, k: 0 } }));
    const seen = [];
    for (let i = 0; i < 9; i++) { seen.push(d.S.st().sel.id + '/B' + (d.S.st().sel.k + 1)); d.v().navNext(); }
    expect(seen).toEqual(['1/B1', '2/B1', '3/B1', '4/B1', '1/B2', '2/B2', '3/B2', '4/B2', '1/B1']);
  });

  it('[S8-AC4] Referenztest 03: Die Rangliste nennt offene Boulder; die Gesamtpunkte in der Eingabe entfallen', () => {
    const d = device(Object.assign(scenario('teil'), { sel: null }));
    const v = d.v('tablet-quer');
    expect([v.partial, v.partialText]).toEqual([true, 'Noch offen: B3, B4. Ergebnisse der anderen Geräte im Tab „Austausch“ einlesen – bis dahin ist die Rangliste unvollständig.']);
    expect([v.rows[0].total, v.rows[0].extra, v.mHead.map(h => h.label)]).toEqual(['', [], ['Athlet', 'B1', 'B2']]);
    d.S.upd({ recv: [{ f: 'Lena Hofer', bs: [2, 3], at: 0, sg: 1, n: 4, got: 0 }] });
    expect([d.v().partial, d.v().rows[0].total]).toEqual([false, '69,6']);
  });

  it('[S8-AC5] Teil-Protokoll: nur eigene Boulder, ohne Platz und Gesamt, Reihenfolge des Setups', () => {
    const st = scenario('teil'); st.signed = { name: 'Kim Berger', sig: [], at: new Date(2026, 11, 7, 19, 5).getTime() };
    const t = text(pdfBytes(st, 0));
    expect(t).toContain('gewertet auf diesem Ger\xe4t: B1, B2 von 4 Bouldern');
    expect(t).toContain('Reihenfolge wie im Setup. Dieses Protokoll enth\xe4lt nur die auf diesem Ger\xe4t gewerteten Boulder, daher ohne Platzierung und Gesamtpunkte.');
    ['(B1) Tj', '(B2) Tj', '(k. V.) Tj'].forEach(x => expect(t).toContain(x));
    ['(B3) Tj', '(B4) Tj', '(Platz) Tj', '(Gesamt) Tj', '(1.) Tj', 'Gleichstand:'].forEach(x => expect(t).not.toContain(x));
    const order = ['MOSER Anna', 'LEITNER Ben', 'WIMMER Clara', 'BRANDL Dora'].map(n => t.indexOf('(' + n + ') Tj'));
    expect(order.slice().sort((a, b) => a - b)).toEqual(order);
    expect(order.every(i => i > 0)).toBe(true);
  });

  it('[S8-AC6] Mit „Keinen – nur auswerten“ gibt es kein „Eingabe abschließen“', () => {
    const d = device(Object.assign(scenario('teil'), { sel: null }));
    expect(d.v().showCloseBtn).toBe(true);
    expect(d.v().closeHint).toBe('Danach unterschreibst du und übergibst deine Ergebnisse an den Auswerter.');
    d.v().mineNoneDo();
    expect([d.v().showCloseBtn, d.v().rows[0].cells]).toEqual([false, []]);
  });

  it('[S8-AC7] Nach übernommenem Setup schließt „Fertig“ erst, wenn gewählt wurde', () => {
    const d = device(Object.assign(scenario('nach-setup'), { mine: [false, false, false, false, false, false, false, false], mineSet: false, imported: true }));
    expect([d.v().mineDoneOff, d.v().mineNone]).toEqual([true, false]);
    expect(d.v().mineDoneStyle).toContain('cursor: not-allowed');
    d.v().mineDone();
    expect(d.v().mineOpen).toBe(true);
    d.v().mineNoneDo();
    expect([d.v().mineDoneOff, d.v().mineNone]).toEqual([false, true]);
    d.v().mineDone();
    expect(d.v().mineOpen).toBe(false);
    const e = device(Object.assign(scenario('nach-setup'), { mine: [false, false, false, false, false, false, false, false], mineSet: false }));
    e.v().mineChips[0].pick(); e.v().mineDone();
    expect([e.v().mineOpen, e.v().minePickTitle]).toEqual([false, 'Ich werte: B1']);
  });
});
