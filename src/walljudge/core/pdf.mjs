/* Jury-Protokoll als PDF: ohne Bibliothek, Standardschriften Helvetica und Helvetica-Bold, WinAnsi.
   Der Zeitpunkt kommt als Parameter (now), wenn noch nicht unterschrieben ist. */
import { f, clock, two, dDate, dTime, bibOf, nm, nmb, roundLab, fullTitle } from './format.mjs';
import { sB, rank, mineList } from './scoring.mjs';
import { pdfLogo } from './pdf-logo.mjs';

export function pdfEnc(str) {
  const sp = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '−': 0x2D, ' ': 0x20 };
  let o = '';
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (c >= 32 && c < 127) o += ch;
    else if (sp[ch] !== undefined) o += String.fromCharCode(sp[ch]);
    else if (c >= 0xA0 && c <= 0xFF) o += String.fromCharCode(c);
    else o += '?';
  }
  return o;
}

export function pdfW(str, bold, size) {
  const R = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const Bd = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const T = bold ? Bd : R; let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (c >= 32 && c < 127) { w += T[c - 32]; continue; }
    if (ch === 'ß') { w += 611; continue; }
    if (ch === '–' || ch === '−') { w += 556; continue; }
    if ('„“”‚‘’'.indexOf(ch) >= 0) { w += bold ? 500 : 333; continue; }
    if (ch === '·') { w += 278; continue; }
    if (ch === '•') { w += 350; continue; }
    if (ch === '…') { w += 1000; continue; }
    const base = ch.normalize('NFD').charCodeAt(0);
    w += base >= 32 && base < 127 ? T[base - 32] : 556;
  }
  return w * size / 1000;
}

