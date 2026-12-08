import { Fragment } from 'react';
import { css } from './css.mjs';

export function Exchange({ v }) {
  return (
    <>
      <section aria-labelledby="x-h" style={css("display: flex; flex-direction: column; gap: 16px")}>
        <div style={css("display: flex; flex-direction: column; gap: 4px")}>
          <h2 id="x-h" style={css("margin: 0; font-family: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 24px; line-height: 1.2; color: #22383C")}>Austausch zwischen Geräten</h2>
          <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #555555")}>Setup und Ergebnisse per QR-Code oder WhatsApp weitergeben. Die Daten gehen an keinen Server.</p>
        </div>
        {v.hasCover && (
          <>
            <p style={css("margin: 0; padding: 8px 12px; border-radius: 4px; background: #F5F7FA; font: 500 14px 'IBM Plex Mono', monospace; line-height: 1.6; color: #1A1A1A")}>{v.coverText}</p>
          </>
        )}
        {v.hasInbox && (
          <>
            <div role="region" aria-labelledby="in-h" style={css("display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 2px solid #22383C; border-radius: 4px; background: #F5F7FA")}>
              <h3 id="in-h" style={css("margin: 0; font: 600 18px 'IBM Plex Sans', sans-serif; color: #22383C")}>{v.inTitle}</h3>
              {v.inLines.map((l, i) => (
                <Fragment key={i}>
                  <p style={css(l.style)}>{l.t}</p>
                </Fragment>
              ))}
              <div style={css("display: flex; gap: 8px; flex-wrap: wrap")}>
                <button type="button" onClick={v.inDrop} style={css(v.secBtnStyle)}>Verwerfen</button>
                {v.inOk && (
                  <>
                    <button type="button" onClick={v.inDo} style={css(v.primBtnStyle)}>{v.inApply}</button>
                  </>
                )}
              </div>
            </div>
          </>
        )}
        <div style={css(v.xGrid)}>
          {v.showTeilen && (
            <>
              <div style={css(v.xCard)}>
                <h3 style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>Teilen</h3>
                <div role="group" aria-label="Was teilen?" style={css("display: flex; align-self: flex-start; border: 1px solid #22383C; border-radius: 4px; overflow: hidden")}>
                  {v.xOutSwitch.map((o, i) => (
                    <Fragment key={i}>
                      <button type="button" aria-pressed={o.sel} onClick={o.pick} style={css(o.style)}>{o.label}</button>
                    </Fragment>
                  ))}
                </div>
                <p style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A")}>{v.outTitle}</p>
                <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #555555")}>{v.outText}</p>
                {v.outNeedName && (
                  <>
                    {v.nameAsk && (
                      <>
                        <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #1A1A1A")}>Von <span style={css("font-size: 12px; color: #555555")}>damit der Auswerter weiß, von wem die Werte sind</span>
                          <input type="text" value={v.signerVal} onChange={v.onSigner} onBlur={v.onSignerBlur} placeholder="Vor- und Nachname" autoComplete="name" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} />
                        </label>
                      </>
                    )}
                    {v.nameKnown && (
                      <>
                        <p style={css("display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; color: #1A1A1A")}><span style={css("color: #555555")}>Von:</span> <strong style={css("font-weight: 600")}>{v.signerShow}</strong><button type="button" onClick={v.nameEdit} style={css("min-height: 44px; padding: 0 4px; border: 0; background: transparent; color: #555555; font: 500 14px 'IBM Plex Sans', sans-serif; text-decoration: underline; cursor: pointer")}>Ändern</button></p>
                      </>
                    )}
                  </>
                )}
                {v.hasQr && (
                  <>
                    <svg role="img" aria-label={v.qrAria} viewBox={v.qrBox} style={css("display: block; width: 100%; max-width: 340px; align-self: center; background: #FFFFFF; border: 1px solid #D0D7E0; border-radius: 4px; shape-rendering: crispEdges")}><path d={v.qrPath} fill="#1A1A1A"></path></svg>
                  </>
                )}
                {v.hasQrWarn && (
                  <>
                    <p style={css("margin: 0; font-size: 14px; line-height: 1.5; color: #8A4B24")}>{v.qrInfo}</p>
                  </>
                )}
                <div style={css("display: flex; gap: 8px; flex-wrap: wrap")}>
                  <a href={v.waHref} target="_blank" rel="noopener" style={css(`${v.primBtnStyle}; text-decoration: none; flex: 1 1 200px`)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="1.5"><path d="M2.5 13.5l.9-2.6A5.5 5.5 0 1 1 5.6 13z"></path></svg>Per WhatsApp senden</a>
                  <button type="button" onClick={v.copyLink} style={css(`${v.secBtnStyle}; flex: 0 1 auto`)}>Link kopieren</button>
                </div>
                {v.hasOutMsg && (
                  <>
                    <p role="status" style={css("margin: 0; font-size: 14px; color: #1A1A1A")}>{v.outMsg}</p>
                  </>
                )}
              </div>
            </>
          )}
          <div style={css(v.xCardIn)}>
            <h3 style={css("margin: 0; font: 600 16px 'IBM Plex Sans', sans-serif; color: #22383C")}>Einlesen</h3>
            <p style={css("margin: 0; font-size: 14px; line-height: 1.55; color: #555555")}>Für die Auswertung: QR-Codes der anderen Geräte scannen oder einen WhatsApp-Link antippen bzw. hier einfügen.</p>
            <button type="button" onClick={v.scanStart} style={css(v.primBtnStyle)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="1.5"><path d="M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3M5 8h6"></path></svg>Mit Kamera scannen</button>
            <label style={css("display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #1A1A1A")}>Link einfügen
              <input type="text" value="" onChange={v.onPaste} placeholder="https://johannesvollmer.de/walljudge#w=…" autoComplete="off" style={css("width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; border: 1px solid #7D8C99; border-radius: 4px; font: 400 16px 'IBM Plex Sans', sans-serif; color: #1A1A1A; background: #FFFFFF")} />
            </label>
            {v.hasXMsg && (
              <>
                <p role="status" style={css("margin: 0; font-size: 14px; line-height: 1.5; color: #1A1A1A")}>{v.xMsg}</p>
              </>
            )}
            {v.hasRecv && (
              <>
                <ul aria-label="Eingelesen" style={css("list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px")}>
                  {v.recvList.map((r, i) => (
                    <Fragment key={i}>
                      <li style={css("padding: 8px 12px; border: 1px solid #D0D7E0; border-radius: 4px; font-size: 14px; color: #1A1A1A")}>{r.t}</li>
                    </Fragment>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
