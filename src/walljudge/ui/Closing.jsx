import { Fragment } from 'react';
import { css } from './css.mjs';

export function Closing({ v }) {
  return (
    <>
      <section aria-labelledby="close-h" style={css(v.closeStyle)}>
        <div style={css("display: flex; flex-direction: column; gap: 4px")}>
          <h2 id="close-h" style={css("margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 24px; line-height: 1.2; color: #22383C")}>Eingabe abschließen</h2>
          <p style={css("margin: 0; font: 500 12px 'IBM Plex Mono', monospace; color: #555555")}>{v.compLabel}</p>
        </div>
        <ul aria-label="Prüfung vor dem Abschluss" style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px")}>
          {v.closeChecks.map((c, i) => (
            <Fragment key={i}>
              <li style={css(c.style)}><span aria-hidden="true" style={css(c.iconStyle)}>{c.icon}</span><span style={css("display: flex; flex-direction: column; gap: 8px; align-items: flex-start")}><span><span style={css("position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)")}>{c.sr}</span>{c.text}</span>
                  {c.hasAct && (
                    <>
                      <button type="button" onClick={c.act} style={css("min-height: 44px; padding: 0 14px; border: 1px solid #22383C; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 600 14px 'IBM Plex Sans', sans-serif; cursor: pointer")}>{c.actLabel}</button>
                    </>
                  )}
                </span>
              </li>
            </Fragment>
          ))}
        </ul>
        <fieldset style={css("display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 16px; border: 1px solid #22383C; border-radius: 4px; min-width: 0")}>
          <legend style={css("padding: 0 6px; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>Schiedsrichter</legend>
          {v.nameAsk && (
            <>
              <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #1A1A1A")}>Name
                <input type="text" value={v.signerVal} onChange={v.onSigner} onBlur={v.onSignerBlur} placeholder="Vor- und Nachname" autoComplete="name" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} />
              </label>
            </>
          )}
          {v.nameKnown && (
            <>
              <p style={css("display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; color: #1A1A1A")}><span style={css("color: #555555")}>Name:</span> <strong style={css("font-weight: 600")}>{v.signerShow}</strong><button type="button" onClick={v.nameEdit} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Ändern</button></p>
            </>
          )}
          <div style={css("display: flex; flex-direction: column; gap: 4px")}>
            <div style={css("display: flex; align-items: baseline; justify-content: space-between; gap: 8px")}>
              <span id="sig-l" style={css("font-size: 14px; color: #1A1A1A")}>Unterschrift</span>
              <button type="button" onClick={v.sigClear} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Löschen</button>
            </div>
            <div style={css("position: relative")}>
              <svg role="img" aria-labelledby="sig-l" aria-describedby="sig-h" viewBox="0 0 600 200" onPointerDown={v.sigDown} onPointerMove={v.sigMove} onPointerUp={v.sigUp} onPointerCancel={v.sigUp} onPointerLeave={v.sigUp} style={css("display: block; width: 100%; aspect-ratio: 3 / 1; border: 1px solid #7D8C99; border-radius: 4px; background: #FFFFFF; touch-action: none; cursor: crosshair; box-sizing: border-box")}>
                <line stroke="#D0D7E0" strokeWidth="2"></line>
                <path d={v.sigPath} fill="none" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
              {v.sigEmpty && (
                <>
                  <span aria-hidden="true" style={css("position: absolute; left: 0; right: 0; top: 38%; text-align: center; font-size: 14px; color: #7D8C99; pointer-events: none")}>Hier mit Finger oder Stift unterschreiben</span>
                </>
              )}
            </div>
            <p id="sig-h" style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Mit deiner Unterschrift bestätigst du die Ergebnisse. Danach sind Setup und Eingabe gesperrt.</p>
          </div>
        </fieldset>
        {v.signMissingShow && (
          <>
            <p style={css("margin: 0; font-size: 14px; color: #555555")}>{v.signMissing}</p>
          </>
        )}
        <div style={css("display: flex; gap: 8px; flex-wrap: wrap")}>
          <button type="button" onClick={v.closeCancel} style={css(v.secBtnStyle)}>{v.closeBackLabel}</button>
          <button type="button" onClick={v.doSign} aria-disabled={v.signOff} style={css(v.signBtnStyle)}>Unterschreiben und abschließen</button>
        </div>
      </section>
    </>
  );
}
