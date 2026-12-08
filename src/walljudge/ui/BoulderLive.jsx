import { css } from './css.mjs';

export function BoulderLive({ v }) {
  return (
    <>
      <div style={css("display: flex; flex-direction: column; gap: 12px")}>
        <div style={css(`display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 10px 12px; border-radius: 4px; ${v.bTimerBox}`)}>
          <span style={css("display: flex; flex-direction: column; gap: 2px")}><span style={css("font-size: 12px; color: #555555")}>{v.bClockLabel}</span><span role="timer" aria-label={v.bClockAria} style={css(`font: 600 28px/1 'IBM Plex Mono', monospace; color: ${v.bClockColor}`)}>{v.bClock}</span></span>
          {v.bCanStart && (
            <>
              <button type="button" onClick={v.bStart} style={css("min-height: 48px; padding: 0 16px; border: 2px solid #22383C; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 600 15px 'IBM Plex Sans', sans-serif; cursor: pointer")}>Zeit starten</button>
            </>
          )}
          {v.bCanReset && (
            <>
              <button type="button" onClick={v.bReset} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Zeit zurücksetzen</button>
            </>
          )}
        </div>
        {v.bOver && (
          <>
            <p role="status" style={css("margin: 0; padding: 10px 12px; border: 2px solid #C97B4A; border-radius: 4px; background: #FBF3EE; font-size: 14px; line-height: 1.5; color: #1A1A1A")}><strong>Zeit abgelaufen.</strong> Kein neuer Versuch mehr – Zone oder Top im laufenden Versuch kannst du noch eintragen.</p>
          </>
        )}
        <div style={css("display: flex; align-items: baseline; gap: 12px")}>
          <span style={css("font: 600 40px/1 'IBM Plex Mono', monospace; color: #22383C")}>{v.liveAtt}</span>
          <span style={css("font-size: 14px; color: #1A1A1A")}>{v.liveAttLabel}</span>
        </div>
        <div style={css(v.liveGridStyle)}>
          <button type="button" onClick={v.liveNew} aria-disabled={v.liveNewDis} style={css(v.liveNewStyle)}>Neuer Versuch</button>
          <button type="button" onClick={v.liveZone} aria-disabled={v.liveZoneDis} style={css(v.liveZoneStyle)}>Zone gehalten</button>
          <button type="button" onClick={v.liveTop} aria-disabled={v.liveTopDis} style={css(v.liveTopStyle)}>Top</button>
        </div>
        <button type="button" onClick={v.liveUndo} style={css("align-self: flex-start; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Letzten Versuch zurücknehmen</button>
        {v.helpOpen && (
          <>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Wie auf der Wertungskarte: Bei jedem Start „Neuer Versuch“, dann Zone oder Top im laufenden Versuch markieren.</p>
          </>
        )}
        <button type="button" onClick={v.helpToggle} style={css("align-self: flex-start; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>{v.helpLabel}</button>
      </div>
    </>
  );
}
