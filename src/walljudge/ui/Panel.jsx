import { Fragment } from 'react';
import { css } from './css.mjs';
import { BoulderNach } from './BoulderNach.jsx';
import { BoulderLive } from './BoulderLive.jsx';
import { LeadLive } from './LeadLive.jsx';
import { LeadNach } from './LeadNach.jsx';

export function Panel({ v }) {
  return (
    <>
      <div role="region" aria-label={v.pAria} style={css(v.panelStyle)}>
        <div style={css("display: flex; align-items: flex-start; justify-content: space-between; gap: 12px")}>
          <div style={css("display: flex; flex-direction: column; gap: 2px; min-width: 0")}>
            <p style={css("margin: 0; font: 600 20px/1.2 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; color: #22383C")}>{v.pTitle}</p>
            <p style={css("margin: 0; font: 500 14px 'IBM Plex Mono', monospace; color: #1A1A1A")}>{v.pResult}</p>
          </div>
          <button type="button" onClick={v.close} style={css("flex: none; min-height: 44px; padding: 0 14px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 600 14px 'IBM Plex Sans', sans-serif; cursor: pointer; touch-action: manipulation")}>Fertig</button>
        </div>
        {v.pDns && (
          <>
            <div role="status" style={css("display: flex; flex-direction: column; gap: 8px; padding: 12px; border: 1px dashed #22383C; border-radius: 4px; background: #F5F7FA")}>
              <p style={css("margin: 0; font-size: 14px; line-height: 1.55")}><strong>Nicht angetreten (DNS).</strong> Wird nicht gewertet und ohne Platz geführt.</p>
              <button type="button" onClick={v.dnsToggle} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #22383C; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer; align-self: flex-start")}>Doch angetreten</button>
            </div>
          </>
        )}
        {v.pIsB && (
          <>
            {v.pNa && (
              <>
                <div role="status" style={css("display: flex; flex-direction: column; gap: 8px; padding: 12px; border: 1px dashed #22383C; border-radius: 4px; background: #F5F7FA")}>
                  <p style={css("margin: 0; font-size: 14px; line-height: 1.55")}><strong>Kein Versuch an diesem Boulder.</strong> Zählt 0 Punkte.</p>
                  <button type="button" onClick={v.naToggle} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #22383C; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer; align-self: flex-start")}>Doch versucht – Ergebnis eintragen</button>
                </div>
              </>
            )}
            {v.pNotNa && (
              <>
                <div role="group" aria-label="Eingabeart" style={css("display: flex; border: 1px solid #22383C; border-radius: 4px; overflow: hidden; align-self: flex-start")}>
                  {v.modeSwitch.map((m, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={m.sel} onClick={m.pick} style={css(m.style)}>{m.label}</button>
                    </Fragment>
                  ))}
                </div>
                {v.modeN && <BoulderNach v={v} />}
                {v.modeLive && <BoulderLive v={v} />}
                {v.hasBlocked && (
                  <>
                    <div role="alert" style={css("display: flex; gap: 8px; padding: 12px; border: 1px solid #8E3B2A; border-radius: 4px; background: #FBF1EE; color: #8E3B2A; font-size: 14px; line-height: 1.55")}>
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#8E3B2A" strokeWidth="1.5" style={css("flex: none; margin-top: 2px")}><path d="M9 2l7.5 13h-15z"></path><path d="M9 7v4"></path><path d="M9 13v0.5"></path></svg>
                      <span><strong>Nicht möglich.</strong> {v.blocked}</span>
                    </div>
                  </>
                )}
                <button type="button" onClick={v.naToggle} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #22383C; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer; align-self: flex-start; color: #555555")}>Kein Versuch</button>
              </>
            )}
          </>
        )}
        {v.pIsL && (
          <>
            <div role="group" aria-label="Eingabeart" style={css("display: flex; border: 1px solid #22383C; border-radius: 4px; overflow: hidden; align-self: flex-start")}>
              {v.modeSwitch.map((m, i) => (
                <Fragment key={i}>
                  <button type="button" aria-pressed={m.sel} onClick={m.pick} style={css(m.style)}>{m.label}</button>
                </Fragment>
              ))}
            </div>
            {v.leadLive && <LeadLive v={v} />}
            {v.leadN && <LeadNach v={v} />}
          </>
        )}
        {v.pIsD && (
          <>
            <button type="button" role="switch" aria-checked={v.dStarted} onClick={v.dnsToggle} style={css("display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 4px; border: 0; background: transparent; cursor: pointer; font: 500 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; align-self: flex-start")}>
              <span style={css(v.dTrack)}><span style={css(v.dKnob)}></span></span>{v.dStartText}
            </button>
            <p style={css("margin: 0; font-size: 12px; color: #555555")}>Name und Vorrunde änderst du im Setup.</p>
          </>
        )}
        {v.noteShow && (
          <>
            <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 500; color: #1A1A1A")}>Notiz für die Jury <span style={css("font-weight: 400; font-size: 12px; color: #555555")}>optional – erscheint unter der Rangliste und im Jury-Protokoll</span>
              <textarea value={v.noteVal} onChange={v.onNote} rows={2} placeholder="z. B. Griff 19 spät geclippt – mit JP klären" style={css("min-height: 64px; padding: 10px 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px/1.4 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF; resize: vertical")}></textarea>
            </label>
          </>
        )}
        {v.noteHidden && (
          <>
            <button type="button" onClick={v.noteAdd} style={css("align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #22383C; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><path d="M8 3v10M3 8h10"></path></svg>Notiz für die Jury hinzufügen</button>
          </>
        )}
        <div style={css("display: flex; gap: 8px; padding-top: 4px")}>
          <button type="button" onClick={v.navPrev} aria-label={v.navPrevAria} style={css(v.navBtnStyle)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><path d="M10 3L5 8l5 5"></path></svg>Zurück</button>
          <button type="button" onClick={v.navNext} aria-label={v.navNextAria} style={css(`${v.navNextStyle}; white-space: nowrap`)}>Weiter<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="1.5"><path d="M6 3l5 5-5 5"></path></svg></button>
        </div>
      </div>
    </>
  );
}
