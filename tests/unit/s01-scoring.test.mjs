/* Story 1 (#2): Wertung als reine Funktionen. Soll-Vorgabe ist golden.json aus dem Prototyp. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { sB, ev, rank } from '../../src/walljudge/core/scoring.mjs';
import { f, nm, fullTitle, clock } from '../../src/walljudge/core/format.mjs';
import { mk, initialState } from '../../src/walljudge/core/model.mjs';
import { golden } from '../fixtures.mjs';

/* Lesbare Felder aus golden.json → Zustand (Abbildung wie in erzeugen.js) */
function stateOf(input) {
  const s = Object.assign(initialState('demo01'), { disc: input.discipline, round: input.round, final: input.round === 'finale', nB: input.numBoulders, R: input.numHolds });
  s.athletes = input.athletes.map(a => Object.assign(mk(a.id, a.name, null, a.hold, a.plus, a.prev, a.time), {
    bib: a.bib, dns: a.dns, top: a.top,
    b: Array.from({ length: 8 }, (_, k) => { const c = a.boulder[k]; return c ? { z: c.zone, t: c.top, a: 0, na: c.noAttempt } : { z: 0, t: 0, a: 0, na: false }; }),
  }));
  return s;
}

describe('Story 1: Wertung', () => {
  it.each(golden.boulderPoints)('[S1-AC1] Boulder Zone $zoneAttempt / Top $topAttempt ergibt $text ($status)', (row) => {
    const r = sB(row.zoneAttempt, row.topAttempt);
    expect(r.p).toBe(row.tenths);
    expect(r.st).toBe(row.status);
    expect(f(r.p)).toBe(row.text);
  });

  it('[S1-AC1] Punkte fallen nie unter 0', () => {
    expect(sB(0, 300).p).toBe(0);
    expect(sB(150, 0).p).toBe(0);
  });

  it.each(golden.displayNames)('[S1-AC2] Name „$input“ wird zu „$expected“', (row) => {
    expect(nm({ name: row.input }, row.index || 0)).toBe(row.expected);
  });

  it.each(golden.titles)('[S1-AC3] Titel „$expected“', (row) => {
    expect(fullTitle({ title: row.input.title, disc: row.input.discipline, age: row.input.age, sex: row.input.sex })).toBe(row.expected);
  });

  it.each(golden.clock)('[S1-AC4] $ms ms werden zu $expected', (row) => {
    expect(clock(row.ms)).toBe(row.expected);
  });

  it.each(golden.rankings)('[S1-AC5] Rangliste: $label', (row) => {
    const got = rank(stateOf(row.input)).map(e => ({ id: e.a.id, displayName: e.nm, place: e.place, shared: !!e.unresolved, dns: !!e.isDns, key: e.key, label: e.lab,
      topAttempts: e.tAtt, zoneAttempts: e.zAtt, previousRoundPlace: e.prev, timeSeconds: e.time }));
    expect(JSON.parse(JSON.stringify(got))).toEqual(row.expected);
  });

  /* Referenztest 01: Vergleich mit einer offiziellen Ergebnisliste (Namen durch Kürzel ersetzt).
     [Kürzel, Boulder 1–4 als „Top Zone“ (0 = nicht erreicht), Vorrundenplatz, offizieller Platz, offizielle Punkte] */
  const W = [['A01', '0 0|4 3|5 1|3 2', 6, 1, 74.1], ['A02', '0 0|0 0|0 1|1 1', 4, 2, 35.0], ['A03', '0 0|0 0|0 2|7 7', 2, 3, 34.3], ['A04', '0 0|0 2|0 2|0 2', 7, 4, 29.7], ['A05', '0 0|0 0|0 1|0 1', 3, 5, 20.0], ['A06', '0 0|0 0|0 2|0 4', 8, 6, 19.6], ['A07', '0 0|0 0|0 4|0 2', 9, 7, 19.6], ['A08', '0 0|0 0|0 2|0 6', 5, 8, 19.4], ['A09', '0 0|0 0|0 1|0 0', 10, 9, 10.0], ['A10', '0 0|0 0|0 0|0 2', 1, 10, 9.9]];
  const M = [['A11', '0 1|2 1|1 1|4 3', 1, 1, 84.6], ['A12', '0 2|4 3|3 2|2 2', 6, 2, 84.3], ['A13', '0 4|2 2|3 2|10 3', 3, 3, 83.5], ['A14', '0 1|0 4|6 6|2 1', 2, 4, 69.1], ['A15', '0 2|0 6|4 3|9 4', 4, 5, 68.3], ['A16', '0 1|3 3|0 3|0 8', 4, 6, 53.9], ['A17', '0 7|0 4|0 5|4 4', 7, 7, 53.4], ['A18', '0 1|0 0|0 0|6 1', 9, 8, 34.5], ['A19', '0 6|0 0|0 7|0 0', 10, 9, 18.9], ['A20', '0 1|0 0|0 0|0 0', 8, 10, 10.0]];
  const cells = (codes) => codes.split('|').map(x => { const [t, z] = x.split(' ').map(Number); return [z, t, 0]; });

  it.each([['AK weiblich', W], ['AK männlich', M]])('[S1-AC6] Referenztest 01: offizielle Ergebnisliste %s', (_, D) => {
    const s = Object.assign(initialState('x'), { disc: 'boulder', nB: 4, round: 'finale', final: true });
    s.athletes = D.map((d, i) => mk(i + 1, d[0], cells(d[1]), 0, false, d[2]));
    const rk = rank(s);
    expect(rk).toHaveLength(10);
    rk.forEach(e => {
      const o = D[e.a.id - 1];
      expect([e.nm, e.place]).toEqual([o[0], o[3]]);
      expect(e.key).toBe(Math.round(o[4] * 10));
    });
  });

  /* Referenztest 02: offizielle Spalte „Score“ [Kürzel, Boulder, Tops, Zonen, Top-Versuche, Zonen-Versuche] */
  const D2 = [['A01', '0 0|4 3|5 1|3 2', 3, 3, 12, 6], ['A02', '0 0|0 0|0 1|1 1', 1, 2, 1, 2], ['A03', '0 0|0 0|0 2|7 7', 1, 2, 7, 9], ['A04', '0 0|0 2|0 2|0 2', 0, 3, 0, 6], ['A05', '0 0|0 0|0 2|0 6', 0, 2, 0, 8],
    ['A06', '0 1|2 1|1 1|4 3', 3, 4, 7, 6], ['A07', '0 2|4 3|3 2|2 2', 3, 4, 9, 9], ['A08', '0 4|2 2|3 2|10 3', 3, 4, 15, 11], ['A09', '0 1|0 4|6 6|2 1', 2, 4, 8, 12], ['A10', '0 2|0 6|4 3|9 4', 2, 4, 13, 15], ['A11', '0 1|3 3|0 3|0 8', 1, 4, 3, 15], ['A12', '0 7|0 4|0 5|4 4', 1, 4, 4, 20], ['A13', '0 1|0 0|0 0|6 1', 1, 2, 6, 2], ['A14', '0 6|0 0|0 7|0 0', 0, 2, 0, 13]];

  it.each(D2)('[S1-AC7] Referenztest 02: Zählweise %s (%s)', (name, codes, tops, zones, tAtt, zAtt) => {
    const s = Object.assign(initialState('x'), { nB: 4 });
    const e = ev(mk(1, name, cells(codes)), 0, s);
    expect([e.tops, e.zones, e.tAtt, e.zAtt]).toEqual([tops, zones, tAtt, zAtt]);
  });

  it('[S1-AC7] Referenztest 02: Bei gleichen Punkten und Top-Versuchen entscheiden weniger Zonen-Versuche', () => {
    const s = Object.assign(initialState('x'), { nB: 2 });
    s.athletes = [mk(1, 'X', [[3, 4, 0], [0, 0, 0]]), mk(2, 'Y', [[1, 4, 0], [0, 0, 0]])];
    expect(rank(s).map(e => e.place + '. ' + e.nm + ' ' + e.lab + ' zAtt ' + e.zAtt)).toEqual(['1. Y 24,7 zAtt 1', '2. X 24,7 zAtt 3']);
  });

  it('[S1-AC7] Ein Top ohne eingetragene Zone zählt voll; die Zone gilt mit dem Top-Versuch', () => {
    const e = ev(mk(1, 'X', [[0, 4]]), 0, Object.assign(initialState('x'), { nB: 1 }));
    expect([e.key, e.zones, e.zAtt]).toEqual([247, 1, 4]);
  });

  const CORE = ['scoring.mjs', 'format.mjs', 'model.mjs'];
  it.each(CORE)('[S1-AC8] %s kommt ohne DOM, window und Date.now() aus', (file) => {
    const src = fs.readFileSync(path.join(process.cwd(), 'src/walljudge/core', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(src).not.toMatch(/\bwindow\b|\bdocument\b|\bnavigator\b|\blocalStorage\b|Date\.now|Math\.random|from 'react'/);
  });

  it('[S1-AC8] Gleiche Eingabe ergibt gleiche Ausgabe; die Eingabe bleibt unverändert', () => {
    const s = stateOf(golden.rankings[0].input);
    const before = JSON.stringify(s);
    const flat = () => JSON.stringify(rank(s).map(e => [e.a.id, e.place, e.key, e.lab, e.unresolved, e.tieWith.map(o => o.a.id)]));
    const a = flat(), b = flat();
    expect(a).toBe(b);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('[S1-AC9] Die Punkteformel steht nur in sB (scoring.mjs)', () => {
    const dir = path.join(process.cwd(), 'src/walljudge');
    const files = fs.readdirSync(dir, { recursive: true }).filter(x => /\.(mjs|jsx)$/.test(x));
    const withFormula = files.filter(x => /250 - \(|100 - \(/.test(fs.readFileSync(path.join(dir, x), 'utf8')));
    expect(withFormula).toEqual([path.join('core', 'scoring.mjs')]);
  });
});
