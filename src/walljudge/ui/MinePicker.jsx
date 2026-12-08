import { Fragment } from 'react';
import { css } from './css.mjs';

export function MinePicker({ v }) {
  return (
    <>
      <div role="group" aria-labelledby="mine-l" style={css(v.minePickStyle)}>
        <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap")}>
          <p id="mine-l" style={css(v.minePickTitleStyle)}>{v.minePickTitle}</p>
          {v.mineClosed && (
            <>
              <button type="button" onClick={v.mineOpenDo} style={css("min-height: 44px; padding: 0 12px; border: 1px solid #22383C; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 600 14px 'IBM Plex Sans', sans-serif; cursor: pointer")}>Ändern</button>
            </>
          )}
        </div>
        {v.mineOpen && (
          <>
            {v.nameAsk && (
              <>
                <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #1A1A1A")}>Dein Name <span style={css("font-size: 12px; color: #555555")}>für Jury-Protokoll und Übergabe</span>
                  <input type="text" value={v.signerVal} onChange={v.onSigner} onBlur={v.onSignerBlur} placeholder="Vor- und Nachname" autoComplete="name" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} />
                </label>
              </>
            )}
            {v.nameKnown && (
              <>
                <p style={css("display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; color: #1A1A1A")}><span style={css("color: #555555")}>Dein Name:</span> <strong style={css("font-weight: 600")}>{v.signerShow}</strong><button type="button" onClick={v.nameEdit} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Ändern</button></p>
              </>
            )}
            <div style={css("display: flex; flex-wrap: wrap; gap: 6px")}>
              {v.mineChips.map((c, i) => (
                <Fragment key={i}>
                  <button type="button" aria-pressed={c.sel} onClick={c.pick} style={css(c.style)}>{c.label}</button>
                </Fragment>
              ))}
              <button type="button" aria-pressed={v.mineNone} onClick={v.mineNoneDo} style={css(v.mineNoneStyle)}>Keinen – nur auswerten</button>
            </div>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Nur diese Boulder trägst du hier ein – und nur sie kommen in dein Jury-Protokoll.</p>
            <button type="button" onClick={v.mineDone} aria-disabled={v.mineDoneOff} style={css(v.mineDoneStyle)}>Fertig</button>
          </>
        )}
      </div>
    </>
  );
}
