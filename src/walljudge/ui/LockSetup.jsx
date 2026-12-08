import { css } from './css.mjs';
import { ResetAsk } from './ResetAsk.jsx';

export function LockSetup({ v }) {
  return (
    <>
      <section aria-label="Setup gesperrt" style={css("display: flex; flex-direction: column; gap: 16px; max-width: 760px")}>
        <div role="status" style={css("display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 2px solid #5FA38F; border-radius: 4px; background: #EEF6F3")}>
          <p style={css("display: flex; align-items: center; gap: 8px; margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><rect x="3" y="7" width="10" height="7" rx="1"></rect><path d="M5 7V5a3 3 0 0 1 6 0v2"></path></svg>Wertung abgeschlossen</p>
          <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #1A1A1A")}>Unterschrieben von {v.signedName} am {v.signedAt}. Setup und Eingabe sind gesperrt, damit das Ergebnis zur Unterschrift passt.</p>
          <button type="button" onClick={v.reopen} style={css(`${v.secBtnStyle}; align-self: flex-start`)}>Eingabe wieder öffnen</button>
          <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Dabei wird die Unterschrift gelöscht. Nach dem erneuten Unterschreiben trägt das Jury-Protokoll einen Änderungsvermerk.</p>
        </div>
        <div style={css("display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid #D0D7E0")}>
          <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Alles wird automatisch gespeichert – nur auf diesem Gerät.</p>
          {v.resetIdle && (
            <>
              <button type="button" onClick={v.resetStart} style={css(`${v.secBtnStyle}; align-self: flex-start`)}>Neuen Wettbewerb beginnen</button>
            </>
          )}
          {v.resetAsk && <ResetAsk v={v} />}
        </div>
      </section>
    </>
  );
}
