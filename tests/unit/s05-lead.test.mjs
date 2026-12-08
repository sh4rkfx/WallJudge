/* Story 5 (#6): Lead – Nachtragen und Live-Protokoll. Uhr und Timer werden im Test gestellt. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { device } from '../helpers.mjs';
import { scenario } from '../fixtures.mjs';

const lead = (patch) => device(Object.assign(scenario('lead-eingabe'), patch || {}));
const liveD = (patch) => lead(Object.assign({ mode: 'live', sel: { id: 2, k: 0 } }, patch || {}));
const ath = (d, id) => d.S.st().athletes.find(a => a.id === (id || d.S.st().sel.id));
const tap = (d, n, gap) => { for (let i = 0; i < n; i++) { d.clock.t += gap || 4000; d.v().ll.holdNext(); } };
const fresh = (d) => { d.S.setAf(2, () => ({ hold: 0, plus: false })); return d; };

afterEach(() => { vi.useRealTimers(); });

describe('Story 5: Lead', () => {
  it('[S5-AC1] Nachtragen: −5, −, + und +5 bleiben zwischen 0 und der Griffzahl', () => {
    const d = lead({ R: 34 });
    expect([d.v().pTitle, d.v().pResult, d.v().holdShow]).toEqual(['#12 MOSER Anna · Lead', 'Höhe 31+', '31']);
    d.v().holdPlus(); expect(ath(d).hold).toBe(32);
    d.v().holdP5(); expect([ath(d).hold, ath(d).plus]).toEqual([34, false]);
    d.v().holdPlus(); expect(ath(d).hold).toBe(34);
    d.v().holdM5(); d.v().holdMinus(); expect(ath(d).hold).toBe(28);
    for (let i = 0; i < 10; i++) d.v().holdM5();
    expect([ath(d).hold, d.v().holdShow, d.v().pResult]).toEqual([0, '–', 'Höhe –']);
  });

  it('[S5-AC1] Plus und Top lassen sich schalten; am letzten Griff und bei Top ist Plus gesperrt', () => {
    const d = lead();
    expect([d.v().plusOn, d.v().plusText, d.v().plusDisabled]).toEqual([true, 'an', false]);
    d.v().plusToggle(); expect([d.v().plusOn, d.v().plusText, d.v().pResult]).toEqual([false, 'aus', 'Höhe 31']);
    d.v().setTop(); expect([d.v().isTop, d.v().plusDisabled, d.v().holdShow, d.v().pResult]).toEqual([true, true, 'Top', 'Höhe Top']);
    d.v().setTop(); expect(d.v().isTop).toBe(false);
    for (let i = 0; i < 3; i++) d.v().holdP5();
    expect([ath(d).hold, d.v().plusDisabled]).toEqual([40, true]);
  });

  it('[S5-AC2] „Start – verlässt den Boden“ startet die Kletterzeit', () => {
    const d = fresh(liveD());
    expect([d.v().leadLive, d.v().ll.isReady, d.v().ll.status, d.v().ll.clock]).toEqual([true, true, 'Bereit', '6:00']);
    d.v().ll.start();
    expect([ath(d).lst, ath(d).t0, d.v().ll.isClimbing, d.v().ll.status]).toEqual(['klettert', d.clock.t, true, 'Klettert']);
    d.clock.t += 75000;
    expect([d.v().ll.clock, d.v().ll.resultNote, d.v().ll.timeAria]).toEqual(['4:45', 'geklettert 1:15', 'Restzeit 4:45, geklettert 1:15']);
  });

  it('[S5-AC3] Jeder Tipp auf „Griff n kontrolliert“ zählt einen Griff weiter', () => {
    const d = fresh(liveD()); d.v().ll.start();
    expect(d.v().ll.nextLabel).toBe('Griff 1 kontrolliert');
    tap(d, 3);
    expect([ath(d).hold, d.v().ll.result, d.v().ll.nextLabel, d.v().ll.pressHint]).toEqual([3, '3', 'Griff 4 kontrolliert', 'Tippen = nächster Griff · 2 Sekunden halten = Top']);
    expect(ath(d).log.map(e => e.k + (e.n || ''))).toEqual(['start', 'hold1', 'hold2', 'hold3']);
  });

  it('[S5-AC4] Ein zweiter Tipp innerhalb von 700 ms wird ignoriert und gemeldet', () => {
    const d = fresh(liveD()); d.v().ll.start(); tap(d, 2);
    d.clock.t += 699; d.v().ll.holdNext();
    expect([ath(d).hold, d.v().ll.hasHint, d.v().ll.hint]).toEqual([2, true, 'Doppeltipp ignoriert: Griff 2 ist schon erfasst.']);
    d.clock.t += 1; d.v().ll.holdNext();
    expect([ath(d).hold, d.v().ll.hasHint]).toEqual([3, false]);
  });

  it('[S5-AC5] 2 Sekunden halten ergibt Top, mit Fortschrittsbalken', () => {
    vi.useFakeTimers();
    const d = fresh(liveD()); d.v().ll.start(); tap(d, 5);
    d.clock.t += 3000;
    d.v().ll.pressStart({ pointerType: 'touch' });
    expect([d.v().ll.nextLabel, d.v().ll.pressFill]).toEqual(['Weiter halten für Top …', 'display: block; height: 100%; background: #C97B4A; width: 0%']);
    d.clock.t += 1000; vi.advanceTimersByTime(1000);
    expect(d.v().ll.pressFill).toContain('width: 50%');
    expect(ath(d).lst).toBe('klettert');
    d.clock.t += 1000; vi.advanceTimersByTime(1000);
    expect([ath(d).top, ath(d).lst, ath(d).hold, d.v().ll.result, d.v().ll.isDone]).toEqual([true, 'fertig', 5, 'Top', true]);
    d.v().ll.pressEnd(); d.v().ll.holdNext(); // der Klick nach dem Loslassen zählt nicht als Griff
    expect(ath(d).hold).toBe(5);
    expect(d.v().ranking[0]).toMatchObject({ name: 'LEITNER Ben', value: 'Top' });
  });

  it('[S5-AC5] Kürzer als 2 Sekunden gehalten ist ein normaler Tipp', () => {
    vi.useFakeTimers();
    const d = fresh(liveD()); d.v().ll.start(); tap(d, 1);
    d.clock.t += 3000;
    d.v().ll.pressStart({ pointerType: 'mouse', button: 0 });
    d.clock.t += 1900; vi.advanceTimersByTime(1900);
    d.v().ll.pressEnd(); d.v().ll.holdNext();
    vi.advanceTimersByTime(5000);
    expect([ath(d).hold, ath(d).top, ath(d).lst, d.S.st().pressing]).toEqual([2, false, 'klettert', null]);
  });

  it('[S5-AC5] Am letzten Griff genügt ein Tipp für das Top', () => {
    const d = fresh(liveD({ R: 10 })); d.v().ll.start(); tap(d, 10);
    expect([d.v().ll.nextLabel, d.v().ll.pressHint]).toEqual(['Top – Umlenkung geclippt', 'Tippen = Top']);
    d.clock.t += 4000; d.v().ll.holdNext();
    expect([ath(d).top, ath(d).lst, ath(d).time]).toEqual([true, 'fertig', 44]);
  });

  it('[S5-AC6] „Versuch beendet“ fragt „n“ oder „n+“; die Antwort speichert Ergebnis und ganze Sekunden', () => {
    const d = fresh(liveD()); d.v().ll.start(); tap(d, 7);
    d.clock.t += 2900; d.v().ll.end();
    expect([ath(d).lst, d.v().ll.isEnd, d.v().ll.status]).toEqual(['ende', true, 'Beendet']);
    expect(d.v().ll.choices.map(c => [c.code, c.text])).toEqual([['7', 'Keine Bewegung weiter'], ['7+', 'Bewegung Richtung Griff 8']]);
    d.clock.t += 60000; // Bedenkzeit zählt nicht zur Kletterzeit
    d.v().ll.choices[1].pick();
    expect([ath(d).hold, ath(d).plus, ath(d).lst, ath(d).time, d.v().ll.result, d.v().ll.status]).toEqual([7, true, 'fertig', 30, '7+', 'Gespeichert']);
    expect(d.v().ranking.find(r => r.name === 'LEITNER Ben').value).toBe('7+');
  });

  it('[S5-AC6] Ohne Griff endet der Versuch ohne Rückfrage mit „–“', () => {
    const d = fresh(liveD()); d.v().ll.start(); d.clock.t += 5000; d.v().ll.end();
    expect([ath(d).lst, ath(d).hold, ath(d).time]).toEqual(['fertig', 0, 5]);
  });

  it('[S5-AC7] Läuft die Kletterzeit ab, endet der Versuch von selbst', () => {
    const d = fresh(liveD()); d.v().ll.start(); tap(d, 4);
    d.clock.t = ath(d).t0 + 359999; d.S.tick();
    expect(ath(d).lst).toBe('klettert');
    d.clock.t += 1; d.S.tick();
    expect([ath(d).lst, d.v().ll.isEnd, d.v().ll.hint, d.v().ll.clock]).toEqual(['ende', true, 'Zeit abgelaufen – Versuch beendet.', '0:00']);
    d.v().ll.choices[0].pick();
    expect([ath(d).time, d.v().ll.result]).toEqual([360, '4']);
  });

  it('[S5-AC7] Zeitablauf ohne Griff speichert sofort „–“', () => {
    const d = fresh(liveD({ limit: 120 })); d.v().ll.start();
    d.clock.t += 120000; d.S.tick();
    expect([ath(d).lst, ath(d).time, ath(d).log.map(e => e.k)]).toEqual(['fertig', 120, ['start', 'fall', 'res']]);
  });

  it('[S5-AC7] Die letzte Minute ist hervorgehoben', () => {
    const d = fresh(liveD()); d.v().ll.start();
    d.clock.t += 299000; expect(d.v().ll.clockStyle).toContain('color: #22383C');
    d.clock.t += 1000; expect(d.v().ll.clockStyle).toContain('color: #8E3B2A; text-decoration: underline');
  });

  it('[S5-AC8] Im Finale lässt sich die Kletterzeit um ±1 und ±10 Sekunden korrigieren, begrenzt auf 0 bis zur Kletterzeit', () => {
    const d = device(scenario('tablet-lead'));
    expect([d.v().showTimeCorr, d.v().timeShow]).toEqual([true, '3:34']);
    d.v().timeP1(); d.v().timeP10(); expect(ath(d).time).toBe(225);
    d.v().timeM1(); d.v().timeM10(); d.v().timeM10(); expect([ath(d).time, d.v().timeShow]).toEqual([204, '3:24']);
    for (let i = 0; i < 30; i++) d.v().timeP10(); expect(ath(d).time).toBe(360);
    for (let i = 0; i < 50; i++) d.v().timeM10(); expect(ath(d).time).toBe(0);
    expect(lead().v().showTimeCorr).toBe(false);
  });

  it('[S5-AC9] Protokoll: Zeitstempel, neueste zuerst', () => {
    const d = device(scenario('lead-pruefen', 1800000000000), { now: 1800000000000 });
    const log = d.v().ll.log;
    expect(log.map(e => e.time + ' ' + e.text)).toEqual(['2:31 Versuch beendet', '1:36 Griff 23 kontrolliert', '1:32 Griff 22 kontrolliert']);
    expect(d.v('tablet-quer').ll.log).toHaveLength(8);
    expect(log[0].style).toContain('font-weight: 600');
  });

  it('[S5-AC9] Der letzte Eintrag lässt sich zurücknehmen; ein gespeichertes Ergebnis über „Ergebnis ändern“', () => {
    const d = fresh(liveD());
    expect(d.v().ll.canUndo).toBe(false);
    d.v().ll.start(); tap(d, 3);
    expect(d.v().ll.undoLabel).toBe('Rückgängig: „Griff 3 kontrolliert“');
    d.v().ll.undo(); expect(ath(d).hold).toBe(2);
    d.clock.t += 2000; d.v().ll.end();
    expect(d.v().ll.undoLabel).toBe('Rückgängig: „Versuch beendet“');
    d.v().ll.choices[0].pick();
    expect([d.v().ll.undoLabel, ath(d).time]).toEqual(['Ergebnis ändern', 14]);
    d.v().ll.undo(); expect([ath(d).lst, ath(d).time]).toEqual(['ende', 0]);
    d.v().ll.undo(); expect([ath(d).lst, ath(d).tEnd]).toEqual(['klettert', 0]);
    d.v().ll.undo(); d.v().ll.undo(); d.v().ll.undo();
    expect([ath(d).lst, ath(d).hold, ath(d).t0, d.v().ll.canUndo]).toEqual(['bereit', 0, 0, false]);
  });

  it('[S5-AC10] Lead-Rangliste im Halbfinale: gleiche Höhe, Countback entscheidet, Hinweis an der unteren Zeile', () => {
    const v = device(scenario('lead-rangliste')).v();
    expect(v.ranking.map(r => [r.placeLabel, r.name, r.value, r.sub, r.tieShow])).toEqual([
      ['1.', 'WIMMER Clara', '31+', 'Vorrunde 1.', false], ['2.', 'MOSER Anna', '31+', 'Vorrunde 3.', true], ['3.', 'LEITNER Ben', '29', 'Vorrunde 2.', false]]);
    expect(v.ranking[1].tieText).toBe('gleiche Höhe wie WIMMER Clara – Tie-Break');
    expect(v.tieRuleL).toBe('Bei gleicher Höhe: Countback auf die Vorrunde.');
  });

  it('[S5-AC10] Lead-Finale: Die Rangliste zeigt die Zeit; um Podiumsplätze entscheidet die Kletterzeit', () => {
    const v = device(scenario('tablet-lead')).v('tablet-quer');
    expect(v.ranking.map(r => [r.placeLabel, r.name, r.sub])).toEqual([['1.', 'WIMMER Clara', 'Vorrunde – · Zeit 3:18'], ['2.', 'MOSER Anna', 'Vorrunde – · Zeit 3:34'], ['3.', 'LEITNER Ben', 'Vorrunde 2.']]);
    expect(v.tieRuleL).toBe('Bei gleicher Höhe: Countback auf die Vorrunde. Um Podiumsplätze entscheidet danach die Kletterzeit.');
    expect(v.mHead.map(h => h.label)).toEqual(['Athlet', 'Griff', 'Zeit']);
    const q = device(Object.assign(scenario('lead-rangliste'), { round: 'quali' })).v();
    expect([q.ranking.map(r => r.placeLabel), q.tieRuleL]).toEqual([['1.', '1.', '3.'], 'Bei gleicher Höhe teilen sich die Athletinnen und Athleten den Platz.']);
  });
});
