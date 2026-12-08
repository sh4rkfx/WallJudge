import { css } from './css.mjs';

export function LockEntry({ v }) {
  return (
    <>
      <section aria-label="Eingabe gesperrt" style={css(v.leftStyle)}>
        <div role="status" style={css("display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 2px solid #5FA38F; border-radius: 4px; background: #EEF6F3")}>
          <div style={css("display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap")}>
            <div style={css("display: flex; flex-direction: column; gap: 2px; min-width: 0")}>
              <p style={css("display: flex; align-items: center; gap: 8px; margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><path d="M3 8.5l3 3 7-7"></path></svg>Abgeschlossen</p>
              <p style={css("margin: 0; font-size: 14px; color: #1A1A1A")}>{v.signedName} · {v.signedAt}</p>
              {v.isAmended && (
                <>
                  <p style={css("margin: 0; font-size: 12px; color: #8A4B24")}>{v.amendText}</p>
                </>
              )}
            </div>
            <svg role="img" aria-label={v.sigAria} viewBox="0 0 600 200" style={css("width: 150px; height: 50px; border-bottom: 1px solid #22383C")}><path d={v.signedPath} fill="none" stroke="#1A1A1A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"></path></svg>
          </div>
          <div style={css("display: flex; gap: 8px; flex-wrap: wrap")}>
            {v.handoverFirst && (
              <>
                <button type="button" onClick={v.goHandover} style={css(v.primBtnStyle)}>Ergebnisse an Auswerter übergeben</button>
              </>
            )}
            <button type="button" onClick={v.pdfShare} style={css(v.pdfShareStyle)}>Jury-Protokoll senden</button>
            <button type="button" onClick={v.pdfSave} style={css(v.secBtnStyle)}>Als PDF speichern</button>
          </div>
          {v.hasPdfMsg && (
            <>
              <p role="status" style={css("margin: 0; font-size: 14px; line-height: 1.5; color: #1A1A1A")}>{v.pdfMsg}</p>
            </>
          )}
          <div style={css("display: flex; flex-direction: column; gap: 6px; padding-top: 12px; border-top: 1px solid #B9D6CB")}>
            <button type="button" onClick={v.reopen} style={css(`${v.secBtnStyle}; align-self: flex-start`)}>Eingabe wieder öffnen</button>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Dabei wird die Unterschrift gelöscht. Nach dem erneuten Unterschreiben trägt das Jury-Protokoll einen Änderungsvermerk.</p>
          </div>
        </div>
      </section>
    </>
  );
}
