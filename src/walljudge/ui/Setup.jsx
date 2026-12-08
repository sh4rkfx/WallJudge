import { Fragment } from 'react';
import { css } from './css.mjs';
import { ResetAsk } from './ResetAsk.jsx';

export function Setup({ v }) {
  return (
    <>
      <section aria-labelledby="setup-h" style={css(v.setupStyle)}>
        <div style={css("display: flex; flex-direction: column; gap: 4px")}>
          <h2 id="setup-h" style={css("margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 20px; line-height: 1.2; color: #22383C")}>Setup</h2>
          <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #555555")}>Einmal pro Wettbewerb einstellen. Änderungen wirken sofort auf die Wertung.</p>
        </div>
        {v.showStart && (
          <>
            <div style={css("display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 2px solid #22383C; border-radius: 4px; background: #F5F7FA")}>
              <p style={css("margin: 0; font: 600 18px 'IBM Plex Sans', sans-serif; color: #22383C")}>Wie fängst du an?</p>
              <button type="button" onClick={v.startOwn} style={css(v.primBtnStyle)}>Wettbewerb anlegen</button>
              <p style={css("margin: 0; font-size: 13px; line-height: 1.5; color: #555555")}>Als Jurypräsident oder wenn du allein wertest: Athleten, Runde und Boulder hier eintragen.</p>
              <button type="button" onClick={v.startJoin} style={css(v.secBtnStyle)}>Setup vom Jurypräsidenten übernehmen</button>
              <p style={css("margin: 0; font-size: 13px; line-height: 1.5; color: #555555")}>Als Schiedsrichter: QR-Code scannen oder den WhatsApp-Link öffnen.</p>
            </div>
          </>
        )}
        {v.showSetupForm && (
          <>
            <div style={css("display: flex; flex-direction: column; gap: 16px; padding: 16px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
              <h3 style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>Wettbewerb</h3>
              <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #1A1A1A")}>Titel <span style={css("font-size: 12px; color: #555555")}>optional – die Disziplin wird automatisch angehängt</span>
                <input type="text" value={v.titleVal} onChange={v.onTitle} placeholder="z. B. West Cup" autoComplete="off" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} />
              </label>
              <div style={css("display: flex; flex-direction: column; gap: 6px")}>
                <span id="disc-l" style={css("font-size: 14px; color: #1A1A1A")}>Disziplin</span>
                <div role="group" aria-labelledby="disc-l" style={css("display: flex; align-self: flex-start; border: 1px solid #22383C; border-radius: 4px; overflow: hidden")}>
                  {v.discSwitch.map((d, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={d.sel} onClick={d.pick} style={css(d.style)}>{d.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div style={css("display: flex; flex-direction: column; gap: 6px")}>
                <span id="age-l" style={css("font-size: 14px; color: #1A1A1A")}>Altersklasse <span style={css("font-size: 12px; color: #555555")}>optional</span></span>
                <div role="group" aria-labelledby="age-l" style={css("display: flex; flex-wrap: wrap; gap: 6px")}>
                  {v.ageChips.map((c, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={c.sel} onClick={c.pick} style={css(c.style)}>{c.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div style={css("display: flex; flex-direction: column; gap: 6px")}>
                <span id="sex-l" style={css("font-size: 14px; color: #1A1A1A")}>Geschlecht <span style={css("font-size: 12px; color: #555555")}>optional</span></span>
                <div role="group" aria-labelledby="sex-l" style={css("display: flex; align-self: flex-start; border: 1px solid #22383C; border-radius: 4px; overflow: hidden")}>
                  {v.sexSwitch.map((g, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={g.sel} onClick={g.pick} style={css(g.style)}>{g.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <p style={css("margin: 0; font-size: 12px; color: #555555")}>Erneut tippen hebt die Auswahl auf.</p>
              <p style={css("margin: 0; padding: 8px 12px; border-radius: 4px; background: #F5F7FA; font-size: 14px; color: #1A1A1A")}><span style={css("color: #555555")}>Titel im Jury-Protokoll:</span> <strong style={css("font-weight: 600; color: #22383C")}>{v.fullTitle}</strong></p>
            </div>
            <div style={css("display: flex; flex-direction: column; gap: 16px; padding: 16px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
              <h3 id="round-l" style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>Runde</h3>
              <div style={css("display: flex; flex-direction: column; gap: 6px")}>
                <div role="group" aria-labelledby="round-l" style={css("display: flex; align-self: flex-start; flex-wrap: wrap; border: 1px solid #22383C; border-radius: 4px; overflow: hidden")}>
                  {v.roundSwitch.map((r, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={r.sel} onClick={r.pick} style={css(r.style)}>{r.label}</button>
                    </Fragment>
                  ))}
                </div>
                <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.roundHint}</p>
              </div>
              {v.isB && (
                <>
                  <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap")}>
                    <span id="nb-l" style={css("font-size: 14px; color: #1A1A1A")}>Boulder in dieser Runde</span>
                    <div role="group" aria-labelledby="nb-l" style={css("display: flex; align-items: center; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
                      <button type="button" aria-label="Weniger Boulder" onClick={v.nbMinus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>−</button>
                      <span aria-live="polite" style={css("min-width: 32px; text-align: center; font: 600 16px 'IBM Plex Mono', monospace")}>{v.nbShow}</span>
                      <button type="button" aria-label="Mehr Boulder" onClick={v.nbPlus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>+</button>
                    </div>
                  </div>
                  <div style={css("display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap")}>
                    <span id="limb-l" style={css("font-size: 14px; color: #1A1A1A")}>Zeit je Boulder</span>
                    <div role="group" aria-labelledby="limb-l" style={css("display: flex; align-items: center; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
                      <button type="button" aria-label="Zeit je Boulder um 30 Sekunden verkürzen" onClick={v.limBMinus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>−</button>
                      <span aria-live="polite" style={css("min-width: 48px; text-align: center; font: 600 16px 'IBM Plex Mono', monospace")}>{v.limBShow}</span>
                      <button type="button" aria-label="Zeit je Boulder um 30 Sekunden verlängern" onClick={v.limBPlus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>+</button>
                    </div>
                  </div>
                  <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.timeHint}</p>
                </>
              )}
              {v.isL && (
                <>
                  <div style={css("display: flex; align-items: center; gap: 16px; flex-wrap: wrap; align-items: center")}>
                    <div style={css("display: flex; align-items: center; gap: 8px")}>
                      <span id="r-l" style={css("font-size: 14px; color: #1A1A1A")}>Nummerierte Griffe</span>
                      <div role="group" aria-labelledby="r-l" style={css("display: flex; align-items: center; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
                        <button type="button" aria-label="Griffzahl der Route verringern" onClick={v.rMinus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>−</button>
                        <span style={css("min-width: 32px; text-align: center; font: 600 16px 'IBM Plex Mono', monospace")}>{v.R}</span>
                        <button type="button" aria-label="Griffzahl der Route erhöhen" onClick={v.rPlus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>+</button>
                      </div>
                    </div>
                    <div style={css("display: flex; align-items: center; gap: 8px")}>
                      <span id="lim-l" style={css("font-size: 14px; color: #1A1A1A")}>Kletterzeit je Route</span>
                      <div role="group" aria-labelledby="lim-l" style={css("display: flex; align-items: center; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
                        <button type="button" aria-label="Kletterzeit um 30 Sekunden verkürzen" onClick={v.limMinus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>−</button>
                        <span style={css("min-width: 48px; text-align: center; font: 600 16px 'IBM Plex Mono', monospace")}>{v.limShow}</span>
                        <button type="button" aria-label="Kletterzeit um 30 Sekunden verlängern" onClick={v.limPlus} style={css("width: 44px; height: 44px; border: 0; background: transparent; color: #22383C; font: 500 22px/1 'IBM Plex Mono', monospace; cursor: pointer; touch-action: manipulation")}>+</button>
                      </div>
                    </div>
                  </div>
                  <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>{v.timeHint}</p>
                </>
              )}
            </div>
            <div style={css("display: flex; flex-direction: column; gap: 16px; padding: 16px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF")}>
              <h3 style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>{v.setupTitle}</h3>
              {v.noAth && (
                <>
                  <div style={css("display: flex; flex-direction: column; gap: 8px; padding: 16px; border: 1px dashed #7D8C99; border-radius: 4px; background: #F5F7FA")}>
                    <p style={css("margin: 0; font-size: 14px; line-height: 1.55")}>Noch niemand eingetragen. Füge unten die Athletinnen und Athleten hinzu.</p>
                  </div>
                </>
              )}
              {v.hasAth && (
                <>
                  <div aria-hidden="true" style={css("display: flex; gap: 6px; font-size: 12px; color: #555555")}><span style={css("flex: 0 0 64px")}>Start-Nr.</span><span style={css("flex: 1 1 auto")}>Name</span>
                    {v.showPrevCol && (
                      <>
                        <span style={css("flex: 0 0 64px; text-align: center")}>Vorrunde</span>
                      </>
                    )}
                    <span style={css("flex: 0 0 44px")}></span></div>
                </>
              )}
              <ol style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column")}>
                {v.setupRows.map((a, i) => (
                  <Fragment key={i}>
                    <li style={css(a.liStyle)}>
                      <label style={css("flex: 0 0 64px")}><span style={css("position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)")}>{a.bibLabel}</span><input type="text" inputMode="numeric" value={a.bibVal} placeholder="Nr." onChange={a.onBib} maxLength={6} autoComplete="off" aria-invalid={a.bibDup} style={css(a.bibInput)} /></label>
                      <label style={css("flex: 1 1 auto; min-width: 0")}><span style={css("position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)")}>{a.nameLabel}</span><input type="text" value={a.name} placeholder={a.placeholder} onChange={a.onName} autoComplete="off" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 10px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} /></label>
                      {a.showPrev && (
                        <>
                          <label style={css("flex: 0 0 64px")}><span style={css("position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)")}>{a.prevLabel}</span><input type="text" inputMode="numeric" value={a.prevVal} placeholder="–" onChange={a.onPrev} maxLength={3} autoComplete="off" style={css("width: 64px; box-sizing: border-box; height: 48px; padding: 0 6px; border: 1px solid #7D8C99; border-radius: 4px; text-align: center; font: 500 16px 'IBM Plex Mono', monospace; color: #1A1A1A; background: #FFFFFF")} /></label>
                        </>
                      )}
                      <button type="button" aria-label={a.removeLabel} onClick={a.remove} style={css("flex: 0 0 44px; width: 44px; height: 48px; border: 1px solid #D0D7E0; border-radius: 4px; background: #FFFFFF; cursor: pointer; display: flex; align-items: center; justify-content: center")}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#555555" strokeWidth="1.5"><path d="M3 4h10M6 4V2.5h4V4M4.5 4l.7 9.5h5.6l.7-9.5"></path></svg></button>
                    </li>
                  </Fragment>
                ))}
              </ol>
              {v.hasBibWarn && (
                <>
                  <p role="alert" style={css("margin: 0; font-size: 14px; line-height: 1.5; color: #8A4B24")}>{v.bibWarn}</p>
                </>
              )}
              <div style={css("display: flex; gap: 12px; flex-wrap: wrap; align-items: center")}>
                <button type="button" onClick={v.addAthlete} style={css("display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 16px; border: 1px solid #22383C; border-radius: 4px; background: #FFFFFF; color: #22383C; font: 600 16px 'IBM Plex Sans', sans-serif; cursor: pointer; touch-action: manipulation")}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#22383C" strokeWidth="1.5"><path d="M8 2v12M2 8h12"></path></svg>Athlet hinzufügen</button>
              </div>
              <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Namen als „Vorname Nachname“ eingeben – angezeigt wird NACHNAME Vorname. Mehrteilige Nachnamen mit Komma: „García López, María“. Wer nicht antritt, markierst du am Wettkampftag in der Eingabe.</p>
            </div>
            <button type="button" onClick={v.goEingabe} style={css("align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; min-height: 52px; padding: 0 20px; border: 0; border-radius: 4px; background: #4A6B70; color: #FFFFFF; font: 600 16px 'IBM Plex Sans', sans-serif; cursor: pointer; touch-action: manipulation")}>Fertig – zur Eingabe<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="1.5"><path d="M6 3l5 5-5 5"></path></svg></button>
            <div style={css("display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid #D0D7E0")}>
              <p style={css("margin: 0; font-size: 12px; line-height: 1.55; color: #555555")}>Alles wird automatisch gespeichert – nur auf diesem Gerät.</p>
              {v.resetIdleShow && (
                <>
                  <button type="button" onClick={v.resetStart} style={css(`${v.secBtnStyle}; align-self: flex-start`)}>Neuen Wettbewerb beginnen</button>
                </>
              )}
              {v.resetAsk && <ResetAsk v={v} />}
            </div>
          </>
        )}
      </section>
    </>
  );
}
