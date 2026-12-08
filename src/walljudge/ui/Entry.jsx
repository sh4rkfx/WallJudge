import { Fragment } from 'react';
import { css } from './css.mjs';
import { MinePicker } from './MinePicker.jsx';
import { EntryMatrix } from './EntryMatrix.jsx';
import { Panel } from './Panel.jsx';

export function Entry({ v }) {
  return (
    <>
      <section aria-labelledby="eingabe-h" style={css(v.leftStyle)}>
        <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap")}>
          {v.showEH && (
            <>
              <h2 id="eingabe-h" style={css("margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 20px; line-height: 1.2; color: #22383C")}>Eingabe</h2>
            </>
          )}
        </div>
        {v.showMinePick && <MinePicker v={v} />}
        {v.noAth && (
          <>
            <div style={css("display: flex; flex-direction: column; gap: 8px; padding: 24px 16px; border: 1px dashed #7D8C99; border-radius: 4px; background: #F5F7FA")}>
              <p style={css("margin: 0; font-size: 16px; font-weight: 600; color: #22383C")}>Noch niemand eingetragen.</p>
              <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #1A1A1A")}>Athletinnen und Athleten legst du im Setup an – einmal pro Wettbewerb.</p>
              <button type="button" onClick={v.goSetup} style={css("align-self: flex-start; min-height: 44px; padding: 0 12px; margin-top: 8px; border: 0; border-radius: 4px; background: #4A6B70; color: #FFFFFF; font: 600 14px 'IBM Plex Sans', sans-serif; cursor: pointer")}>Zum Setup</button>
            </div>
          </>
        )}
        {v.isStack && (
          <>
            <div style={css("display: flex; flex-direction: column; gap: 8px")}>
              {v.rowsShown.map((a, i) => (
                <Fragment key={i}>
                  <div style={css("display: flex; flex-direction: column; gap: 8px; padding: 8px 12px 12px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(26,26,26,0.06)")}>
                    <div style={css("display: flex; align-items: center; gap: 8px")}>
                      <button type="button" aria-label={a.detailsLabel} aria-pressed={a.dSel} onClick={a.openDetails} style={css(a.nameStyle)}>
                        <span style={css("font-size: 16px; font-weight: 600; color: #1A1A1A; overflow: hidden; text-overflow: ellipsis; white-space: nowrap")}><span style={css(a.bibStyle)}>{a.bib}</span>{a.nm}</span>
                        <span style={css("font: 400 12px 'IBM Plex Mono', monospace; color: #555555")}>{a.sub}</span>
                      </button>
                      <span style={css("font: 600 20px 'IBM Plex Mono', monospace; color: #22383C")}>{a.total}</span>
                    </div>
                    <div style={css(a.cellsStyle)}>
                      {a.cells.map((c, j) => (
                        <Fragment key={j}>
                          <button type="button" aria-label={c.aria} aria-pressed={c.sel} onClick={c.pick} style={css(c.style)}>
                            <span style={css("font-size: 12px; opacity: 0.85")}>{c.head}</span>
                            <span style={css("font-size: 16px; font-weight: 600")}>{c.code}</span>
                            <span style={css("font-size: 12px")}>{c.pts}</span>
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </>
        )}
        {v.isSplit && <EntryMatrix v={v} />}
        {v.showPlaceholder && (
          <>
            <p style={css("margin: 0; padding: 16px; border: 1px dashed #7D8C99; border-radius: 4px; background: #F5F7FA; font-size: 14px; line-height: 1.55; color: #1A1A1A")}>Tippe auf ein Feld, um ein Ergebnis einzutragen. „Weiter“ springt in Rotationsreihenfolge: erst alle am selben Boulder, dann der nächste Boulder.</p>
          </>
        )}
        {v.hasSel && <Panel v={v} />}
        {v.showCloseBtn && (
          <>
            <div style={css("display: flex; flex-direction: column; gap: 6px; padding-top: 12px; border-top: 1px solid #D0D7E0")}>
              <button type="button" onClick={v.closeStart} style={css(v.primBtnStyle)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="1.5"><path d="M2 12c2-1 3-6 5-6s1 5 3 5 2-3 4-3"></path><path d="M2 14.5h12"></path></svg>Eingabe abschließen</button>
              <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.closeHint}</p>
            </div>
          </>
        )}
      </section>
    </>
  );
}
