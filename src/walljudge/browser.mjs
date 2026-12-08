/* Alles, was den Browser braucht: Datei speichern, teilen, Kamera. Die Inhalte entstehen in core/. */
import { pdfBytes, pdfName } from './core/pdf.mjs';

export function pdfDownload(bytes, name, env) {
  const W = env || window, doc = W.document;
  const url = W.URL.createObjectURL(new W.Blob([bytes], { type: 'application/pdf' }));
  const a = doc.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener';
  doc.body.appendChild(a); a.click(); a.remove();
  W.setTimeout(() => W.URL.revokeObjectURL(url), 30000);
}

/* Jury-Protokoll senden (Teilen-Dialog des Geräts) oder speichern. Geht Senden nicht, wird gespeichert und das gemeldet. */
export async function pdfSend(S, share, env) {
  const W = env || window, nav = W.navigator;
  const s = S.st();
  try {
    const now = S.now();
    const bytes = pdfBytes(s, now), name = pdfName(s, now);
    if (share && typeof W.File !== 'undefined' && nav.canShare) {
      const file = new W.File([bytes], name, { type: 'application/pdf' });
      if (nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: name.replace(/\.pdf$/, '') });
        return S.upd({ pdfMsg: 'Gesendet: ' + name });
      }
    }
    pdfDownload(bytes, name, W);
    S.upd({ pdfMsg: (share ? 'Senden geht auf diesem Gerät nicht direkt – das PDF wurde gespeichert: ' : 'Gespeichert: ') + name });
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    S.upd({ pdfMsg: 'Das PDF ließ sich nicht erstellen: ' + (e && e.message ? e.message : String(e)) });
  }
}