export function pdfBytes(s, now) {
  const rk = rank(s), isB = s.disc === 'boulder';
  const W = isB ? 841.89 : 595.28, H = isB ? 595.28 : 841.89, M = 48, FOOT = 48;
  const INK = '0.102 0.102 0.102', PET = '0.133 0.220 0.235', GREY = '0.333 0.333 0.333', RULE = '0.816 0.843 0.878';
  const pages = []; let cur = null, y = 0;
  const esc = (t) => pdfEnc(t).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const txt = (x, yy, t, o) => {
    o = o || {}; const sz = o.size || 10, b = !!o.bold;
    if (o.right) x -= pdfW(t, b, sz);
    cur.push('BT /' + (b ? 'F2' : 'F1') + ' ' + sz + ' Tf ' + (o.color || INK) + ' rg ' + x.toFixed(2) + ' ' + yy.toFixed(2) + ' Td (' + esc(t) + ') Tj ET');
  };
  const ln = (x1, y1, x2, y2, w, col) => cur.push((col || RULE) + ' RG ' + (w || 0.5) + ' w ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' m ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + ' l S');
  const fit = (t, b, sz, maxW) => { if (pdfW(t, b, sz) <= maxW) return t; let u = t; while (u.length > 1 && pdfW(u + '…', b, sz) > maxW) u = u.slice(0, -1); return u + '…'; };
  const wrap = (t, b, sz, maxW) => {
    const out = [];
    String(t).split(/\n/).forEach(par => {
      let line = '';
      par.split(/\s+/).filter(Boolean).forEach(wd => { const tr = line ? line + ' ' + wd : wd; if (pdfW(tr, b, sz) <= maxW || !line) line = tr; else { out.push(line); line = wd; } });
      out.push(line);
    });
    return out;
  };
  const act = s.athletes.filter(a => !a.dns).length, dnsN = s.athletes.length - act;
  const title = fullTitle(s);
  const at = s.signed ? s.signed.at : now;
  const hasPrev = (s.round || 'quali') !== 'quali';
  const mine = isB ? mineList(s) : [], partial = isB && mine.length < s.nB;
  const meta = (isB ? 'Boulder' : 'Lead') + ' · ' + roundLab(s) + ' · ' + (isB ? (partial ? 'gewertet auf diesem Gerät: ' + mine.map(k => 'B' + (k + 1)).join(', ') + ' von ' + s.nB + ' Bouldern' : s.nB + ' Boulder') + ' · ' + clock((s.limitB || 300) * 1000) + ' je Boulder' : s.R + ' Griffe · Kletterzeit ' + clock(s.limit * 1000)) + ' · ' + act + ' am Start' + (dnsN ? ', ' + dnsN + ' nicht angetreten' : '') + ' · ' + dDate(at);
  const amend = s.amend || [], TERRA = '0.541 0.294 0.141';
  const amendTxt = amend.length ? 'Änderungsvermerk: Fassung ' + (amend.length + 1) + ' – ersetzt die Fassung vom ' + amend.map(x => dDate(x.at) + ', ' + dTime(x.at) + ' Uhr').reverse().join(' und vom ') + '.' : '';
  /* Spalten */
  const RX = W - M; const cols = [];
  const TOTW = partial ? 0 : 56, PREVW = isB && hasPrev && !partial ? 60 : 0;
  const colW = isB ? Math.min(100, (RX - TOTW - PREVW - (M + 40 + 150)) / Math.max(1, mine.length)) : 0;
  const attCode = (c) => { const t = [c.t ? 'T' + c.t : '', c.z ? 'z' + c.z : ''].filter(Boolean).join(' '); return t ? '(' + t + ')' : ''; };
  const slot = isB ? Math.max(pdfW('(T1 z1)', false, 7.5), ...s.athletes.filter(a => !a.dns).map(a => Math.max(0, ...mine.map(k => pdfW(attCode(a.b[k]), false, 7.5))))) : 0;
  if (isB) {
    if (PREVW) cols.push({ lab: 'Vorrunde', prev: true, x: RX - TOTW - mine.length * colW });
    mine.forEach((k, j) => cols.push({ lab: 'B' + (k + 1), k: k, x: RX - TOTW - (mine.length - 1 - j) * colW }));
    if (!partial) cols.push({ lab: 'Gesamt', x: RX, tot: true });
  } else {
    if (s.final) cols.push({ lab: 'Zeit', x: RX - 84 });
    if (hasPrev) cols.push({ lab: 'Vorrunde', prev: true, x: RX - (s.final ? 150 : 84) });
    cols.sort((a, b) => a.x - b.x); cols.push({ lab: 'Ergebnis', x: RX, tot: true });
  }
  const cx = (c) => (c.k === undefined ? c.x : c.x - slot - 3);
  const hasBib = s.athletes.some(a => bibOf(a)), bibX = M + 40, nameX = M + 40 + (hasBib ? 44 : 0), nameMax = (cols[0].k === undefined ? cols[0].x - 40 : cols[0].x - slot - 40) - nameX;
  const head = () => {
    if (!partial) txt(M, y - 8, 'Platz', { size: 8, bold: true, color: GREY }); if (hasBib) txt(bibX, y - 8, 'Start-Nr.', { size: 8, bold: true, color: GREY }); txt(nameX, y - 8, 'Name', { size: 8, bold: true, color: GREY });
    cols.forEach(c => txt(cx(c), y - 8, c.lab, { size: 8, bold: true, color: GREY, right: true }));
    y -= 14; ln(M, y, RX, y, 0.75, PET);
  };
  /* Logo als Vektor: rechtsbündig an xRight, Oberkante yTop, Höhe h (Punkt) */
  const logo = (xRight, yTop, h) => { const k = h / 60.06; cur.push('q ' + k.toFixed(5) + ' 0 0 ' + (-k).toFixed(5) + ' ' + (xRight - 283.55 * k - 7.11 * k).toFixed(2) + ' ' + (yTop + 5.52 * k).toFixed(2) + ' cm ' + pdfLogo() + ' Q'); };
  const newPage = (first) => {
    cur = []; pages.push(cur); y = H - M;
    if (first) {
      txt(M, y - 9, 'JURY-PROTOKOLL', { size: 8, bold: true, color: PET });
      logo(W - M, y + 2, 15);
      txt(M, y - 32, fit(title, true, 20, W - 2 * M), { size: 20, bold: true, color: PET });
      txt(M, y - 48, fit(meta, false, 9, W - 2 * M), { size: 9, color: GREY });
      y -= 48;
      if (amendTxt) { txt(M, y - 14, fit(amendTxt, true, 9, W - 2 * M), { size: 9, bold: true, color: TERRA }); y -= 14; }
      y -= 14; ln(M, y, RX, y, 1.5, PET); y -= 16;
    } else {
      txt(M, y - 9, fit(title + ' – Jury-Protokoll (Fortsetzung)', true, 9, W - 2 * M), { size: 9, bold: true, color: PET });
      y -= 24;
    }
  };
  const need = (h) => { if (y - h < FOOT + 16) { newPage(false); return true; } return false; };
  newPage(true); head();
  let anyTie = false, anyNa = false;
  const rows = partial
    ? s.athletes.map((a, i) => ({ a: a, nm: nm(a, i), dns: !!a.dns, place: '' }))
    : rk.map(e => ({ a: e.a, nm: e.nm, dns: !!e.isDns, place: e.place + '.', unresolved: e.unresolved, lab: e.lab, prev: e.prev, time: e.time }));
  rows.forEach(e => {
    if (need(20)) head();
    const by = y - 14;
    if (e.dns) {
      txt(M, by, 'DNS', { bold: true, color: GREY }); if (hasBib) txt(bibX, by, bibOf(e.a), { color: GREY });
      txt(nameX, by, fit(e.nm, false, 10, nameMax), { color: GREY });
      cols.forEach(c => txt(cx(c), by, '–', { color: GREY, right: true }));
    } else {
      if (e.place) txt(M, by, e.place, { bold: true, color: PET }); if (hasBib) txt(bibX, by, bibOf(e.a), { color: GREY });
      if (e.unresolved) { anyTie = true; txt(M + 20, by, '=', { bold: true, color: PET }); }
      txt(nameX, by, fit(e.nm, false, 10, nameMax));
      cols.forEach(c => {
        if (c.tot) return txt(RX, by, e.lab, { bold: true, right: true });
        if (c.prev) return txt(c.x, by, e.prev ? e.prev + '.' : '–', { right: true });
        if (c.lab === 'Zeit') return txt(c.x, by, e.time ? clock(e.time * 1000) : '–', { right: true });
        const b = e.a.b[c.k], r = sB(b.z, b.t);
        if (b.na) { anyNa = true; return txt(cx(c), by, 'k. V.', { right: true, color: GREY }); }
        if (r.st === 'invalid') return txt(cx(c), by, '–', { right: true, color: GREY });
        const code = attCode(b);
        txt(cx(c), by, f(r.p), { right: true });
        if (code) txt(c.x - slot, by, code, { size: 7.5, color: GREY });
      });
    }
    y -= 20; ln(M, y, RX, y, 0.5);
  });
  /* Fußnoten */
  const foot = [];
  if (anyTie) foot.push('= geteilter Platz: Gleichstand ließ sich nach den Tie-Break-Regeln nicht auflösen.');
  if (isB) foot.push('(T4 z3) = Top im 4. Versuch, Zone im 3. Versuch.');
  if (anyNa) foot.push('k. V. = kein Versuch an diesem Boulder.');
  if (rk.some(e => e.isDns)) foot.push('DNS = nicht angetreten.');
  if (partial) foot.push('Reihenfolge wie im Setup. Dieses Protokoll enthält nur die auf diesem Gerät gewerteten Boulder, daher ohne Platzierung und Gesamtpunkte.');
  foot.push(isB ? 'Wertung nach World Climbing (Event Regulations 2026): Top 25 Punkte, Zone 10 Punkte, je Fehlversuch davor 0,1 Abzug.' + (partial ? '' : ' Gleichstand: ' + (hasPrev ? 'Countback auf die Vorrunde, dann ' : '') + 'weniger Versuche für Tops, dann für Zonen.')
    : 'Wertung nach World Climbing (Event Regulations 2026): höchster kontrolliert gehaltener Griff, „+“ für Advancing Movement.' + (hasPrev ? ' Gleichstand: Countback auf die Vorrunde' + (s.final ? ', im Finale um Podiumsplätze danach die Kletterzeit.' : '.') : ''));
  y -= 8;
  foot.forEach(f => wrap(f, false, 8, W - 2 * M).forEach(l => { need(11); txt(M, y - 8, l, { size: 8, color: GREY }); y -= 11; }));
  /* Notizen */
  const notes = s.athletes.map((a, i) => ({ a: a, i: i })).filter(x => x.a.note && x.a.note.trim());
  if (notes.length) {
    y -= 12; need(40);
    txt(M, y - 10, 'Notizen für die Jury', { size: 11, bold: true, color: PET }); y -= 18;
    notes.forEach(x => {
      const e = rk.find(r => r.a.id === x.a.id);
      const lines = wrap(x.a.note.trim(), false, 9, W - 2 * M - 12);
      need(16 + lines.length * 12);
      const nm = nmb(x.a, x.i); txt(M, y - 9, nm, { size: 9, bold: true });
      txt(M + pdfW(nm, true, 9) + 6, y - 9, e ? (e.isDns ? 'DNS' : e.place + '. Platz · ' + e.lab) : '', { size: 8, color: GREY });
      y -= 14;
      lines.forEach(l => { txt(M + 12, y - 9, l, { size: 9 }); y -= 12; });
      y -= 6;
    });
  }
  /* Unterschrift */
  y -= 16; need(124);
  const sg = s.signed || { name: '', sig: [], at: at };
  const bx = M, bw = 210, sc = bw / 600, top = y - 14;
  txt(bx, y - 8, 'Schiedsrichter', { size: 8, bold: true, color: GREY });
  const strokes = (sg.sig || []).filter(st => st.length);
  if (strokes.length) {
    cur.push('q 1 J 1 j 1.3 w ' + INK + ' RG');
    strokes.forEach(st => {
      const p = st.map(q => [bx + q[0] * sc, top - q[1] * sc]);
      cur.push(p[0][0].toFixed(2) + ' ' + p[0][1].toFixed(2) + ' m ' + (p.length === 1 ? (p[0][0] + 0.2).toFixed(2) + ' ' + p[0][1].toFixed(2) + ' l' : p.slice(1).map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2) + ' l').join(' ')) + ' S');
    });
    cur.push('Q');
  }
  const base = top - 200 * sc;
  ln(bx, base, bx + bw, base, 0.75, INK);
  txt(bx, base - 13, sg.name || '', { size: 10, bold: true });
  txt(bx, base - 25, 'Eingabe abgeschlossen am ' + dDate(sg.at) + ' um ' + dTime(sg.at) + ' Uhr', { size: 8, color: GREY });
  /* Fußzeilen */
  pages.forEach((pg, i) => {
    cur = pg;
    ln(M, FOOT - 6, RX, FOOT - 6, 0.5);
    txt(M, FOOT - 18, 'Erstellt mit WallJudge · johannesvollmer.de/walljudge · ' + dDate(at) + ', ' + dTime(at) + ' Uhr', { size: 7.5, color: GREY });
    txt(RX, FOOT - 18, 'Seite ' + (i + 1) + ' von ' + pages.length, { size: 7.5, color: GREY, right: true });
  });
  /* Datei zusammensetzen */
  const objs = [];
  const kids = pages.map((pg, i) => (7 + 2 * i) + ' 0 R').join(' ');
  const d = new Date(at), pd = 'D:' + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds());
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  objs.push('<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  objs.push('<< /Title (' + esc('Jury-Protokoll ' + title) + ') /Author (' + esc(sg.name || '') + ') /Producer (WallJudge, johannesvollmer.de/walljudge) /CreationDate (' + pd + ') >>');
  pages.forEach(pg => {
    const body = pg.join('\n');
    objs.push('<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream');
    objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (6 + 2 * pages.indexOf(pg)) + ' 0 R >>');
  });
  let out = '%PDF-1.4\n%âãÏÓ\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  const xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xFF;
  return bytes;
}

export function pdfName(s, now) {
  const at = s.signed ? s.signed.at : now; const d = new Date(at);
  const t = (fullTitle(s) + ' ' + roundLab(s) + ((s.amend || []).length ? ' Fassung ' + (s.amend.length + 1) : '')).replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim();
  return 'Jury-Protokoll ' + t + ' ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '.pdf';
}
