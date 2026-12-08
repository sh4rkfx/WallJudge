// Erzeugt golden.json aus dem Prototyp. Die Datei ist die Soll-Vorgabe für die Portierung:
// Jede reine Funktion der neuen Umsetzung muss für diese Eingaben dieselben Ausgaben liefern.
// Aufruf: node reference/golden/erzeugen.js
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '../prototype/Main.dc.html'), 'utf8');
const src = h.slice(h.indexOf('class Component'), h.lastIndexOf('</script>'));
global.window = { localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }, location: { hash: '' } };
class DCLogic { setState(p) { this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state) : p); } forceUpdate() {} }
const C = new Function('DCLogic', src + ';return Component;')(DCLogic);
const mk = (sc) => { const c = new C(); c.props = { scenario: sc }; c.state = c.seed(sc); return c; };
const c0 = mk('eingabe');
const ath = (s) => s.athletes.map(a => ({ id: a.id, name: a.name, bib: a.bib, prev: a.prev, dns: !!a.dns, time: a.time,
  boulder: a.b.slice(0, s.nB).map(b => ({ zone: b.z, top: b.t, noAttempt: !!b.na })), hold: a.hold, plus: !!a.plus, top: !!a.top }));
const ranking = (label, c, patch) => {
  const s = Object.assign({}, c.state, patch || {});
  return { label, input: { discipline: s.disc, round: s.round, numBoulders: s.nB, numHolds: s.R, athletes: ath(s) },
    expected: c.rank(s).map(e => ({ id: e.a.id, displayName: e.nm, place: e.place, shared: !!e.unresolved, dns: !!e.isDns, key: e.key, label: e.lab,
      topAttempts: e.tAtt, zoneAttempts: e.zAtt, previousRoundPlace: e.prev, timeSeconds: e.time })) };
};
const out = { hinweis: 'Punkte sind in Zehnteln gespeichert: 250 = 25,0 Punkte. Lead-Schlüssel: 2 × Griff + 1 für Plus; Top = 2 × Griffzahl + 2.' };

out.boulderPoints = [];
for (let z = 0; z <= 6; z++) for (let t = 0; t <= 6; t++) { const r = c0.sB(z, t); out.boulderPoints.push({ zoneAttempt: z, topAttempt: t, tenths: r.p, status: r.st, text: c0.f(r.p) }); }

out.displayNames = ['Anna Moser', 'Lena Mailänder-Doppelhofer', 'Jan van der Berg', 'Maria von Trapp', 'García López, María', 'Cher', '  Ben   Leitner ', 'Ludwig van Beethoven', 'Anne-Marie de la Cruz']
  .map(n => ({ input: n, expected: c0.nm({ name: n }, 0) }));
out.displayNames.push({ input: '', index: 2, expected: c0.nm({ name: '' }, 2) });

out.titles = [
  { input: { title: 'West Cup', discipline: 'boulder', age: 'AK', sex: 'weiblich' } },
  { input: { title: '', discipline: 'lead', age: '', sex: '' } },
  { input: { title: 'Stadtmeisterschaft ', discipline: 'lead', age: 'U15', sex: '' } },
  { input: { title: '', discipline: 'boulder', age: '', sex: 'männlich' } },
].map(x => Object.assign(x, { expected: c0.fullTitle({ title: x.input.title, disc: x.input.discipline, age: x.input.age, sex: x.input.sex }) }));

out.clock = [0, 999, 1000, 59999, 60000, 240000, 300000, 360000, 905000].map(ms => ({ ms, expected: c0.clock(ms) }));

out.rankings = [
  ranking('Boulder Halbfinale mit Gleichstand und DNS', mk('gleichstand')),
  ranking('Boulder Qualifikation: Countback zählt nicht', mk('gleichstand'), { round: 'quali' }),
  ranking('Boulder mit 5 Bouldern', mk('tablet')),
  ranking('Lead Halbfinale mit Countback', mk('lead-rangliste')),
  ranking('Lead Qualifikation: geteilte Plätze', mk('lead-rangliste'), { round: 'quali' }),
  ranking('Lead Finale: Kletterzeit entscheidet um Podiumsplätze', mk('tablet-lead')),
];

const setupC = mk('austausch-setup'), resC = mk('austausch');
const leadC = mk('lead-rangliste');
const pS = setupC.pkSetup(setupC.state), pR = resC.pkRes(resC.state), pL = leadC.pkRes(leadC.state);
out.exchange = {
  hinweis: 'encoded muss zeichengenau stimmen; decode(encoded) muss payload ergeben. Link = "https://johannesvollmer.de/walljudge#w=" + encoded.',
  setup: { payload: pS, encoded: setupC.pack(pS), link: setupC.linkOf(pS) },
  boulderResults: { payload: pR, encoded: resC.pack(pR) },
  leadResults: { payload: pL, encoded: leadC.pack(pL) },
  roundTrip: [pS, pR, pL].every(p => JSON.stringify(c0.unpack(c0.pack(p))) === JSON.stringify(p)),
  rejected: ['hallo', 'https://johannesvollmer.de/walljudge#w=eyJhYmMi', 'https://johannesvollmer.de/walljudge#w=s1~x~b'].map(t => ({ input: t, message: c0.parseIn(t, c0.state).xMsg })),
  legacyLink: (() => { const l = setupC.linkOf(pS).replace('/walljudge#', '/wertung#'); return { input: l, accepted: !!c0.parseIn(l, c0.state).inbox }; })(),
};

const closed = mk('abgeschlossen');
out.pdf = { fileName: closed.pdfName(closed.state), fileNameInput: { title: 'West Cup', discipline: 'boulder', age: 'AK', sex: 'weiblich', round: 'halb', signedAt: closed.state.signed.at, amendments: 0 },
  amendedFileName: (() => { const c = mk('tablet-abgeschlossen'); return c.pdfName(c.state); })() };

fs.writeFileSync(path.join(__dirname, 'golden.json'), JSON.stringify(out, null, 1));
console.log('golden.json:', out.boulderPoints.length, 'Punktefälle,', out.displayNames.length, 'Namen,', out.rankings.length, 'Ranglisten, Roundtrip', out.exchange.roundTrip);
