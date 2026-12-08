import { css } from './css.mjs';

export function LeadNach({ v }) {
  return (
    <>
      <div style={css("display: flex; flex-direction: column; gap: 12px")}>
        <div role="group" aria-label="Höchster kontrollierter Griff" style={css("display: flex; align-items: center; gap: 6px; flex-wrap: nowrap")}>
          <button type="button" aria-label="5 Griffe weniger" onClick={v.holdM5} style={css(v.smallBtn)}>−5</button>
          <button type="button" aria-label="Griff verringern" onClick={v.holdMinus} style={css(v.bigBtn)}>−</button>
          <span style={css("flex: 0 0 auto; min-width: 72px; text-align: center; font: 600 36px/1 'IBM Plex Mono', monospace; color: #22383C")}>{v.holdShow}</span>
          <button type="button" aria-label="Griff erhöhen" onClick={v.holdPlus} style={css(v.bigBtn)}>+</button>
          <button type="button" aria-label="5 Griffe mehr" onClick={v.holdP5} style={css(v.smallBtn)}>+5</button>
        </div>
        <div style={css("display: flex; align-items: center; gap: 12px; flex-wrap: wrap")}>
          <button type="button" role="switch" aria-checked={v.plusOn} aria-label="Plus: kontrollierte Bewegung zum nächsten Griff" onClick={v.plusToggle} disabled={v.plusDisabled} style={css("display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 0 12px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; cursor: pointer; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C; touch-action: manipulation")}>
            <span style={css(v.trackStyle)}><span style={css(v.knobStyle)}></span></span>
            Plus (+) {v.plusText}
          </button>
          <button type="button" onClick={v.setTop} aria-pressed={v.isTop} style={css(v.topBtnStyle)}>Top (Umlenkung geclippt)</button>
        </div>
        {v.helpOpen && (
          <>
            <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Gewertet wird der letzte mit der Hand kontrollierte Griff; „+“ für die Bewegung Richtung nächster Griff. Top zählt erst mit dem Clippen der Umlenkung.</p>
          </>
        )}
        <button type="button" onClick={v.helpToggle} style={css("align-self: flex-start; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>{v.helpLabel}</button>
        {v.showTimeCorr && (
          <>
            <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap")}>
              <span id={v.timeId} style={css("font-size: 14px; line-height: 1.4; color: #1A1A1A")}>Kletterzeit <span style={css("color: #555555")}>(korrigierbar)</span></span>
              <div role="group" aria-labelledby={v.timeId} style={css("display: flex; align-items: center; gap: 4px")}>
                <button type="button" aria-label="Kletterzeit 10 Sekunden weniger" onClick={v.timeM10} style={css(v.timeBtn)}>−10</button>
                <button type="button" aria-label="Kletterzeit 1 Sekunde weniger" onClick={v.timeM1} style={css(v.timeBtn)}>−1</button>
                <span style={css("min-width: 64px; text-align: center; font: 600 20px 'IBM Plex Mono', monospace; color: #22383C")}>{v.timeShow}</span>
                <button type="button" aria-label="Kletterzeit 1 Sekunde mehr" onClick={v.timeP1} style={css(v.timeBtn)}>+1</button>
                <button type="button" aria-label="Kletterzeit 10 Sekunden mehr" onClick={v.timeP10} style={css(v.timeBtn)}>+10</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
