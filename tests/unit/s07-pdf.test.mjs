/* Story 7 (#8): Jury-Protokoll als PDF. Soll-Vorgabe sind die sechs Beispiel-PDFs aus dem Prototyp (Referenztests 03, 06, 07). */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { pdfBytes, pdfName, pdfEnc, pdfW } from '../../src/walljudge/core/pdf.mjs';
import { pdfLogo } from '../../src/walljudge/core/pdf-logo.mjs';
import { pdfSend } from '../../src/walljudge/browser.mjs';
import { mk } from '../../src/walljudge/core/model.mjs';
import { device } from '../helpers.mjs';
import { scenario, sampleSig, golden, SIGNED_AT, AMEND_AT, HANDOFF } from '../fixtures.mjs';

const ref = (n) => fs.readFileSync(path.join(HANDOFF, 'pdf-beispiele', n));
const text = (bytes) => Buffer.from(bytes).toString('latin1');
/* Zeitpunkt der Unterschrift aus der Vorlage (dort stand die Uhr des Erzeugers) */
const created = (buf) => { const m = text(buf).match(/CreationDate \(D:(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)\)/); return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime(); };
const signedAt = (n) => ({ name: 'Kim Berger', sig: sampleSig(), at: created(ref(n)) });

const examples = {
  'b4.pdf': () => scenario('abgeschlossen'),
  'b8.pdf': () => { const s = scenario('abgeschlossen'); s.nB = 8; s.athletes[0].b[7] = { z: 10, t: 10, a: 0, na: false }; s.athletes[1].b[5] = { z: 3, t: 0, a: 0, na: true }; return s; },
  'l.pdf': () => Object.assign(scenario('lead-rangliste'), { signed: scenario('abgeschlossen').signed }),
  'teil.pdf': () => { const s = scenario('tablet-teil'); s.athletes[3].dns = true; return Object.assign(s, { signed: signedAt('teil.pdf') }); },
  'fassung2.pdf': () => Object.assign(scenario('abgeschlossen'), { amend: [{ name: 'Kim Berger', at: SIGNED_AT }], round: 'finale', signed: signedAt('fassung2.pdf') }),
  'lead.pdf': () => Object.assign(scenario('tablet-lead'), { signed: signedAt('lead.pdf') }),
};
const many = (n) => { const s = scenario('abgeschlossen'); s.athletes = Array.from({ length: n }, (_, i) => mk(i + 1, 'Teilnehmerin Nummer' + (i + 1), [[1, i % 5 + 1]])); return s; };
const pagesOf = (t) => t.split('/Type /Page /Parent').length - 1;

