/* Story 2 (#3): Wettbewerb ohne Anmeldung einrichten – Logik des Setups und Speicherung. */
import { describe, it, expect } from 'vitest';
import { device } from '../helpers.mjs';
import { scenario, memoryStorage } from '../fixtures.mjs';
import { KEEP } from '../../src/walljudge/core/model.mjs';

const times = (n, fn) => { for (let i = 0; i < n; i++) fn(); };

describe('Story 2: Setup', () => {
  it('[S2-AC2] Leerer Start zeigt die Startkarte; „Wettbewerb anlegen“ öffnet das Formular', () => {
    const d = device();
    expect([d.v().showStart, d.v().showSetupForm]).toEqual([true, false]);
    d.v().startOwn();
    expect([d.v().showStart, d.v().showSetupForm]).toEqual([false, true]);
  });

  it('[S2-AC2] „Setup vom Jurypräsidenten übernehmen“ wechselt zum Austausch', () => {
    const d = device();
    d.v().startJoin();
    expect(d.S.st().tab).toBe('austausch');
    expect(d.v().tabs.find(t => t.sel).label).toBe('Austausch');
  });

  it('[S2-AC4] Standard: Qualifikation, 4 Boulder, 5:00, 40 Griffe, 6:00', () => {
    const v = device().v();
    expect(v.roundSwitch.find(r => r.sel).label).toBe('Qualifikation');
    expect([v.nbShow, v.limBShow, v.R, v.limShow]).toEqual(['4', '5:00', 40, '6:00']);
  });

  it('[S2-AC4] Boulder-Anzahl bleibt zwischen 1 und 8', () => {
    const d = device();
    times(10, () => d.v().nbPlus()); expect(d.v().nbShow).toBe('8');
    times(10, () => d.v().nbMinus()); expect(d.v().nbShow).toBe('1');
  });

  it('[S2-AC4] Zeit je Boulder: Schritte von 30 s zwischen 1:00 und 15:00', () => {
    const d = device();
    d.v().limBPlus(); expect(d.v().limBShow).toBe('5:30');
    times(40, () => d.v().limBPlus()); expect(d.v().limBShow).toBe('15:00');
    times(40, () => d.v().limBMinus()); expect(d.v().limBShow).toBe('1:00');
  });

  it('[S2-AC4] Lead: Griffe 10 bis 99, Kletterzeit 1:00 bis 15:00 in Schritten von 30 s', () => {
    const d = device({ disc: 'lead' });
    times(70, () => d.v().rPlus()); expect(d.v().R).toBe(99);
    times(120, () => d.v().rMinus()); expect(d.v().R).toBe(10);
    d.v().limMinus(); expect(d.v().limShow).toBe('5:30');
    times(40, () => d.v().limPlus()); expect(d.v().limShow).toBe('15:00');
    times(40, () => d.v().limMinus()); expect(d.v().limShow).toBe('1:00');
  });

  it('[S2-AC5] Rundenwechsel setzt die Zeit je Boulder: Finale 4:00, sonst 5:00; die Kletterzeit bleibt', () => {
    const d = device();
    d.v().limPlus();
    d.v().limBPlus();
    d.v().roundSwitch[2].pick();
    expect([d.v().limBShow, d.S.st().final, d.v().limShow]).toEqual(['4:00', true, '6:30']);
    d.v().roundSwitch[1].pick();
    expect([d.v().limBShow, d.S.st().final, d.v().limShow]).toEqual(['5:00', false, '6:30']);
    expect(d.v().roundHint).toBe('Bei Gleichstand zählt zuerst der Platz aus der Vorrunde (Countback).');
  });

  it('[S2-AC5] Referenztest 03: Zeitlimits und Hinweise je Runde und Disziplin', () => {
    const d = device(scenario('setup'));
    expect([d.v().limBShow, d.v().compLabel]).toEqual(['5:00', 'Boulder · Halbfinale · 4 Boulder · 5:00 je Boulder · 3 am Start']);
    d.v().roundSwitch[2].pick();
    expect(d.v().limBShow).toBe('4:00');
    d.S.upd({ disc: 'lead' });
    expect([d.v().limShow, d.v().compLabel]).toEqual(['6:00', 'Lead · Finale · 40 Griffe · 6:00 · 3 am Start']);
    expect(d.v().roundHint).toBe('Bei Gleichstand zählt zuerst der Platz aus der Vorrunde (Countback). Im Finale entscheidet um Podiumsplätze danach die Kletterzeit.');
  });

  it('[S2-AC6] Titelvorschau folgt den Eingaben; erneutes Tippen hebt die Auswahl auf', () => {
    const d = device();
    d.v().onTitle({ target: { value: 'West Cup' } });
    d.v().ageChips.find(c => c.label === 'AK').pick();
    d.v().sexSwitch[0].pick();
    expect(d.v().fullTitle).toBe('West Cup Boulder • AK weiblich');
    d.v().ageChips.find(c => c.label === 'AK').pick();
    d.v().sexSwitch[0].pick();
    expect(d.v().fullTitle).toBe('West Cup Boulder');
    d.v().discSwitch[1].pick();
    expect(d.v().fullTitle).toBe('West Cup Lead');
    expect(d.v().ageChips.map(c => c.label)).toEqual(['U7', 'U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'U21', 'AK']);
  });

  it('[S2-AC7] Athleten-Zeile: Startnummer nur Ziffern und Buchstaben, höchstens 6 Zeichen; Name; Löschen', () => {
    const d = device();
    d.v().addAthlete(); d.v().addAthlete();
    d.v().setupRows[0].onBib({ target: { value: ' 12-a/b#345 ' } });
    d.v().setupRows[0].onName({ target: { value: 'Anna Moser' } });
    expect(d.S.st().athletes[0].bib).toBe('12ab34');
    expect(d.v().setupRows[0].removeLabel).toBe('MOSER Anna entfernen');
    expect(d.v().setupTitle).toBe('Athletinnen und Athleten (2)');
    d.v().setupRows[1].remove();
    expect(d.S.st().athletes.map(a => a.name)).toEqual(['Anna Moser']);
  });

  it('[S2-AC7] Vorrundenplatz nur, wenn die Runde nicht Qualifikation ist', () => {
    const d = device(scenario('setup'));
    expect([d.v().showPrevCol, d.v().setupRows[0].showPrev]).toEqual([true, true]);
    d.v().setupRows[0].onPrev({ target: { value: '3.' } });
    expect(d.S.st().athletes[0].prev).toBe(3);
    d.v().setupRows[0].onPrev({ target: { value: '' } });
    expect(d.S.st().athletes[0].prev).toBe(0);
    d.v().roundSwitch[0].pick();
    expect([d.v().showPrevCol, d.v().setupRows[0].showPrev]).toEqual([false, false]);
  });

  it('[S2-AC8] Doppelte Startnummern werden genannt', () => {
    const d = device(scenario('setup'));
    expect(d.v().hasBibWarn).toBe(false);
    d.v().setupRows[1].onBib({ target: { value: '12' } });
    expect([d.v().hasBibWarn, d.v().bibWarn]).toEqual([true, 'Startnummer 12 ist doppelt vergeben.']);
    expect(d.v().setupRows.map(r => r.bibDup)).toEqual([true, true, false, false]);
    d.v().setupRows[3].onBib({ target: { value: '23' } });
    expect(d.v().bibWarn).toBe('Startnummer 12, 23 sind doppelt vergeben.');
  });

  it('[S2-AC9] Jede Änderung steht unter walljudge-v1 – genau die Felder aus keep', () => {
    const d = device();
    d.v().onTitle({ target: { value: 'West Cup' } });
    expect(Object.keys(d.storage.data)).toEqual(['walljudge-v1']);
    d.S.upd({ imported: false, startOwn: true, signerOk: false, sel: { id: 1, k: 0 }, xMsg: 'x' });
    expect(Object.keys(d.saved()).sort()).toEqual(['v'].concat(KEEP).sort());
    expect(d.saved().title).toBe('West Cup');
    d.v().roundSwitch[2].pick();
    expect(d.saved().round).toBe('finale');
  });

  it('[S2-AC9] Referenztest 03: Der Stand wird beim Laden wiederhergestellt, flüchtige Felder nicht', () => {
    const d = device();
    d.v().onTitle({ target: { value: 'West Cup' } });
    d.v().roundSwitch[2].pick();
    d.S.upd({ athletes: scenario('setup').athletes, sel: { id: 1, k: 0 }, blocked: 'x', closing: true, resetAsk: true, xMsg: 'x', outMsg: 'x', pdfMsg: 'x' });
    const d2 = device(null, { storage: d.storage });
    expect(d2.v().compLabel).toBe('Finale · 4 Boulder · 4:00 je Boulder · 3 am Start');
    expect(d2.v().fullTitle).toBe('West Cup Boulder');
    const s = d2.S.st();
    expect([s.sel, s.blocked, s.closing, s.resetAsk, s.xMsg, s.outMsg, s.pdfMsg, s.inbox]).toEqual([null, null, false, false, '', '', '', null]);
  });

  it.each([['kein JSON', '{{{'], ['fremde Daten', '{"foo":1}'], ['andere Version', '{"v":2,"athletes":[]}'], ['Athleten keine Liste', '{"v":1,"athletes":"x"}'], ['null', 'null'], ['Zahl', '42']])('[S2-AC10] Speicherinhalt „%s“ führt zu einem leeren Start', (_, raw) => {
    const d = device(null, { storage: memoryStorage({ 'walljudge-v1': raw }) });
    expect(d.v().showStart).toBe(true);
    expect(d.S.st().athletes).toEqual([]);
  });

  it('[S2-AC10] Ein gesperrter Speicher führt nicht zu einem Fehler', () => {
    const broken = { getItem() { throw new Error('gesperrt'); }, setItem() { throw new Error('voll'); }, removeItem() { throw new Error('gesperrt'); } };
    const d = device(null, { storage: broken });
    expect(() => { d.v().startOwn(); d.v().addAthlete(); d.v().resetStart(); d.v().resetDo(); }).not.toThrow();
  });

  it('[S2-AC11] „Neuen Wettbewerb beginnen“ fragt nach; Abbrechen behält alles', () => {
    const d = device(scenario('setup'));
    expect([d.v().resetIdleShow, d.v().resetAsk]).toEqual([true, false]);
    d.v().resetStart();
    expect([d.v().resetIdleShow, d.v().resetAsk]).toEqual([false, true]);
    d.v().resetCancel();
    expect([d.v().resetAsk, d.S.st().athletes.length]).toEqual([false, 4]);
  });

  it('[S2-AC11] „Löschen und neu beginnen“ löscht alles und vergibt eine neue Kennung', () => {
    let n = 0;
    const d = device(null, { random: () => [0.111111, 0.777777][n++ % 2] });
    d.S.upd(Object.assign(scenario('abgeschlossen'), { comp: d.S.st().comp }));
    const before = d.S.st().comp;
    d.v().resetStart(); d.v().resetDo();
    const s = d.S.st();
    expect([s.athletes.length, s.title, s.signed, s.round, s.resetAsk]).toEqual([0, '', null, 'quali', false]);
    expect(s.comp).toMatch(/^[0-9a-z]{6}$/);
    expect(s.comp).not.toBe(before);
    expect(d.saved().athletes).toEqual([]);
    expect(d.v().showStart).toBe(true);
  });
});
