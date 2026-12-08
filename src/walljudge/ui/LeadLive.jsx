import { Fragment } from 'react';
import { css } from './css.mjs';

export function LeadLive({ v }) {
  return (
    <>
      <div style={css("display: flex; flex-direction: column; gap: 12px")}>
        <div style={css("display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 12px; padding: 8px 12px; border: 1px solid #D0D7E0; border-radius: 4px; background: #F5F7FA")}>
          <span style={css("display: flex; flex-direction: column; gap: 2px; min-width: 0")}>
            <span style={css("display: flex; align-items: center; gap: 8px; font: 600 14px 'IBM Plex Sans', sans-serif; color: #22383C")}><span aria-hidden="true" style={css(v.ll.dot)}></span>{v.ll.status}</span>
            <span style={css("font: 400 12px 'IBM Plex Mono', monospace; color: #555555")}>{v.ll.resultNote}</span>
          </span>
          <span aria-label={v.ll.resultAria} style={css("font: 600 40px/1 'IBM Plex Mono', monospace; color: #22383C; text-align: center")}>{v.ll.result}</span>
          <span style={css("display: flex; flex-direction: column; align-items: flex-end; gap: 2px")}><span style={css("font-size: 12px; color: #555555")}>{v.ll.clockLabel}</span><span role="timer" aria-label={v.ll.timeAria} style={css(v.ll.clockStyle)}>{v.ll.clock}</span></span>
        </div>
        {v.ll.isReady && (
          <>
            <button type="button" onClick={v.ll.start} style={css(v.ll.hugeStyle)}>Start – verlässt den Boden</button>
          </>
        )}
        {v.ll.isClimbing && (
          <>
            <button type="button" onClick={v.ll.holdNext} onPointerDown={v.ll.pressStart} onPointerUp={v.ll.pressEnd} onPointerLeave={v.ll.pressEnd} onPointerCancel={v.ll.pressEnd} onContextMenu={v.ll.noMenu} aria-describedby="lp-hint" style={css(v.ll.nextStyle)}>
              <span style={css("display: flex; flex-direction: column; align-items: center; gap: 4px")}>
                <span>{v.ll.nextLabel}</span>
                <span aria-hidden="true" style={css(v.ll.pressBar)}><span style={css(v.ll.pressFill)}></span></span>
              </span>
            </button>
            <p id="lp-hint" style={css("margin: 0; font-size: 12px; line-height: 1.4; color: #555555; text-align: center")}>{v.ll.pressHint}</p>
            <button type="button" onClick={v.ll.end} style={css(v.ll.endStyle)}>Versuch beendet</button>
            {v.ll.hasHint && (
              <>
                <p role="status" style={css("margin: 0; padding: 8px 12px; border: 1px solid #D0D7E0; border-radius: 4px; background: #F5F7FA; font-size: 14px; line-height: 1.55")}>{v.ll.hint}</p>
              </>
            )}
          </>
        )}
        {v.ll.isEnd && (
          <>
            <div role="group" aria-labelledby="end-h" style={css("display: flex; flex-direction: column; gap: 8px")}>
              {v.ll.hasHint && (
                <>
                  <p role="status" style={css("margin: 0; font-size: 14px; font-weight: 600; color: #8E3B2A")}>{v.ll.hint}</p>
                </>
              )}
              <p id="end-h" style={css("margin: 0; font: 600 20px/1.2 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; color: #22383C")}>Wie endete der Versuch?</p>
              {v.ll.choices.map((ch, i) => (
                <Fragment key={i}>
                  <button type="button" onClick={ch.pick} style={css(ch.style)}>
                    <span style={css("font: 600 28px/1 'IBM Plex Mono', monospace; min-width: 72px; text-align: left")}>{ch.code}</span>
                    <span style={css("display: flex; flex-direction: column; gap: 2px; text-align: left")}><span style={css("font: 500 16px/1.3 'IBM Plex Sans', sans-serif")}>{ch.text}</span><span style={css("font: 400 12px/1.4 'IBM Plex Sans', sans-serif; color: #555555")}>{ch.sub}</span></span>
                  </button>
                </Fragment>
              ))}
            </div>
          </>
        )}
        {v.ll.isDone && (
          <>
            <p role="status" style={css("display: flex; align-items: center; gap: 8px; margin: 0; padding: 12px; border: 2px solid #5FA38F; border-radius: 4px; background: #EEF6F3; font-size: 14px; line-height: 1.55")}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#22383C" strokeWidth="2"><path d="M3 9.5l4 4 8-9"></path></svg><span>Gespeichert: <strong>{v.ll.result}</strong>{v.savedTime}</span></p>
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
          </>
        )}
        {v.ll.canUndo && (
          <>
            <button type="button" onClick={v.ll.undo} style={css("align-self: flex-start; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #22383C; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>{v.ll.undoLabel}</button>
          </>
        )}
        <div style={css("display: flex; flex-direction: column; gap: 4px")}>
          <span id="log-h" style={css("font-size: 12px; font-weight: 500; color: #555555")}>Protokoll (neueste zuerst)</span>
          <ol aria-labelledby="log-h" style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border: 1px solid #D0D7E0; border-radius: 4px")}>
            {v.ll.log.map((lg, i) => (
              <Fragment key={i}>
                <li style={css(lg.style)}><span style={css("font-family: 'IBM Plex Mono', monospace; color: #555555; min-width: 48px")}>{lg.time}</span><span>{lg.text}</span></li>
              </Fragment>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
