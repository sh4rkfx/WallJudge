import { useEffect, useRef } from 'react';
import { css } from './css.mjs';

/* Rückfrage vor dem Löschen. Bekommt den Fokus; Escape bricht ab. */
export function ResetAsk({ v }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.focus(); }, []);
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); v.resetCancel(); } };
  return (
    <div
      role="alertdialog"
      aria-labelledby="reset-h"
      onKeyDown={onKey}
      style={css("display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 2px solid #C97B4A; border-radius: 4px; background: #FBF3EE")}
    >
      <p id="reset-h" style={css("margin: 0; font-size: 14px; line-height: 1.5; color: #1A1A1A")}>Neu beginnen? Athletinnen, Athleten, Ergebnisse, Notizen und Unterschrift werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
      <div style={css("display: flex; gap: 8px; flex-wrap: wrap")}>
        <button
          type="button"
          ref={ref}
          onClick={v.resetCancel}
          style={css(v.secBtnStyle)}
        >Abbrechen</button>
        <button type="button" onClick={v.resetDo} style={css(v.dangerBtnStyle)}>Löschen und neu beginnen</button>
      </div>
    </div>
  );
}
