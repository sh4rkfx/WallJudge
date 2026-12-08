import { useEffect, useRef } from 'react';
import { css } from './css.mjs';
import { parseIn } from '../core/exchange.mjs';

/* Kamera-Dialog: sucht alle 250 ms nach einem QR-Code. Ein Treffer führt zur Vorschau, nie direkt zum Übernehmen. */
export function Scanner({ store, scan }) {
  const video = useRef(null), cancel = useRef(null);
  useEffect(() => {
    let done = false, timer = null;
    const el = video.current;
    const stop = () => { done = true; clearTimeout(timer); scan.stream.getTracks().forEach(x => x.stop()); };
    el.srcObject = scan.stream;
    try { Promise.resolve(el.play()).catch(() => {}); } catch (e) { /* Vorschau startet nicht: Abbrechen bleibt möglich */ }
    if (cancel.current) cancel.current.focus();
    const tick = async () => {
      if (done) return;
      try {
        const r = await scan.detector.detect(el);
        if (done) return;
        if (r && r[0]) { stop(); store.upd(Object.assign({ scan: null }, parseIn(r[0].rawValue, store.st()))); return; }
      } catch (e) { /* Bild noch nicht bereit: weiter versuchen */ }
      timer = setTimeout(tick, 250);
    };
    tick();
    return stop;
  }, [scan, store]);
  return (
    <div role="dialog" aria-label="QR-Code scannen" style={css("position: fixed; inset: 0; z-index: 9999; background: #1A1A1A; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 16px")}>
      <video ref={video} playsInline muted style={css("max-width: 100%; max-height: 70vh; border-radius: 4px")} />
      <p style={css("margin: 0; color: #FFFFFF; font: 500 16px 'IBM Plex Sans', sans-serif")}>QR-Code des anderen Geräts ins Bild halten</p>
      <button type="button" ref={cancel} onClick={() => store.setState({ scan: null })} style={css("min-height: 52px; padding: 0 24px; border: 1px solid #FFFFFF; border-radius: 4px; background: transparent; color: #FFFFFF; font: 600 16px 'IBM Plex Sans', sans-serif; cursor: pointer")}>Abbrechen</button>
    </div>
  );
}
