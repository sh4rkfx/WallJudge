import { Fragment } from 'react';
import { css } from './css.mjs';

export function BoulderNach({ v }) {
  return (
    <>
      <div style={css("display: flex; flex-direction: column; gap: 6px")}>
        <span id="zc-l" style={css("font-size: 14px; font-weight: 500; color: #1A1A1A")}>Zone im Versuch</span>
        <div role="group" aria-labelledby="zc-l" style={css(v.chipGroupStyle)}>
          {v.zChips.map((c, i) => (
            <Fragment key={i}>
              <button type="button" aria-label={c.aria} aria-pressed={c.sel} aria-disabled={c.dis} onClick={c.pick} style={css(c.style)}>{c.label}</button>
            </Fragment>
          ))}
        </div>
      </div>
      <div style={css("display: flex; flex-direction: column; gap: 6px")}>
        <span id="tc-l" style={css("font-size: 14px; font-weight: 500; color: #1A1A1A")}>Top im Versuch</span>
        <div role="group" aria-labelledby="tc-l" style={css(v.chipGroupStyle)}>
          {v.tChips.map((c, i) => (
            <Fragment key={i}>
              <button type="button" aria-label={c.aria} aria-pressed={c.sel} aria-disabled={c.dis} onClick={c.pick} style={css(c.style)}>{c.label}</button>
            </Fragment>
          ))}
        </div>
      </div>
      {v.helpOpen && (
        <>
          <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>„–“ = nicht erreicht. Durchgestrichene Felder sind nach den Regeln nicht möglich. „10+“ zählt bei jedem Tippen eins weiter.</p>
        </>
      )}
      <button type="button" onClick={v.helpToggle} style={css("align-self: flex-start; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>{v.helpLabel}</button>
    </>
  );
}
