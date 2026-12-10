/* Story 9 (#10): Austausch zwischen Geräten per QR-Code oder Link – ohne Server. Referenztests 04 und 05. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import jsQR from 'jsqr';
import { pack, unpack, linkOf, pkSetup, pkRes, parseIn } from '../../src/walljudge/core/exchange.mjs';
import { qrMake, qrPath } from '../../src/walljudge/core/qr.mjs';
import { rank } from '../../src/walljudge/core/scoring.mjs';
import { mk } from '../../src/walljudge/core/model.mjs';
import { scanStart } from '../../src/walljudge/browser.mjs';
import { device } from '../helpers.mjs';
import { scenario, tieSet, golden } from '../fixtures.mjs';

const X = golden.exchange;
const linkFrom = (d) => decodeURIComponent(d.v().waHref.split('text=')[1]).split('\n').pop();
const lines = (d) => d.v().inLines.map(l => l.t);
const decodeQr = (q) => { const m = 4, sc = 4, n = (q.size + 2 * m) * sc; const px = new Uint8ClampedArray(n * n * 4).fill(255);
  q.mods.forEach((row, y) => row.forEach((dark, x) => { if (!dark) return; for (let dy = 0; dy < sc; dy++) for (let dx = 0; dx < sc; dx++) { const i = (((y + m) * sc + dy) * n + (x + m) * sc + dx) * 4; px[i] = px[i + 1] = px[i + 2] = 0; } }));
  const r = jsQR(px, n, n); return r && r.data; };

describe('Story 9: Austausch', () => {
  it('[S9-AC1] Setup-Kodierung zeichengenau wie im Prototyp; Link mit sh4rkfx.github.io/WallJudge/#w=', () => {
    const s = scenario('austausch-setup');
    expect(pkSetup(s)).toEqual(X.setup.payload);
    expect(pack(pkSetup(s))).toBe(X.setup.encoded);
    expect(linkOf(pkSetup(s))).toBe(X.setup.link);
    expect(X.setup.link.startsWith('https://sh4rkfx.github.io/WallJudge/#w=s1~demo01~b~quali~4~14~8c~West_Cup~AK~weiblich~')).toBe(true);
  });

  it('[S9-AC1] Boulder-Ergebnisse zeichengenau', () => {
    const s = scenario('austausch');
    expect(pkRes(s)).toEqual(X.boulderResults.payload);
    expect(pack(pkRes(s))).toBe(X.boulderResults.encoded);
  });

  it('[S9-AC1] Lead-Ergebnisse zeichengenau', () => {
    const s = scenario('lead-rangliste');
    expect(pkRes(s)).toEqual(X.leadResults.payload);
    expect(pack(pkRes(s))).toBe(X.leadResults.encoded);
  });

  it('[S9-AC1] DNS, „kein Versuch“, Startnummer und Sonderzeichen im Namen', () => {
    const s = scenario('austausch'); s.athletes[3].dns = true; s.athletes[3].b[0].na = true; s.athletes[0].name = "García López, María (U15)_x.y~z*";
    const res = pack(pkRes(s)), set = pack(pkSetup(s));
    expect(res).toContain('.4!:n,0,0');
    expect(set).toMatch(/[.~]4!,4\*Dora_Brandl$/);
    expect(set).toMatch(/^[0-9A-Za-z~!:,.*%_]+$/);
    expect(unpack(set).a[0][1]).toBe(s.athletes[0].name);
  });

  it.each([['Setup', 'setup'], ['Boulder-Ergebnisse', 'boulderResults'], ['Lead-Ergebnisse', 'leadResults']])('[S9-AC2] Roundtrip %s: Dekodieren ergibt die Nutzdaten', (_, key) => {
    expect(unpack(X[key].encoded)).toEqual(X[key].payload);
    expect(pack(unpack(X[key].encoded))).toBe(X[key].encoded);
    expect(X.roundTrip).toBe(true);
  });

  it.each(X.rejected)('[S9-AC3] „$input“ wird abgelehnt', (row) => {
    const r = parseIn(row.input, scenario('eingabe'));
    expect([r.inbox, r.xMsg, r.tab]).toEqual([null, row.message, 'austausch']);
  });

  it.each(['s2~x~b~quali~4~14~8c~~~~', 'r1~demo01~b~Kim~0~0~01~1zz', 's1~demo01~b~quali~4~14~8c~~~~1Anna', 'x1~a~b', '', '   '])('[S9-AC3] Unbekanntes oder beschädigtes Format „%s“ führt nie zu einer Vorschau', (raw) => {
    const r = parseIn(raw ? 'https://sh4rkfx.github.io/WallJudge/#w=' + raw : raw, scenario('eingabe'));
    expect(r.inbox).toBe(null);
    expect(r.xMsg).not.toBe('');
  });

  it('[S9-AC4] Referenztest 05: Alte /wertung-Links werden gelesen und ergeben dieselbe Vorschau', () => {
    const s = scenario('eingabe');
    const link = linkOf(pkSetup(s)), old = link.replace('/walljudge#', '/wertung#');
    expect(link.startsWith('https://sh4rkfx.github.io/WallJudge/#w=')).toBe(true);
    const a = parseIn(link, s), b = parseIn(old, s);
    expect(!!a.inbox && !!b.inbox).toBe(true);
    expect(JSON.stringify(a.inbox)).toBe(JSON.stringify(b.inbox));
    expect(!!parseIn(X.legacyLink.input, s).inbox).toBe(X.legacyLink.accepted);
    expect(parseIn('hallo', s).xMsg).toBe('Das ist kein Wertungs-Link. Er beginnt mit „https://sh4rkfx.github.io/WallJudge/#w=“.');
  });

  it('[S9-AC5] Ein Link beim Öffnen führt nur zur Vorschau – übernommen wird nichts', () => {
    const d = device();
    expect(d.S.openHash('')).toBe(false);
    expect(d.S.openHash('#abschnitt')).toBe(false);
    expect(d.S.openHash('#w=' + X.setup.encoded)).toBe(true);
    expect([d.S.st().tab, d.v().hasInbox, d.v().inTitle, d.S.st().athletes.length, d.S.st().title]).toEqual(['austausch', true, 'Setup übernehmen?', 0, '']);
    expect(d.saved().athletes).toEqual([]);
  });

  it('[S9-AC6] Setup-Vorschau nennt Titel, Runde, Umfang und Athleten; „Setup übernehmen“ ersetzt alles', () => {
    const d = device(); d.S.upd(parseIn(X.setup.link, d.S.st()));
    expect(lines(d)).toEqual(['West Cup Boulder • AK weiblich · Qualifikation · 4 Boulder', '4 Athleten: MOSER Anna, LEITNER Ben, WIMMER Clara, BRANDL Dora']);
    expect([d.v().inOk, d.v().inApply]).toEqual([true, 'Setup übernehmen']);
    d.v().inDo();
    const s = d.S.st();
    expect([s.comp, s.title, s.age, s.sex, s.round, s.nB, s.limitB, s.imported, s.startOwn, s.tab, s.mineOpen, s.mineSet, s.nextId]).toEqual(['demo01', 'West Cup', 'AK', 'weiblich', 'quali', 4, 300, true, true, 'eingabe', true, false, 5]);
    expect(s.athletes.map(a => [a.id, a.name, a.bib, a.dns])).toEqual([[1, 'Anna Moser', '', false], [2, 'Ben Leitner', '', false], [3, 'Clara Wimmer', '', false], [4, 'Dora Brandl', '', false]]);
    expect(s.mine).toEqual([false, false, false, false, false, false, false, false]);
    expect([d.v().hasInbox, d.v().showMinePick, d.v().mineDoneOff]).toEqual([false, true, true]);
  });

  it('[S9-AC6] Mehr als sechs Athleten kürzt die Vorschau; Lead-Setup nennt die Griffe', () => {
    const s = scenario('setup-lead'); s.athletes = Array.from({ length: 8 }, (_, i) => mk(i + 1, i === 7 ? '' : 'A' + i + ' B' + i));
    const r = parseIn(linkOf(pkSetup(s)), device().S.st());
    expect(r.inbox.lines.map(l => l.t)).toEqual(['Lead · Halbfinale · 40 Griffe', '8 Athleten: B0 A0, B1 A1, B2 A2, B3 A3, B4 A4, B5 A5 …']);
    expect(parseIn(linkOf(pkSetup(Object.assign(s, { athletes: [mk(1, '')] }))), device().S.st()).inbox.lines[1].t).toBe('1 Athleten: ohne Namen');
  });

  it('[S9-AC6] Hat das Gerät schon Ergebnisse, warnt die Vorschau; „Verwerfen“ ändert nichts', () => {
    const d = device(scenario('eingabe')); d.S.upd(parseIn(X.setup.link, d.S.st()));
    expect(d.v().inLines[2]).toEqual({ t: 'Achtung: Dieses Gerät hat schon Ergebnisse. Mit dem neuen Setup werden sie gelöscht.', warn: true, style: expect.stringContaining('#8A4B24') });
    d.v().inDrop();
    expect([d.v().hasInbox, d.v().xMsg, d.S.st().athletes[0].b[0].t, d.S.st().round]).toEqual([false, 'Verworfen.', 1, 'halb']);
  });

  it('[S9-AC7] Ergebnis-Vorschau: Absender, Zwischenstand, Boulder, eigene Boulder', () => {
    const d = device(Object.assign(scenario('austausch'), { signer: 'Auswerter' }));
    d.S.upd(parseIn('w=' + X.boulderResults.encoded, d.S.st()));
    expect([d.v().inTitle, lines(d)]).toEqual(['Ergebnisse übernehmen?', ['Von Kim Berger · noch nicht unterschrieben (Zwischenstand)', 'Boulder B1, B2 für 4 Athleten', 'B1, B2 wertest du auch auf diesem Gerät. Beim Übernehmen werden deine Werte ersetzt.']]);
  });

  it('[S9-AC7] Unterschriebene Ergebnisse nennen Datum und Uhrzeit; fehlende Athleten werden gezählt', () => {
    const src = Object.assign(scenario('austausch'), { signed: { name: 'Lena Hofer', sig: [], at: new Date(2026, 11, 7, 22, 10).getTime() }, mine: [false, false, true, true, true, true, true, true] });
    const st = Object.assign(scenario('austausch'), { sel: null }); st.athletes = st.athletes.slice(0, 2);
    const r = parseIn(linkOf(pkRes(src)), st);
    expect(r.inbox.lines.map(l => l.t)).toEqual(['Von Lena Hofer · unterschrieben am 07.12.2026, 22:10 Uhr', 'Boulder B3, B4 für 4 Athleten', '2 Athleten fehlen auf diesem Gerät – sie werden übersprungen.']);
    expect(parseIn(linkOf(pkRes(Object.assign(src, { signed: null, signer: '' }))), st).inbox.lines[0].t).toBe('Von Gerät ohne Namen · noch nicht unterschrieben (Zwischenstand)');
  });

  it('[S9-AC7] Abweichungen im Wortlaut „… B2: hier 24,8 (T3 z2), neu 24,6 (T5 z2)“ – höchstens fünf', () => {
    const src = scenario('austausch'); src.mine = [true, true, true, true, true, true, true, true];
    src.athletes[0].b[1] = { z: 2, t: 5, a: 5, na: false };
    const one = parseIn(linkOf(pkRes(src)), scenario('austausch')).inbox.lines.map(l => l.t).filter(t => t.startsWith('Abweichung'));
    expect(one).toEqual(['Abweichung: #12 MOSER Anna B2: hier 24,8 (T3 z2), neu 24,6 (T5 z2)']);
    src.athletes.slice(0, 3).forEach(a => a.b.slice(0, 4).forEach((c, k) => { a.b[k] = k === 3 ? { z: 0, t: 0, a: 0, na: true } : { z: 0, t: 9, a: 9, na: false }; }));
    const many = parseIn(linkOf(pkRes(src)), scenario('austausch')).inbox.lines.map(l => l.t);
    expect(many.filter(t => t.startsWith('Abweichung'))).toHaveLength(5);
    expect(many[many.length - 1]).toBe('… und 7 weitere Abweichungen.');
    expect(many).toContain('Abweichung: #12 MOSER Anna B4: hier 9,8 (z3), neu k. V.');
  });

  it('[S9-AC7] Lead: Abweichungen nennen den Athleten', () => {
    const src = scenario('lead-rangliste'); src.athletes[1].hold = 33;
    expect(parseIn(linkOf(pkRes(src)), scenario('lead-rangliste')).inbox.lines.map(l => l.t)).toEqual(['Von Gerät ohne Namen · noch nicht unterschrieben (Zwischenstand)', 'Lead-Route, 3 Athleten', 'Abweichung: #7 LEITNER Ben']);
  });

  it('[S9-AC8] Referenztest 04: Ergebnisse eines anderen Wettbewerbs lassen sich nicht übernehmen', () => {
    const d = device(Object.assign(scenario('eingabe'), { comp: 'zzz' }));
    d.S.upd(parseIn('https://sh4rkfx.github.io/WallJudge/#w=' + X.boulderResults.encoded, d.S.st()));
    expect([d.v().inTitle, d.v().inOk, lines(d)[1]]).toEqual(['Lässt sich nicht übernehmen', false, 'Gehört zu einem anderen Wettbewerb oder Setup. Beide Geräte brauchen dasselbe Setup – verteile es zuerst von hier aus.']);
    const before = JSON.stringify(d.S.st().athletes);
    d.v().inDo();
    expect(JSON.stringify(d.S.st().athletes)).toBe(before);
  });

  it('[S9-AC8] Andere Disziplin bei gleicher Kennung: ebenfalls abgelehnt', () => {
    const r = parseIn('w=' + X.leadResults.encoded, scenario('eingabe'));
    expect([r.inbox.title, r.inbox.ok]).toEqual(['Lässt sich nicht übernehmen', false]);
  });

  it('[S9-AC9] Referenztest 04: Drei Geräte kommen über Links zur selben Rangliste wie ein einzelnes', () => {
    const src = tieSet(); src[3].dns = false;
    /* 1) Auswerter legt das Setup an und verteilt es */
    const chief = device(null, { layout: 'tablet-quer', random: () => 0.424242 });
    chief.S.upd({ athletes: src.map(a => Object.assign(mk(a.id, a.name, null, 0, false, a.prev), { bib: a.bib })), nextId: 5, title: 'West Cup', age: 'U15', sex: 'weiblich', mine: [true, false, false, false, true, true, true, true], tab: 'austausch' });
    expect([chief.v().outTitle, chief.v().hasQr, chief.v().hasQrWarn]).toEqual(['Setup an die Schiedsrichter verteilen', true, false]);
    const setupLink = linkFrom(chief);
    /* 2) Zwei Schiedsrichter übernehmen das Setup und werten ihre Boulder */
    const judge = (name, ks, at) => {
      const j = device(Object.assign(scenario('eingabe'), { athletes: [], comp: 'xxx' }));
      j.S.upd(parseIn(setupLink, j.S.st()));
      expect(j.v().inTitle).toBe('Setup übernehmen?');
      j.v().inDo();
      expect([j.S.st().comp, j.S.st().athletes.length, j.S.st().tab]).toEqual([chief.S.st().comp, 4, 'eingabe']);
      ks.forEach(k => j.v().mineChips[k].pick());
      j.v().onSigner({ target: { value: name } }); j.v().mineDone();
      ks.forEach(k => src.forEach(a => j.S.setCell(a.id, k, () => ({ z: a.b[k].z, t: a.b[k].t }))));
      j.S.upd({ signed: { name: name, sig: [], at: at }, tab: 'austausch', xOut: 'res' });
      return j;
    };
    const j1 = judge('Kim Berger', [1, 2], new Date(2026, 11, 7, 18, 30).getTime()), j2 = judge('Lena Hofer', [3], new Date(2026, 11, 7, 18, 45).getTime());
    expect([j1.v().outTitle, j2.v().outTitle]).toEqual(['Meine Ergebnisse übergeben: B2, B3', 'Meine Ergebnisse übergeben: B4']);
    /* Auswerter wertet B1 selbst */
    src.forEach(a => chief.S.setCell(a.id, 0, () => ({ z: a.b[0].z, t: a.b[0].t })));
    expect(chief.v().partial).toBe(true);
    /* 3) Auswerter liest beide ein */
    chief.S.upd(parseIn(linkFrom(j1), chief.S.st()));
    expect(lines(chief)).toEqual(['Von Kim Berger · unterschrieben am 07.12.2026, 18:30 Uhr', 'Boulder B2, B3 für 4 Athleten']);
    chief.v().inDo();
    expect([chief.v().xMsg, chief.v().coverText]).toEqual(['Übernommen: B2, B3 von Kim Berger.', 'B1: dieses Gerät · B2: Kim Berger · B3: Kim Berger · B4: offen']);
    chief.clock.t += 60000;
    chief.S.upd(parseIn(linkFrom(j2), chief.S.st())); chief.v().inDo();
    expect([chief.v().xMsg, chief.v().coverText, chief.v().partial]).toEqual(['Übernommen: B4 von Lena Hofer.', 'B1: dieses Gerät · B2: Kim Berger · B3: Kim Berger · B4: Lena Hofer', false]);
    /* dieselbe Rangliste wie auf einem einzelnen Gerät */
    const solo = Object.assign(scenario('eingabe'), { athletes: src, round: 'quali' });
    expect(rank(chief.S.st()).map(e => e.place + ' ' + e.nm + ' ' + e.lab)).toEqual(rank(solo).map(e => e.place + ' ' + e.nm + ' ' + e.lab));
    expect(chief.v().recvList.map(r => r.t)).toEqual(['B2, B3 · Kim Berger · unterschrieben 18:30 Uhr · eingelesen 10:00 Uhr', 'B4 · Lena Hofer · unterschrieben 18:45 Uhr · eingelesen 10:01 Uhr']);
    expect(chief.v().hasRecv).toBe(true);
    /* übernommene Zellen sind gesperrt */
    chief.S.upd({ tab: 'eingabe' });
    const cells = chief.v().rows[0].cells;
    expect(cells.map(c => c.head + '=' + c.code + '/' + c.pts)).toEqual(['B1=T1/25,0', 'B2=T3/24,8', 'B3=Z1/10,0', 'B4=Z3/9,8']);
    cells[1].pick();
    expect(chief.S.st().sel).toBe(null);
    /* erneut einlesen mit geänderter Zahl: Abweichung in der Vorschau, die Liste führt den Absender nur einmal */
    j1.S.setCell(1, 1, () => ({ z: 2, t: 5 }));
    chief.S.upd(parseIn(linkFrom(j1), chief.S.st()));
    expect(lines(chief)).toContain('Abweichung: #12 MOSER Anna B2: hier 24,8 (T3 z2), neu 24,6 (T5 z2)');
    chief.v().inDo();
    expect([chief.S.st().recv.length, chief.S.st().athletes[0].b[1].t]).toEqual([2, 5]);
  });

  it('[S9-AC9] Lead-Ergebnisse übernehmen: Höhe, Plus, Top und Zeit; DNS bleibt DNS', () => {
    const src = Object.assign(scenario('tablet-lead'), { signer: 'Kim Berger' }); src.athletes[1].top = true; src.athletes[2].dns = true;
    const st = scenario('tablet-lead'); st.athletes.forEach(a => Object.assign(a, { hold: 0, plus: false, time: 0 }));
    const d = device(st); d.S.upd(parseIn(linkOf(pkRes(src)), d.S.st())); d.v().inDo();
    expect(d.S.st().athletes.map(a => [a.hold, a.plus, a.top, a.time, a.dns, a.lst])).toEqual([[31, true, false, 214, false, 'fertig'], [29, false, true, 0, false, 'fertig'], [31, true, false, 198, true, 'fertig']]);
    expect([d.v().xMsg, d.v().recvList[0].t.startsWith('Lead-Route · Kim Berger · Zwischenstand')]).toEqual(['Übernommen: Lead-Route von Kim Berger.', true]);
  });

  it('[S9-AC10] Der QR-Code ist dekodierbar und enthält den Link', () => {
    for (const link of [X.setup.link, 'https://sh4rkfx.github.io/WallJudge/#w=' + X.boulderResults.encoded, 'https://sh4rkfx.github.io/WallJudge/#w=' + X.leadResults.encoded, 'Größe: ä€']) {
      const q = qrMake(link);
      expect(q.size).toBe(q.ver * 4 + 17);
      expect(decodeQr(q)).toBe(link);
    }
  });

  it('[S9-AC10] Als SVG-Pfad: ein Rechteck je dunklem Lauf, 4 Module Rand', () => {
    const q = qrMake('WallJudge');
    expect([q.ver, q.ecl, q.size]).toEqual([1, 'M', 21]);
    const d = qrPath(q);
    expect(d.startsWith('M4 4h7v1h-7z')).toBe(true);
    const dark = q.mods.flat().filter(Boolean).length;
    expect(d.match(/h(\d+)v1/g).reduce((n, x) => n + Number(x.slice(1, -2)), 0)).toBe(dark);
    const v = device(scenario('austausch-setup')).v();
    const q2 = qrMake(X.setup.link);
    expect([v.hasQr, v.noQr, v.qrBox, v.qrAria, v.qrPath]).toEqual([true, false, '0 0 ' + (q2.size + 8) + ' ' + (q2.size + 8), 'QR-Code: Setup', qrPath(q2)]);
    expect(qrPath(null)).toBe('');
  });

  it('[S9-AC10] Fehlerkorrektur M bis Version 15, darüber L; größte Version 40; darüber kein Code', () => {
    const of = (n) => qrMake('x'.repeat(n));
    expect([of(412).ver, of(412).ecl]).toEqual([15, 'M']); // 412 Bytes: Kapazität von 15-M
    expect([of(413).ecl, of(413).ver]).toEqual(['L', 13]);
    expect(of(413).ver).toBeLessThanOrEqual(15);
    expect([of(2953).ver, of(2953).ecl]).toEqual([40, 'L']);
    expect(of(2954)).toBe(null);
    expect(decodeQr(of(600))).toBe('x'.repeat(600));
  });

  it('[S9-AC10] Referenztest 04: Ab Version 21 erscheint der Hinweis auf WhatsApp; passt es in keinen Code, bleibt nur WhatsApp', () => {
    const big = (n) => { const d = device({ tab: 'austausch', xOut: 'setup', athletes: Array.from({ length: n }, (_, i) => mk(i + 1, 'Teilnehmerin Nummer ' + (i + 1))) }); return d.v(); };
    const v40 = big(40), q40 = qrMake(decodeURIComponent(v40.waHref.split('text=')[1]).split('\n').pop());
    expect(q40.ver).toBeGreaterThan(20);
    expect([v40.hasQr, v40.hasQrWarn, v40.qrInfo]).toEqual([true, true, 'Dieser Code ist sehr dicht und lässt sich schwer scannen – per WhatsApp geht es leichter.']);
    const v200 = big(200);
    expect([v200.hasQr, v200.noQr, v200.hasQrWarn, v200.qrInfo]).toEqual([false, true, true, 'Zu viele Daten für einen QR-Code – bitte per WhatsApp senden.']);
    expect(v200.waHref.startsWith('https://wa.me/?text=')).toBe(true);
    expect(big(4).hasQrWarn).toBe(false);
  });

  it('[S9-AC11] „Per WhatsApp senden“: wa.me mit Begleittext und Link', () => {
    const setup = device(scenario('austausch-setup')).v();
    expect(decodeURIComponent(setup.waHref.slice('https://wa.me/?text='.length))).toBe('Setup West Cup Boulder • AK weiblich (Qualifikation). Antippen zum Übernehmen:\n' + X.setup.link);
    const res = device(scenario('austausch')).v();
    expect(decodeURIComponent(res.waHref.slice('https://wa.me/?text='.length))).toBe('Wertung West Cup Boulder • AK weiblich – B1, B2 von Kim Berger (Zwischenstand). Antippen zum Einlesen:\nhttps://sh4rkfx.github.io/WallJudge/#w=' + X.boulderResults.encoded);
    expect([res.outTitle, res.outText, res.outNeedName]).toEqual(['Meine Ergebnisse übergeben: B1, B2', 'Der Auswerter scannt den Code oder bekommt den Link per WhatsApp. Noch nicht unterschrieben: Er sieht die Werte als Zwischenstand.', true]);
    expect([setup.outTitle, setup.outText]).toEqual(['Setup an die Schiedsrichter verteilen', 'Athleten, Runde und Boulder für alle Geräte. Erst danach passen die Ergebnisse zusammen.']);
  });

  it('[S9-AC11] Auswahl „Meine Ergebnisse“ oder „Setup“; ohne eigene Boulder nur Setup', () => {
    const d = device(scenario('austausch'));
    expect(d.v().xOutSwitch.map(o => o.label + (o.sel ? '*' : ''))).toEqual(['Meine Ergebnisse*', 'Setup']);
    d.v().xOutSwitch[1].pick();
    expect(d.v().outTitle).toBe('Setup an die Schiedsrichter verteilen');
    d.S.upd({ xOut: null }); expect(d.v().xOutSwitch[0].sel).toBe(true); // hat Ergebnisse: Ergebnisse zuerst
    d.S.upd({ mine: [false, false, false, false, false, false, false, false], xOut: 'res' });
    expect([d.v().xOutSwitch.map(o => o.label), d.v().outTitle]).toEqual([['Setup'], 'Setup an die Schiedsrichter verteilen']);
    expect(device({ tab: 'austausch' }).v().showTeilen).toBe(false);
  });

  it('[S9-AC11] „Link kopieren“ meldet Erfolg oder Fehlschlag', async () => {
    const d = device(scenario('austausch-setup'));
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    d.v().copyLink(); await Promise.resolve(); await Promise.resolve();
    expect([writeText.mock.calls[0][0], d.v().hasOutMsg, d.v().outMsg]).toEqual([X.setup.link, true, 'Link kopiert.']);
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => { throw new Error('nein'); } } });
    d.v().copyLink(); await Promise.resolve(); await Promise.resolve();
    expect(d.v().outMsg).toBe('Kopieren hat nicht geklappt. Nutze „Per WhatsApp senden“.');
    vi.stubGlobal('navigator', {});
    d.S.upd({ outMsg: '' }); d.v().copyLink();
    expect(d.v().outMsg).toBe('Kopieren hat nicht geklappt. Nutze „Per WhatsApp senden“.');
    vi.unstubAllGlobals();
  });

  it.each([['ohne BarcodeDetector', { navigator: { mediaDevices: { getUserMedia: async () => ({}) } } }], ['ohne getUserMedia', { BarcodeDetector: class {}, navigator: {} }]])('[S9-AC12] Kamera-Scan %s: Ein Text erklärt den anderen Weg', async (_, env) => {
    const d = device(scenario('austausch-setup'));
    await scanStart(d.S, env);
    expect([d.v().scan, d.v().xMsg]).toEqual([null, 'Dieser Browser kann QR-Codes nicht selbst lesen. Scanne den Code mit der Kamera-App – er enthält einen Link, der die Wertung öffnet und die Daten einliest. Oder füge den Link unten ein.']);
  });

  it('[S9-AC12] Kamera-Scan mit verweigertem Zugriff: Text statt Dialog', async () => {
    const d = device(scenario('austausch-setup'));
    await scanStart(d.S, { BarcodeDetector: class {}, navigator: { mediaDevices: { getUserMedia: async () => { throw new Error('NotAllowedError'); } } } });
    expect([d.v().scan, d.v().xMsg]).toEqual([null, 'Kein Zugriff auf die Kamera. Erlaube den Zugriff oder füge den Link unten ein.']);
  });

  it('[S9-AC12] Kamera-Scan mit Unterstützung: Rückkamera, nur QR-Codes; der Stand der Kamera wird nicht gespeichert', async () => {
    const d = device(scenario('austausch-setup'));
    const stream = { getTracks: () => [] }; const asked = []; const made = [];
    await scanStart(d.S, { BarcodeDetector: class { constructor(o) { made.push(o); } }, navigator: { mediaDevices: { getUserMedia: async (c) => { asked.push(c); return stream; } } } });
    expect([asked, made, d.v().scan.stream]).toEqual([[{ video: { facingMode: 'environment' } }], [{ formats: ['qr_code'] }], stream]);
    d.S.upd({});
    expect(d.saved()).not.toHaveProperty('scan');
  });

  it('[S9-AC13] „Link einfügen“ nimmt den ganzen Link, w=… oder die rohe Kodierung', () => {
    for (const text of [X.setup.link, '  ' + X.setup.link + '  ', 'w=' + X.setup.encoded, X.setup.encoded, 'Setup West Cup. Antippen zum Übernehmen:\n' + X.setup.link]) {
      const d = device({ tab: 'austausch' });
      d.v().onPaste({ target: { value: text } });
      expect([d.v().hasInbox, d.v().inTitle]).toEqual([true, 'Setup übernehmen?']);
    }
  });

  it('[S9-AC13] Kurze Eingaben lösen nichts aus; ein langer falscher Text wird gemeldet', () => {
    const d = device({ tab: 'austausch', xMsg: 'alt' });
    d.v().onPaste({ target: { value: 'http' } });
    expect([d.v().hasInbox, d.v().xMsg]).toEqual([false, 'alt']);
    d.v().onPaste({ target: { value: '' } });
    expect(d.v().xMsg).toBe('');
    d.v().onPaste({ target: { value: 'https://example.org/irgendein/langer/link/ohne/daten' } });
    expect(d.v().xMsg).toBe('Das ist kein Wertungs-Link. Er beginnt mit „https://sh4rkfx.github.io/WallJudge/#w=“.');
  });

  it('[S9-AC14] Der Quelltext sendet nichts: kein fetch, kein XMLHttpRequest, kein sendBeacon, kein WebSocket, keine API-Route', () => {
    const root = path.join(process.cwd(), 'src');
    const files = fs.readdirSync(root, { recursive: true }).filter(f => /\.(mjs|jsx|js|ts|tsx)$/.test(f));
    files.forEach(f => expect([f, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|'use server'/.test(fs.readFileSync(path.join(root, f), 'utf8'))]).toEqual([f, false]));
    expect(files.filter(f => /(^|[\\/])api[\\/]|route\.(js|mjs|ts)$/.test(f))).toEqual([]);
    expect(fs.readFileSync(path.join(root, 'walljudge/core/exchange.mjs'), 'utf8')).toContain("'https://sh4rkfx.github.io/WallJudge/#w='");
  });
});
