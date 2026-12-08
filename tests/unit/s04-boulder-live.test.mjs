/* Story 4 (#5): Versuche live gegen die Boulderzeit zählen. Die Uhr wird im Test gestellt, nicht abgewartet. */
import { describe, it, expect } from 'vitest';
import { device } from '../helpers.mjs';
import { scenario } from '../fixtures.mjs';

const live = (k) => { const st = scenario('eingabe'); st.athletes[3].dns = false; return device(Object.assign(st, { mode: 'live', sel: { id: 4, k: k || 0 } })); };
const cell = (d) => d.S.st().athletes[3].b[d.S.st().sel.k];

describe('Story 4: Boulder live', () => {
  it('[S4-AC1] „Neuer Versuch“ zählt hoch; der erste startet die Zeit', () => {
    const d = live();
    expect([d.v().modeLive, d.v().liveAtt, d.v().liveAttLabel, d.v().bClockLabel, d.v().bClock]).toEqual([true, '0', 'Noch kein Versuch', 'Zeit je Boulder', '5:00']);
    d.v().liveNew();
    expect([cell(d).a, cell(d).t0, d.v().liveAtt, d.v().liveAttLabel, d.v().bClockLabel]).toEqual([1, d.clock.t, '1', 'Versuch', 'Restzeit']);
    d.clock.t += 20000; d.v().liveNew(); d.v().liveNew();
    expect([cell(d).a, cell(d).t0, d.v().liveAttLabel, d.v().bClock]).toEqual([3, d.clock.t - 20000, 'Versuche', '4:40']);
  });

  it('[S4-AC2] „Zone gehalten“ trägt die Zone im laufenden Versuch ein – nur einmal, nicht ohne Versuch', () => {
    const d = live();
    expect(d.v().liveZoneDis).toBe(true);
    d.v().liveZone();
    expect(cell(d).z).toBe(0);
    d.v().liveNew(); d.v().liveNew(); d.v().liveZone();
    expect([cell(d).z, d.v().liveZoneDis, d.v().liveAttLabel]).toEqual([2, true, 'Versuche – Zone im 2. Versuch']);
    d.v().liveNew(); d.v().liveZone();
    expect(cell(d).z).toBe(2);
  });

  it('[S4-AC3] „Top“ trägt das Top ein und schließt den Boulder ab', () => {
    const d = live();
    expect(d.v().liveTopDis).toBe(true);
    d.v().liveTop(); expect(cell(d).t).toBe(0);
    d.v().liveNew(); d.v().liveZone(); d.v().liveNew(); d.v().liveNew(); d.v().liveTop();
    expect(cell(d)).toMatchObject({ z: 1, t: 3, a: 3 });
    const v = d.v();
    expect([v.bClock, v.bClockLabel, v.liveNewDis, v.liveTopDis, v.liveZoneDis, v.bCanStart, v.bCanReset]).toEqual(['Top', 'Boulder abgeschlossen', true, true, true, false, false]);
    expect(v.liveAttLabel).toBe('Versuche – Top, Boulder abgeschlossen');
    v.liveNew();
    expect(cell(d).a).toBe(3);
    expect(d.v().pResult).toBe('24,8 Punkte · T3 z1');
  });

  it('[S4-AC4] „Letzten Versuch zurücknehmen“ entfernt Zone oder Top dieses Versuchs', () => {
    const d = live();
    d.v().liveNew(); d.v().liveNew(); d.v().liveZone(); d.v().liveNew(); d.v().liveTop();
    d.v().liveUndo();
    expect(cell(d)).toMatchObject({ a: 2, z: 2, t: 0 });
    d.v().liveUndo();
    expect(cell(d)).toMatchObject({ a: 1, z: 0, t: 0 });
    d.v().liveUndo(); d.v().liveUndo();
    expect(cell(d)).toMatchObject({ a: 0, z: 0, t: 0 });
  });

  it('[S4-AC5] Countdown: „Zeit starten“, herunterlaufen, „Zeit zurücksetzen“', () => {
    const d = live();
    expect([d.v().bCanStart, d.v().bCanReset, d.v().bClockAria]).toEqual([true, false, 'Restzeit am Boulder']);
    d.v().bStart();
    expect([d.v().bCanStart, d.v().bCanReset, cell(d).a]).toEqual([false, true, 0]);
    d.clock.t += 61500;
    expect(d.v().bClock).toBe('3:58');
    expect(d.v().bTimerBox).toBe('border: 2px solid #22383C; background: #FFFFFF');
    d.v().bReset();
    expect([d.v().bClock, d.v().bClockLabel, d.v().bCanStart]).toEqual(['5:00', 'Zeit je Boulder', true]);
  });

  it('[S4-AC5] Der Countdown folgt der eingestellten Zeit je Boulder (Finale 4:00)', () => {
    const d = live();
    d.S.upd({ round: 'finale', final: true, limitB: 240 });
    expect(d.v().bClock).toBe('4:00');
    d.v().bStart(); d.clock.t += 239000;
    expect(d.v().bClock).toBe('0:01');
  });

  it('[S4-AC5] Die Uhr meldet der Oberfläche zweimal je Sekunde eine Änderung, solange eine Boulderzeit läuft', () => {
    const d = live();
    let n = 0; d.S.subscribe(() => { n++; });
    d.S.tick(); expect(n).toBe(0);
    d.v().bStart(); n = 0;
    d.clock.t += 500; d.S.tick();
    expect(n).toBe(1);
  });

  it('[S4-AC6] Zeit abgelaufen: „Neuer Versuch“ gesperrt, Zone und Top im laufenden Versuch noch möglich', () => {
    const d = live();
    d.v().liveNew(); d.v().liveNew();
    d.clock.t += 299000; d.S.tick();
    expect([cell(d).over, d.v().bOver]).toEqual([undefined, false]);
    d.clock.t += 1000; d.S.tick();
    const v = d.v();
    expect([cell(d).over, v.bOver, v.bClockLabel, v.bClock, v.liveNewDis, v.liveZoneDis, v.liveTopDis, v.bClockColor]).toEqual([true, true, 'Zeit abgelaufen', '0:00', true, false, false, '#8A4B24']);
    v.liveNew();
    expect(cell(d).a).toBe(2);
    v.liveZone(); d.v().liveTop();
    expect(cell(d)).toMatchObject({ z: 2, t: 2, a: 2 });
    expect(d.v().bOver).toBe(false);
  });

  it('[S4-AC6] „Zeit zurücksetzen“ hebt die Sperre auf (Eingriff des Schiedsrichters)', () => {
    const d = live();
    d.v().liveNew(); d.clock.t += 300000; d.S.tick();
    expect(d.v().liveNewDis).toBe(true);
    d.v().bReset();
    expect([d.v().liveNewDis, d.v().bOver]).toEqual([false, false]);
    d.v().liveNew();
    expect(cell(d).a).toBe(2);
  });

  it('[S4-AC7] Der Wechsel zwischen Live und Nachtragen behält die Werte; gleiche Punkte auf beiden Wegen', () => {
    const d = live(2);
    d.v().liveNew(); d.v().liveNew(); d.v().liveZone(); d.v().liveNew(); d.v().liveTop();
    d.v().modeSwitch.find(m => m.label === 'Nachtragen').pick();
    expect([d.v().modeN, d.v().modeLive]).toEqual([true, false]);
    expect([d.v().zChips.find(c => c.sel).label, d.v().tChips.find(c => c.sel).label]).toEqual(['2', '3']);
    const e = device(Object.assign(scenario('eingabe'), { sel: { id: 2, k: 3 } }));
    e.S.setCell(2, 2, () => ({ z: 2, t: 3 }));
    expect(d.v().rows[3].cells[2].pts).toBe(e.v().rows[1].cells[2].pts);
    d.v().modeSwitch.find(m => m.label === 'Live').pick();
    expect([d.v().liveAtt, d.S.st().mode]).toEqual(['3', 'live']);
  });
});
