import { Fragment } from 'react';
import { css } from './css.mjs';

export function Ranking({ v }) {
  return (
    <>
      <section aria-labelledby="rang-h" style={css("display: flex; flex-direction: column; gap: 12px")}>
        <div style={css("display: flex; align-items: baseline; justify-content: space-between; gap: 8px")}>
          <h2 id="rang-h" style={css("margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 20px; line-height: 1.2; color: #22383C")}>Rangliste</h2>
        </div>
        {v.partial && (
          <>
            <p role="note" style={css("margin: 0; padding: 10px 12px; border: 1px dashed #22383C; border-radius: 4px; background: #F5F7FA; font-size: 14px; line-height: 1.5; color: #1A1A1A")}>{v.partialText}</p>
          </>
        )}
        {v.noAth && (
          <>
            <p style={css("margin: 0; padding: 24px 16px; border: 1px dashed #7D8C99; border-radius: 4px; background: #F5F7FA; font-size: 14px; line-height: 1.55")}>Die Rangliste erscheint, sobald jemand eingetragen ist.</p>
          </>
        )}
        <ol style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px")}>
          {v.ranking.map((r, i) => (
            <Fragment key={i}>
              <li style={css(r.liStyle)}>
                <div style={css("display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 60px; padding: 8px 12px; box-sizing: border-box; font-family: 'IBM Plex Sans', sans-serif; color: #1A1A1A")}>
                  <span style={css("font: 600 20px 'IBM Plex Mono', monospace; color: #22383C")}>{r.placeLabel}</span>
                  <span style={css("display: flex; flex-direction: column; gap: 2px; min-width: 0")}>
                    <span style={css("font-size: 16px; font-weight: 600; overflow-wrap: anywhere")}><span style={css(r.bibStyle)}>{r.bib}</span>{r.name}</span>
                    <span style={css("font: 400 12px 'IBM Plex Mono', monospace; color: #555555")}>{r.sub}</span>
                  </span>
                  <span style={css("text-align: right; font: 600 20px 'IBM Plex Mono', monospace; color: #22383C")}>{r.value}</span>
                </div>
                {r.tieShow && (
                  <>
                    <div style={css("display: flex; flex-direction: column; gap: 6px; padding: 0 12px 10px 60px")}>
                      <span style={css("align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border: 1px solid #22383C; border-radius: 2px; font: 600 12px 'IBM Plex Sans', sans-serif; color: #22383C")}><span aria-hidden="true" style={css("font-family: 'IBM Plex Mono', monospace")}>=</span>{r.tieText}</span>
                    </div>
                  </>
                )}
              </li>
            </Fragment>
          ))}
        </ol>
        {v.hasNotes && (
          <>
            <section aria-labelledby="notes-h" style={css("display: flex; flex-direction: column; gap: 8px; padding: 12px; border: 1px solid #22383C; border-radius: 4px; background: #F5F7FA")}>
              <p id="notes-h" style={css("display: flex; align-items: center; gap: 8px; margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><path d="M3 2h7l3 3v9H3z"></path><path d="M5 7h6M5 10h6"></path></svg>{v.notesTitle}</p>
              {v.notes.map((n, i) => (
                <Fragment key={i}>
                  <button type="button" onClick={n.open} style={css("display: flex; flex-direction: column; gap: 2px; min-height: 44px; padding: 8px 10px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; text-align: left; cursor: pointer; font-family: 'IBM Plex Sans', sans-serif; color: #1A1A1A; touch-action: manipulation")}>
                    <span style={css("font-size: 14px; font-weight: 600")}>{n.nm} <span style={css("font: 400 12px 'IBM Plex Mono', monospace; color: #555555")}>{n.meta}</span></span>
                    <span style={css("font-size: 14px; line-height: 1.5; white-space: pre-wrap")}>{n.text}</span>
                  </button>
                </Fragment>
              ))}
            </section>
          </>
        )}
        {v.isB && (
          <>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.tieRuleB}</p>
          </>
        )}
        {v.isL && (
          <>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.tieRuleL}</p>
          </>
        )}
      </section>
    </>
  );
}
