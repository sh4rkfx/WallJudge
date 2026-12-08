/* Zustand der App: ein Objekt, ein Eintrag im localStorage. Uhr, Speicher und Zufall kommen von außen,
   damit Tests sie steuern können. Die Wertung selbst liegt in core/ und wird hier nur aufgerufen. */
import { initialState, newCompId, toSaved, fromSaved, STORAGE_KEY, VOLATILE } from './core/model.mjs';
import { derive } from './core/model.mjs';
import { parseIn } from './core/exchange.mjs';

export class Store {
  constructor(opts) {
    const o = opts || {};
    this.storage = o.storage || null;
    this.now = o.now || (() => Date.now());
    this.random = o.random || Math.random;
    this.listeners = new Set();
    this.rev = 0;
    this.iv = null;
    this.subscribe = (fn) => { this.listeners.add(fn); return () => this.listeners.delete(fn); };
    this.getRev = () => this.rev;
    this.state = initialState(newCompId(this.random));
    const saved = this.load();
    if (saved) this.state = Object.assign(this.state, saved, VOLATILE);
  }

  /* ---------- Anbindung an die Oberfläche ---------- */
  emit() { this.rev++; this.listeners.forEach(fn => fn()); }

  st() { return this.state; }
  /* Änderung übernehmen und speichern */
  upd(p) { this.state = Object.assign({}, this.state, p); this.save(); this.emit(); }
  /* Änderung nur für die Anzeige (wird nicht gespeichert) */
  setState(p) { this.state = Object.assign({}, this.state, p); this.emit(); }

  /* ---------- Speicher: nur auf diesem Gerät ---------- */
  save() { try { if (this.storage) this.storage.setItem(STORAGE_KEY, toSaved(this.state)); } catch (e) { /* voller oder gesperrter Speicher: weiterarbeiten */ } }
  load() { try { return this.storage ? fromSaved(this.storage.getItem(STORAGE_KEY)) : null; } catch (e) { return null; } }
  clearSaved() { try { if (this.storage) this.storage.removeItem(STORAGE_KEY); } catch (e) { /* nichts zu löschen */ } }
  /* Neuen Wettbewerb beginnen: alles löschen, neue Kennung */
  reset() { this.clearSaved(); this.state = initialState(newCompId(this.random)); this.save(); this.emit(); }

  /* ---------- Zustandsänderungen ---------- */
  setAf(id, fn) { const s = this.st(); this.upd({ athletes: s.athletes.map(a => (a.id === id ? Object.assign({}, a, fn(a)) : a)) }); }
  setCell(id, k, fn, extra) {
    const s = this.st();
    this.upd(Object.assign({ blocked: null, last: { id: id, k: k }, athletes: s.athletes.map(a => {
      if (a.id !== id) return a;
      const b = a.b.slice(); b[k] = Object.assign({}, b[k], fn(b[k])); return Object.assign({}, a, { b: b });
    }) }, extra || {}));
  }
  /* Lead live: Das Ergebnis wird nur aus dem Protokoll abgeleitet */
  setLog(id, fn) {
    const s = this.st();
    this.upd({ last: { id: id, k: 0 }, athletes: s.athletes.map(a => {
      if (a.id !== id) return a;
      const patch = fn(a) || {}; const log = patch.log || a.log;
      return Object.assign({}, a, patch, derive(log));
    }) });
  }
  /* Kletterzeit abgelaufen: Der Versuch endet von selbst */
  timeout(id) {
    const s = this.st(); const a = s.athletes.find(x => x.id === id); if (!a) return;
    const tEnd = a.t0 + (s.limit || 360) * 1000; const hh = a.hold;
    if (hh === 0 || hh >= s.R) return this.setLog(id, x => ({ log: x.log.concat([{ k: 'fall', t: tEnd, timeout: true }, { k: 'res', r: 'none', code: hh ? String(hh) : '–', auto: true, t: tEnd }]), lst: 'fertig', tEnd: tEnd, time: Math.floor((tEnd - x.t0) / 1000), hint: 'Zeit abgelaufen.' }));
    this.setLog(id, x => ({ log: x.log.concat([{ k: 'fall', t: tEnd, timeout: true }]), lst: 'ende', tEnd: tEnd, hint: 'Zeit abgelaufen – Versuch beendet.' }));
  }

  /* ---------- Uhr: zweimal je Sekunde ---------- */
  tick() {
    const s = this.state; if (!s || !s.athletes) return;
    const now = this.now();
    const lim = (s.limit || 360) * 1000;
    const over = s.athletes.find(a => a.lst === 'klettert' && now - a.t0 >= lim);
    if (over) return this.timeout(over.id);
    const limB = (s.limitB || 300) * 1000;
    const exp = (c) => c && c.t0 && !c.over && now - c.t0 >= limB;
    if (s.disc === 'boulder' && s.athletes.some(a => a.b.some(exp))) return this.upd({ athletes: this.st().athletes.map(a => a.b.some(exp) ? Object.assign({}, a, { b: a.b.map(c => exp(c) ? Object.assign({}, c, { over: true }) : c) }) : a) });
    if (s.athletes.some(a => a.lst === 'klettert') || (s.disc === 'boulder' && s.athletes.some(a => a.b.some(c => c.t0 && !c.over && !c.t)))) this.emit();
  }
  start() { if (!this.iv) this.iv = setInterval(() => this.tick(), 500); }
  stop() { clearInterval(this.iv); this.iv = null; clearTimeout(this.lpT); clearInterval(this.lpRaf); }

  /* ---------- Link beim Öffnen der Seite: nur Vorschau, nie automatisch übernehmen ---------- */
  openHash(hash) {
    if (!/[#&]w=/.test(hash || '')) return false;
    this.upd(parseIn(hash, this.st()));
    return true;
  }
}
