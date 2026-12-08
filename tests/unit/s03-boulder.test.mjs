/* Story 3 (#4): Boulder nachtragen und Rangliste. */
import { describe, it, expect } from 'vitest';
import { device } from '../helpers.mjs';
import { scenario } from '../fixtures.mjs';

const chipOf = (list, label) => list.find(c => c.label === label);

describe('Story 3: Boulder-Eingabe und Rangliste', () => {
  it('[S3-AC1] Je Athlet eine Zeile mit einer Zelle je Boulder, mit Kürzel und Punkten', () => {
    const v = device(scenario('eingabe')).v();
    expect(v.rows.map(r => r.nm)).toEqual(['MOSER Anna', 'LEITNER Ben', 'WIMMER Clara', 'BRANDL Dora']);
    expect(v.rows[0].cells.map(c => c.head + '=' + c.code + '/' + c.pts)).toEqual(['B1=T1/25,0', 'B2=T3/24,8', 'B3=Z1/10,0', 'B4=Z3/9,8']);
    expect(v.rows[0].total).toBe('69,6');
    expect(v.rows[3].cells.map(c => c.code)).toEqual(['–', '–', '–', '–']);
  });

  it('[S3-AC1] Zellenzustände: leer, Zone, Top, ungültig, ausgewählt', () => {
    const st = scenario('eingabe'); st.nB = 5; st.athletes[0].b[4] = { z: 3, t: 2, a: 0, na: false };
    const cells = device(st).v().rows[0].cells;
    expect(cells[0].style).toContain('background: #22383C');
    expect(cells[2].style).toContain('background: #E3EBEC');
    expect(cells[4].style).toContain('border: 1px dashed #8E3B2A');
    expect(cells[4].pts).toBe('ungültig');
    expect(device(st).v().rows[1].cells[2].style).toContain('border: 1px solid #4A6B70');
    expect([cells[1].sel, cells[0].sel]).toEqual([true, false]);
    expect(cells[1].style).toContain('box-shadow: 0 0 0 3px #FFFFFF, 0 0 0 6px #C97B4A');
    const empty = device(Object.assign(scenario('eingabe'), { nB: 5 })).v().rows[0].cells[4];
    expect([empty.code, empty.pts]).toEqual(['–', '0']);
    expect(empty.style).toContain('border: 1px solid #7D8C99');
  });

  it('[S3-AC2] Chips „–“, 1 bis 9 und „10+“ setzen Zone und Top', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: { id: 4, k: 0 } }));
    d.S.setAf(4, () => ({ dns: false }));
    expect(d.v().zChips.map(c => c.label)).toEqual(['–', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10+']);
    chipOf(d.v().zChips, '2').pick();
    chipOf(d.v().tChips, '4').pick();
    expect(d.S.st().athletes[3].b[0]).toMatchObject({ z: 2, t: 4 });
    expect([chipOf(d.v().zChips, '2').sel, chipOf(d.v().tChips, '4').sel]).toEqual([true, true]);
    chipOf(d.v().tChips, '–').pick();
    expect(d.S.st().athletes[3].b[0]).toMatchObject({ z: 2, t: 0 });
  });

  it('[S3-AC2] „10+“ zählt bei jedem Tippen eins weiter, höchstens 99', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: { id: 2, k: 3 } }));
    d.v().tChips[10].pick();
    expect([d.S.st().athletes[1].b[3].t, d.v().tChips[10].label, d.v().tChips[10].sel]).toEqual([10, '10', true]);
    d.v().tChips[10].pick(); d.v().tChips[10].pick();
    expect([d.S.st().athletes[1].b[3].t, d.v().tChips[10].label]).toEqual([12, '12']);
    for (let i = 0; i < 120; i++) d.v().tChips[10].pick();
    expect(d.S.st().athletes[1].b[3].t).toBe(99);
  });

  it('[S3-AC3] Unmögliche Werte sind durchgestrichen und als nicht möglich beschriftet', () => {
    const v = device(scenario('eingabe')).v(); // Anna B2: Zone 2, Top 3
    expect(v.tChips.filter(c => c.dis).map(c => c.label)).toEqual(['1']);
    expect(v.zChips.filter(c => c.dis).map(c => c.label)).toEqual(['4', '5', '6', '7', '8', '9']);
    expect(chipOf(v.tChips, '1').style).toContain('text-decoration: line-through');
    expect(chipOf(v.tChips, '1').aria).toBe('Top im 1. Versuch, nicht möglich');
  });

  it('[S3-AC3] Antippen erklärt, warum es nicht geht, und ändert nichts', () => {
    const d = device(scenario('eingabe'));
    chipOf(d.v().tChips, '1').pick();
    expect(d.v().hasBlocked).toBe(true);
    expect(d.v().blocked).toBe('Top im 1. Versuch geht nicht: Die Zone kam erst im 2. Versuch – das Top kann nicht davor liegen. Ändere zuerst die Zone.');
    expect(d.S.st().athletes[0].b[1]).toMatchObject({ z: 2, t: 3 });
    chipOf(d.v().zChips, '5').pick();
    expect(d.v().blocked).toBe('Zone im 5. Versuch geht nicht: Das Top kam schon im 3. Versuch. Ändere zuerst das Top.');
    expect(d.S.st().athletes[0].b[1]).toMatchObject({ z: 2, t: 3 });
    chipOf(d.v().zChips, '1').pick();
    expect([d.v().hasBlocked, d.S.st().athletes[0].b[1].z]).toEqual([false, 1]);
  });

  it('[S3-AC4] „Kein Versuch“ zählt 0 Punkte und zeigt „k. V.“; „Doch versucht“ hebt es auf', () => {
    const d = device(scenario('eingabe'));
    d.v().naToggle();
    expect(d.S.st().athletes[0].b[1]).toMatchObject({ na: true, z: 0, t: 0, a: 0 });
    expect([d.v().pNa, d.v().rows[0].cells[1].code, d.v().rows[0].cells[1].pts, d.v().rows[0].total]).toEqual([true, 'k. V.', '0', '44,8']);
    expect(d.v().ranking.find(r => r.name === 'MOSER Anna').sub).toBe('25,0 · k. V. · 10,0 · 9,8');
    d.v().naToggle();
    expect([d.v().pNa, d.v().pNotNa, d.v().rows[0].cells[1].code]).toEqual([false, true, '–']);
  });

  it('[S3-AC5] „Nicht angetreten“: ohne Platz am Ende der Rangliste; „Doch angetreten“ hebt es auf', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: { id: 2, k: -1 } }));
    expect([d.v().pIsD, d.v().dStarted, d.v().dStartText]).toEqual([true, true, 'Angetreten']);
    d.v().dnsToggle();
    expect([d.v().dStarted, d.v().dStartText, d.v().pResult]).toEqual([false, 'Nicht angetreten (DNS)', 'nicht angetreten (DNS)']);
    expect(d.v().ranking.map(r => r.placeLabel + ' ' + r.name)).toEqual(['1. WIMMER Clara', '2. MOSER Anna', 'DNS LEITNER Ben', 'DNS BRANDL Dora']);
    expect(d.v().ranking[2]).toMatchObject({ value: '–', sub: 'nicht angetreten' });
    expect(d.v().rows[1].sub).toBe('nicht angetreten');
    d.S.upd({ sel: { id: 2, k: 0 } });
    expect([d.v().pDns, d.v().pIsB, d.v().pResult]).toEqual([true, false, 'nicht angetreten']);
    d.v().dnsToggle();
    expect([d.v().pDns, d.v().pIsB]).toEqual([false, true]);
  });

  it('[S3-AC6] Notiz für die Jury erscheint unter der Rangliste und markiert die Zeile', () => {
    const d = device(scenario('eingabe'));
    expect([d.v().noteShow, d.v().noteHidden, d.v().hasNotes]).toEqual([false, true, false]);
    d.v().noteAdd();
    expect(d.v().noteShow).toBe(true);
    d.v().onNote({ target: { value: 'B2: Start fraglich' } });
    const v = d.v();
    expect([v.hasNotes, v.notesTitle]).toEqual([true, 'Notizen für die Jury (1)']);
    expect(v.notes[0]).toMatchObject({ nm: 'MOSER Anna', meta: '3. Platz · 69,6', text: 'B2: Start fraglich' });
    expect(v.rows[0].sub).toBe('Notiz');
    expect(v.ranking.find(r => r.name === 'MOSER Anna').sub).toBe('25,0 · 24,8 · 10,0 · 9,8 · Notiz');
    v.notes[0].open();
    expect(d.S.st().sel).toEqual({ id: 1, k: -1 });
  });

  it('[S3-AC7] Ergebniszeile kurz: „24,8 Punkte · T3 z2“', () => {
    const d = device(scenario('eingabe'));
    expect([d.v().pTitle, d.v().pResult]).toEqual(['Boulder 2', '24,8 Punkte · T3 z2']);
    d.S.upd({ sel: { id: 1, k: 2 } }); expect(d.v().pResult).toBe('10,0 Punkte · z1');
    d.S.upd({ sel: { id: 4, k: 2 } }); d.S.setAf(4, () => ({ dns: false })); expect(d.v().pResult).toBe('0 Punkte');
  });

  it('[S3-AC8] Weiter und Zurück springen in Rotationsreihenfolge und überspringen DNS', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: { id: 1, k: 0 } }));
    const seen = [];
    for (let i = 0; i < 13; i++) { seen.push(d.S.st().sel.id + '/B' + (d.S.st().sel.k + 1)); d.v().navNext(); }
    expect(seen).toEqual(['1/B1', '2/B1', '3/B1', '1/B2', '2/B2', '3/B2', '1/B3', '2/B3', '3/B3', '1/B4', '2/B4', '3/B4', '1/B1']);
    d.S.upd({ sel: { id: 1, k: 0 } });
    d.v().navPrev();
    expect(d.S.st().sel).toEqual({ id: 3, k: 3 });
  });

  it('[S3-AC8] Das Ziel von Zurück und Weiter steht im aria-label', () => {
    const v = device(Object.assign(scenario('eingabe'), { sel: { id: 3, k: 0 } })).v();
    expect(v.navNextAria).toBe('Weiter: #12 MOSER Anna, Boulder 2');
    expect(v.navPrevAria).toBe('Zurück: #7 LEITNER Ben, Boulder 1');
  });

  it('[S3-AC9] Rangliste: Platz, Startnummer, Name, Einzelwerte, Ergebnis – ohne Balken', () => {
    const v = device(scenario('gleichstand')).v();
    expect(v.ranking.map(r => [r.placeLabel, r.bib, r.name, r.sub, r.value])).toEqual([
      ['1.', '7', 'LEITNER Ben', '24,9 · 24,9 · 9,9 · 10,0', '69,7'],
      ['2.', '23', 'WIMMER Clara', '25,0 · 10,0 · 24,8 · 9,9', '69,7'],
      ['3.', '12', 'MOSER Anna', '25,0 · 24,8 · 10,0 · 9,8', '69,6'],
      ['DNS', '4', 'BRANDL Dora', 'nicht angetreten', '–'],
    ]);
    v.ranking.forEach(r => expect(r).not.toHaveProperty('bars'));
  });

  it('[S3-AC9] Die Rangliste ändert sich sofort mit der Eingabe', () => {
    const d = device(Object.assign(scenario('eingabe'), { sel: { id: 1, k: 2 } }));
    expect(d.v().ranking[0].name).toBe('LEITNER Ben');
    chipOf(d.v().tChips, '1').pick();
    expect(d.v().ranking.map(r => r.name + ' ' + r.value).slice(0, 2)).toEqual(['MOSER Anna 84,6', 'LEITNER Ben 69,7']);
  });

  it('[S3-AC10] Aufgelöster Gleichstand: Hinweis nur an der unteren Zeile', () => {
    const v = device(scenario('gleichstand')).v();
    expect(v.ranking.map(r => r.tieShow)).toEqual([false, true, false, false]);
    expect(v.ranking[1].tieText).toBe('punktgleich mit LEITNER Ben – Tie-Break');
    expect(v.tieRuleB).toBe('Bei Punktgleichheit: 1. Countback auf die Vorrunde, 2. weniger Versuche für die Tops, 3. weniger Versuche für die Zonen.');
  });

  it('[S3-AC10] Ungelöster Gleichstand: „geteilter Platz mit …“; Regel-Satz der Qualifikation', () => {
    const st = scenario('gleichstand'); st.round = 'quali'; st.athletes[2].b = st.athletes[1].b.map(c => Object.assign({}, c));
    const v = device(st).v();
    expect(v.ranking.map(r => r.placeLabel)).toEqual(['1.', '1.', '3.', 'DNS']);
    expect(v.ranking[1].tieText).toBe('geteilter Platz mit LEITNER Ben');
    expect(v.tieRuleB).toBe('Bei Punktgleichheit: 1. weniger Versuche für die Tops, 2. weniger Versuche für die Zonen.');
  });

  it('[S3-AC10] Referenztest 03: Im Halbfinale entscheidet der Countback, in der Qualifikation nicht', () => {
    const st = scenario('gleichstand'); st.athletes[1].prev = 2; st.athletes[2].prev = 1;
    expect(device(st).v().ranking.map(r => r.name).slice(0, 2)).toEqual(['WIMMER Clara', 'LEITNER Ben']);
    st.round = 'quali';
    expect(device(st).v().ranking.map(r => r.name).slice(0, 2)).toEqual(['LEITNER Ben', 'WIMMER Clara']);
  });

  it('[S3-AC11] Die Eingabe legt keine Athleten an: Es gibt nur den Weg zum Setup', () => {
    const d = device({ tab: 'eingabe', startOwn: true });
    const v = d.v();
    expect([v.noAth, v.rows.length]).toEqual([true, 0]);
    v.goSetup();
    expect(d.S.st().tab).toBe('setup');
  });
});