describe('Story 7: Jury-Protokoll (PDF)', () => {
  it.each(Object.keys(examples))('[S7-AC1] %s entsteht Byte für Byte wie die Vorlage', (name) => {
    expect(Buffer.from(pdfBytes(examples[name](), 0)).equals(ref(name))).toBe(true);
  });

  it('[S7-AC1] Ohne Unterschrift gilt der übergebene Zeitpunkt – kein Griff zur Uhr', () => {
    const s = Object.assign(scenario('eingabe'), { sel: null });
    const at = new Date(2026, 5, 1, 9, 30).getTime();
    expect(text(pdfBytes(s, at))).toContain('Erstellt mit WallJudge \xb7 johannesvollmer.de/walljudge \xb7 01.06.2026, 09:30 Uhr');
    expect(Buffer.from(pdfBytes(s, at)).equals(Buffer.from(pdfBytes(s, at)))).toBe(true);
    expect(fs.readFileSync(path.join(process.cwd(), 'src/walljudge/core/pdf.mjs'), 'utf8')).not.toMatch(/Date\.now|window|document/);
  });

  it('[S7-AC2] Boulder im A4-Querformat, Lead im A4-Hochformat', () => {
    expect(text(pdfBytes(examples['b4.pdf'](), 0))).toContain('/MediaBox [0 0 841.89 595.28]');
    expect(text(pdfBytes(examples['l.pdf'](), 0))).toContain('/MediaBox [0 0 595.28 841.89]');
  });

  it('[S7-AC2] Nur Helvetica und Helvetica-Bold (WinAnsi), keine eingebettete Schrift', () => {
    const t = text(pdfBytes(examples['b8.pdf'](), 0));
    expect(t.match(/\/BaseFont \/[A-Za-z-]+/g)).toEqual(['/BaseFont /Helvetica', '/BaseFont /Helvetica-Bold']);
    expect(t.match(/\/Encoding \/WinAnsiEncoding/g)).toHaveLength(2);
    expect(t).not.toMatch(/FontFile|FontDescriptor/);
    expect(t.startsWith('%PDF-1.4\n')).toBe(true);
    expect(t.endsWith('%%EOF\n')).toBe(true);
  });

  it('[S7-AC2] Umlaute und Sonderzeichen landen in WinAnsi; Textbreiten für den Umbruch', () => {
    expect(pdfEnc('Jörg „Zone“ – 5 € •')).toBe('J\xf6rg \x84Zone\x93 \x96 5 \x80 \x95');
    expect(pdfEnc('Łukasz 🧗')).toBe('?ukasz ?');
    expect(pdfW('Platz', true, 8)).toBeCloseTo(18.672, 3);
    expect(pdfW('Größe', false, 10)).toBeGreaterThan(pdfW('Gre', false, 10));
  });

  it('[S7-AC3] Mehrseitigkeit: Folgeseiten mit Kopf „(Fortsetzung)“ und wiederholtem Tabellenkopf', () => {
    const t = text(pdfBytes(many(60), 0));
    expect(pagesOf(t)).toBe(4);
    expect(t.split('Jury-Protokoll \\(Fortsetzung\\)').length - 1).toBe(3);
    expect(t.split('(Platz) Tj').length - 1).toBe(3); // die letzte Seite trägt nur Fußnoten und Unterschrift
    expect(t).toContain('/Count 4');
    expect(t.split('(JURY-PROTOKOLL) Tj').length - 1).toBe(1);
  });

  it('[S7-AC3] Jede Seite trägt die Fußzeile mit „Seite x von y“', () => {
    const t = text(pdfBytes(many(60), 0));
    [1, 2, 3, 4].forEach(i => expect(t).toContain('(Seite ' + i + ' von 4) Tj'));
    expect(t.split('Erstellt mit WallJudge \xb7 johannesvollmer.de/walljudge \xb7 07.12.2026, 19:05 Uhr').length - 1).toBe(4);
    expect(text(pdfBytes(examples['b4.pdf'](), 0))).toContain('(Seite 1 von 1) Tj');
  });

  it('[S7-AC4] Fußnoten je nach Inhalt', () => {
    const b8 = text(pdfBytes(examples['b8.pdf'](), 0));
    expect(b8).toContain('\\(T4 z3\\) = Top im 4. Versuch, Zone im 3. Versuch.');
    expect(b8).toContain('k. V. = kein Versuch an diesem Boulder.');
    expect(b8).toContain('DNS = nicht angetreten.');
    expect(b8).toContain('Gleichstand: Countback auf die Vorrunde, dann');
    expect(b8).not.toContain('= geteilter Platz');
    const b4 = text(pdfBytes(examples['b4.pdf'](), 0));
    expect(b4).not.toContain('k. V. =');
    const tie = scenario('abgeschlossen'); tie.athletes[2].b = tie.athletes[1].b.map(c => Object.assign({}, c));
    expect(text(pdfBytes(tie, 0))).toContain('= geteilter Platz: Gleichstand lie\xdf sich nach den Tie-Break-Regeln nicht aufl\xf6sen.');
    const lead = text(pdfBytes(examples['lead.pdf'](), 0));
    expect(lead).toContain('im Finale um Podiumspl\xe4tze danach die Kletterzeit.');
    expect(lead).not.toContain('\\(T4 z3\\)');
  });

  it('[S7-AC4] Notizen für die Jury stehen in einem eigenen Abschnitt', () => {
    const t = text(pdfBytes(examples['b4.pdf'](), 0));
    expect(t).toContain('(Notizen f\xfcr die Jury) Tj');
    expect(t).toContain('(#7 LEITNER Ben) Tj');
    expect(t).toContain('(1. Platz \xb7 69,7) Tj');
    expect(t).toContain('(B2: Start fraglich \x96 Fu\xdf auf dem Volumen? Video pr\xfcfen) Tj');
    const none = scenario('abgeschlossen'); none.athletes[1].note = '';
    expect(text(pdfBytes(none, 0))).not.toContain('Notizen f\xfcr die Jury');
  });

  it('[S7-AC4] Tabelle: Start-Nr. nur wenn vergeben, Vorrunde nur ab Halbfinale, Zeit nur im Lead-Finale', () => {
    const b4 = text(pdfBytes(examples['b4.pdf'](), 0));
    expect(b4).toContain('(Start-Nr.) Tj'); expect(b4).toContain('(Vorrunde) Tj'); expect(b4).toContain('(Gesamt) Tj'); expect(b4).toContain('(24,8) Tj'); expect(b4).toContain('(\\(T3 z2\\)) Tj');
    const plain = scenario('abgeschlossen'); plain.round = 'quali'; plain.athletes.forEach(a => { a.bib = ''; });
    const p = text(pdfBytes(plain, 0));
    expect(p).not.toContain('(Start-Nr.) Tj'); expect(p).not.toContain('(Vorrunde) Tj');
    expect(text(pdfBytes(examples['lead.pdf'](), 0))).toContain('(Zeit) Tj');
    expect(text(pdfBytes(examples['l.pdf'](), 0))).not.toContain('(Zeit) Tj');
  });

  it('[S7-AC5] Referenztest 06: Das Logo steht genau einmal im PDF, auch bei mehreren Seiten', () => {
    expect(text(pdfBytes(examples['b4.pdf'](), 0)).split(pdfLogo()).length - 1).toBe(1);
    expect(text(pdfBytes(many(60), 0)).split(pdfLogo()).length - 1).toBe(1);
  });

  it('[S7-AC5] Unterschriftsblock „Schiedsrichter“ mit Unterschrift als Vektor, Name und Zeitpunkt', () => {
    const t = text(pdfBytes(examples['b4.pdf'](), 0));
    expect(t).toContain('(Schiedsrichter) Tj');
    expect(t).toContain('q 1 J 1 j 1.3 w 0.102 0.102 0.102 RG');
    expect(t).toContain('(Kim Berger) Tj');
    expect(t).toContain('(Eingabe abgeschlossen am 07.12.2026 um 19:05 Uhr) Tj');
    expect(t).toContain('/Author (Kim Berger)');
    expect(t).not.toMatch(/\/Subtype \/Image/);
  });

  it('[S7-AC5] Bei neuer Fassung steht der Änderungsvermerk auf Seite 1', () => {
    expect(text(pdfBytes(examples['fassung2.pdf'](), 0))).toContain('(\xc4nderungsvermerk: Fassung 2 \x96 ersetzt die Fassung vom 07.12.2026, 19:05 Uhr.) Tj');
  });

  it('[S7-AC6] Dateiname mit Titel, Runde und Datum in Ortszeit (golden.json)', () => {
    expect(pdfName(scenario('abgeschlossen'), 0)).toBe(golden.pdf.fileName);
    expect(golden.pdf.fileName).toBe('Jury-Protokoll West Cup Boulder AK weiblich Halbfinale 2026-12-07.pdf');
  });

  it('[S7-AC6] Dateiname der neuen Fassung trägt „Fassung n“', () => {
    expect(pdfName(scenario('tablet-abgeschlossen'), 0)).toBe(golden.pdf.amendedFileName);
    expect(pdfName(Object.assign(scenario('abgeschlossen'), { amend: [{ at: AMEND_AT }, { at: AMEND_AT }] }), 0)).toContain(' Fassung 3 ');
  });

  it('[S7-AC6] Ohne Unterschrift zählt der übergebene Zeitpunkt; unerlaubte Zeichen entfallen', () => {
    const s = Object.assign(scenario('eingabe'), { title: 'Cup: „Süd/West“ #1', sel: null });
    expect(pdfName(s, new Date(2026, 0, 2, 23, 59).getTime())).toBe('Jury-Protokoll Cup Süd West 1 Boulder Halbfinale 2026-01-02.pdf');
  });

  const env = (nav) => { const clicks = []; return { clicks, navigator: nav, File: class { constructor(parts, name, o) { this.parts = parts; this.name = name; this.type = o.type; } }, Blob: class { constructor(parts, o) { this.size = parts[0].length; this.type = o.type; } },
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, setTimeout() {}, document: { body: { appendChild() {} }, createElement: () => { const a = { remove() {}, click() { clicks.push(a.download); } }; return a; } } }; };

  it('[S7-AC7] „Jury-Protokoll senden“ übergibt die Datei an navigator.share und meldet es', async () => {
    const d = device(scenario('abgeschlossen'));
    const share = vi.fn(async () => {});
    const e = env({ canShare: (x) => x.files.length === 1, share });
    await pdfSend(d.S, true, e);
    const arg = share.mock.calls[0][0];
    expect([arg.files[0].name, arg.files[0].type, arg.title]).toEqual([golden.pdf.fileName, 'application/pdf', golden.pdf.fileName.replace('.pdf', '')]);
    expect(Buffer.from(arg.files[0].parts[0]).equals(ref('b4.pdf'))).toBe(true);
    expect([d.v().hasPdfMsg, d.v().pdfMsg, e.clicks]).toEqual([true, 'Gesendet: ' + golden.pdf.fileName, []]);
  });

  it('[S7-AC7] Ein Abbruch des Teilens bleibt ohne Meldung', async () => {
    const d = device(scenario('abgeschlossen'));
    const e = env({ canShare: () => true, share: async () => { throw Object.assign(new Error('abgebrochen'), { name: 'AbortError' }); } });
    await pdfSend(d.S, true, e);
    expect([d.v().hasPdfMsg, e.clicks]).toEqual([false, []]);
  });

  it.each([['kein canShare', {}], ['canShare lehnt Dateien ab', { canShare: () => false, share: async () => { throw new Error('nie'); } }]])('[S7-AC8] Teilen geht nicht (%s): Die Datei wird gespeichert und das gemeldet', async (_, nav) => {
    const d = device(scenario('abgeschlossen'));
    const e = env(nav);
    await pdfSend(d.S, true, e);
    expect(e.clicks).toEqual([golden.pdf.fileName]);
    expect(d.v().pdfMsg).toBe('Senden geht auf diesem Gerät nicht direkt – das PDF wurde gespeichert: ' + golden.pdf.fileName);
  });

  it('[S7-AC8] „Als PDF speichern“ speichert direkt, auch wenn Teilen ginge', async () => {
    const d = device(scenario('abgeschlossen'));
    const share = vi.fn();
    const e = env({ canShare: () => true, share });
    await pdfSend(d.S, false, e);
    expect([share.mock.calls.length, e.clicks, d.v().pdfMsg]).toEqual([0, [golden.pdf.fileName], 'Gespeichert: ' + golden.pdf.fileName]);
  });

  it('[S7-AC8] Ein Fehler beim Teilen wird gemeldet statt verschluckt', async () => {
    const d = device(scenario('abgeschlossen'));
    await pdfSend(d.S, true, env({ canShare: () => true, share: async () => { throw new Error('kein Ziel'); } }));
    expect(d.v().pdfMsg).toBe('Das PDF ließ sich nicht erstellen: kein Ziel');
  });

  it('[S7-AC8] Die Schaltflächen im gesperrten Zustand lösen Senden und Speichern aus', () => {
    const v = device(scenario('abgeschlossen')).v();
    expect([typeof v.pdfShare, typeof v.pdfSave, v.showLockE, v.handoverFirst]).toEqual(['function', 'function', true, false]);
    expect(v.pdfShareStyle).toContain('background: #4A6B70');
  });

  it('[S7-AC9] Keine Laufzeit-Abhängigkeit für QR-Code und PDF', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['@fontsource/ibm-plex-mono', '@fontsource/ibm-plex-sans', '@fontsource/ibm-plex-sans-condensed', 'next', 'react', 'react-dom']);
    ['pdf.mjs', 'pdf-logo.mjs', 'qr.mjs'].filter(f => fs.existsSync(path.join(process.cwd(), 'src/walljudge/core', f))).forEach(f => expect(fs.readFileSync(path.join(process.cwd(), 'src/walljudge/core', f), 'utf8').match(/from '([^.][^']*)'/g)).toBe(null));
  });
});
