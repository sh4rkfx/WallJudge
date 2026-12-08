import { Fragment } from 'react';
import { css } from './css.mjs';

export function EntryMatrix({ v }) {
  return (
    <>
      <div style={css("display: flex; flex-direction: column; gap: 6px")}>
        {v.showMHead && (
          <>
            <div aria-hidden="true" style={css(v.mRowStyle)}>
              {v.mHead.map((h, i) => (
                <Fragment key={i}>
                  <span style={css(h.style)}>{h.label}</span>
                </Fragment>
              ))}
            </div>
          </>
        )}
        {v.rowsShown.map((a, i) => (
          <Fragment key={i}>
            <div style={css(v.mRowStyle)}>
              <button type="button" aria-label={a.detailsLabel} aria-pressed={a.dSel} onClick={a.openDetails} style={css(a.nameStyle)}>
                <span style={css("font-size: 16px; font-weight: 600; color: #1A1A1A; overflow: hidden; text-overflow: ellipsis; white-space: nowrap")}><span style={css(a.bibStyle)}>{a.bib}</span>{a.nm}</span>
                <span style={css("font: 400 12px 'IBM Plex Mono', monospace; color: #555555")}>{a.sub}</span>
              </button>
              {a.cells.map((c, j) => (
                <Fragment key={j}>
                  <button type="button" aria-label={c.aria} aria-pressed={c.sel} onClick={c.pick} style={css(c.style)}>
                    <span style={css("font-size: 16px; font-weight: 600")}>{c.code}</span>
                    <span style={css("font-size: 12px")}>{c.pts}</span>
                  </button>
                </Fragment>
              ))}
              {a.extra.map((x, j) => (
                <Fragment key={j}>
                  <span style={css(x.style)}>{x.label}</span>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
