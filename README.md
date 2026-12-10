# WallJudge

Wertungs-App für Kletterwettkämpfe (Boulder und Lead, Regeln von World Climbing 2026) unter `/walljudge`.
Schiedsrichter tragen am Wettkampftag Ergebnisse ein, unterschreiben und senden ein Jury-Protokoll als PDF.

Die App ist eine Portierung des Prototyps aus `docs/walljudge-handoff/` (Auftrag: `docs/walljudge-handoff/PROMPT.md`). Verhalten, Texte und Regeln stammen von dort.

- **Kein Login, kein Server.** Alles läuft im Browser; gespeichert wird nur im `localStorage` des Geräts (Schlüssel `walljudge-v1`).
- **Keine fremden Hosts.** IBM Plex wird mit dem Projekt ausgeliefert (`@fontsource`), es gibt keine CDN-Skripte und keine Analytics.
- **Wertung als reine Funktionen** in `src/walljudge/core/` – ohne DOM, ohne `window`, ohne Uhr.
- **QR-Code und PDF ohne Bibliothek** (`core/qr.mjs`, `core/pdf.mjs`).

## Stand

Version und Umfang stehen im [CHANGELOG](CHANGELOG.md). Jede User Story hat eine eigene Version. Nach dem Merge auf `main` wird die oberste Version im Changelog automatisch zu Tag und GitHub-Release (`.github/workflows/release.yml`). Jeder Pull Request und jeder Push auf `main` wird von GitHub Actions geprüft (`.github/workflows/ci.yml`): Lint, Tests, Produktions-Build und – sobald vorhanden – die Browser-Tests.

| Version | Story | Inhalt |
|---|---|---|
| 0.0.1 | #26 | Automatische Prüfung (CI) |
| 0.1.0 | #2 | Wertung als reine Funktionen (Boulder, Lead, Ranglisten, Namen, Titel) |
| 0.2.0 | #3 | Seite `/walljudge`, Setup, automatisches Speichern |
| 0.3.0 | #4 | Boulder nachtragen, Rangliste |
| 0.4.0 | #5 | Boulder live mit Zeit je Boulder |
| 0.5.0 | #6 | Lead: Nachtragen und Live-Protokoll |
| 0.6.0 | #7 | Abschluss, Prüfliste, Unterschrift |
| 0.7.0 | #8 | Jury-Protokoll als PDF |
| 0.8.0 | #9 | Eigene Boulder je Gerät, Teil-Protokoll |
| 0.9.0 | #10 | Austausch per QR-Code und Link |
| 0.10.0 | #11 | Layouts für Handy, Tablet und Desktop |
| 0.11.0 | #12 | Logo, Metadaten, Weiterleitung von `/wertung` |
| 0.12.0 | #13 | Tastaturbedienung und Screenreader |
| 0.13.0 | – | Statischer Export für den Einbau in johannesvollmer.de |
| 0.14.0 | #29 | GitHub Pages |
| 0.15.0 | #32 | Links und Jury-Protokoll auf GitHub Pages |

## Entwickeln

```
npm install
npm run dev        # http://localhost:3000/walljudge
npm test           # Unit- und Oberflächentests (Vitest)
npm run test:e2e   # Browser-Tests gegen den Produktions-Build (Playwright)
npm run lint
npm run build
```

Voraussetzung: Node.js 22. Die Browser-Tests brauchen einen Chromium für Playwright (`npx playwright install chromium`).
Next.js sendet beim Bauen anonyme Telemetrie an Vercel; mit `NEXT_TELEMETRY_DISABLED=1` ist sie aus. Die ausgelieferte Seite ist davon nicht betroffen.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/walljudge/core/scoring.mjs` | Punkte, Gleichstand, Plätze (`sB`, `ev`, `cmpD`, `rank`) |
| `src/walljudge/core/format.mjs` | Anzeige von Punkten, Zeiten, Namen und Titeln |
| `src/walljudge/core/model.mjs` | Athlet, leerer Wettbewerb, Speicherformat |
| `src/walljudge/core/pdf.mjs` | Jury-Protokoll (`pdfBytes`, `pdfName`) |
| `src/walljudge/core/exchange.mjs` | Kodierung für den Austausch (`pack`, `unpack`, `parseIn`, `applyIn`) |
| `src/walljudge/core/qr.mjs` | QR-Code (`qrMake`, `qrPath`) |
| `src/walljudge/store.mjs` | Zustand, Speichern, Uhr |
| `src/walljudge/view/` | Anzeigewerte und Aktionen je Bereich (aus `renderVals()` des Prototyps) |
| `src/walljudge/ui/` | React-Komponenten (aus dem Template des Prototyps) |
| `src/walljudge/browser.mjs` | Datei speichern, teilen, Kamera |
| `src/app/walljudge/` | Seite, Schriften, Tokens |
| `tests/unit/`, `tests/ui/`, `tests/e2e/` | Tests je Story (`s01-…` bis `s12-…`) |
| `tests/fixtures.mjs` | Beispieldaten aus dem Prototyp – nur für Tests |
| `docs/walljudge-handoff/` | Auftrag, Prototyp, Soll-Daten, Bildschirmfotos, Beispiel-PDFs, Logo |

Die Funktionsnamen in `core/` entsprechen denen im Prototyp, damit sich beide Seite an Seite lesen lassen.

## Tests und Akzeptanzkriterien

Jeder Testname beginnt mit der Kennung des Akzeptanzkriteriums, zum Beispiel `[S3-AC2]` für Story 3, Kriterium 2. Die Kriterien stehen in den Issues der Stories. Soll-Vorgabe für die reinen Funktionen ist `docs/walljudge-handoff/reference/golden/golden.json`.
Für die Beispiel-PDFs in `docs/walljudge-handoff/reference/pdf-beispiele/` prüfen die Tests Gleichheit Byte für Byte.
Die Bildschirmfotos für den Abgleich mit `docs/walljudge-handoff/reference/screens/` entstehen beim Browser-Test in `test-results/screens/`.

## Bedienung in Kürze

1. **Setup:** Wettbewerb anlegen (Titel, Disziplin, Runde, Athletinnen und Athleten) oder das Setup vom Jurypräsidenten übernehmen.
2. **Eingabe:** Je Boulder Zone- und Top-Versuch nachtragen oder live mitzählen; im Lead Griff, Plus und Top. Die Rangliste rechnet sofort mit.
3. **Abschluss:** Prüfliste durchgehen, unterschreiben. Danach sind Setup und Eingabe gesperrt.
4. **Jury-Protokoll:** als PDF senden oder speichern.
5. **Austausch:** Setup und Ergebnisse per QR-Code oder WhatsApp-Link zwischen Geräten weitergeben. Die Daten stehen im Teil der Adresse hinter `#` und erreichen keinen Server.

## Veröffentlichung auf GitHub Pages

- **Adresse:** https://sh4rkfx.github.io/WallJudge/
- **Bauen:** `npm run build:pages` erzeugt den statischen Export in `out/` (Pfad `/WallJudge`, Startseite = App).
- **Veröffentlichen:** `.github/workflows/pages.yml` läuft bei jedem Push auf `main`: Tests, Export, Upload zu GitHub Pages. Einmalig nötig: *Settings › Pages › Source* auf „GitHub Actions“ stellen.
- **Austausch-Adresse:** Austausch-Links, QR-Codes und das Jury-Protokoll nennen `sh4rkfx.github.io/WallJudge/` (#32). Links mit der früheren Adresse `johannesvollmer.de/walljudge#w=…` lassen sich weiterhin einfügen; die Website leitet diese Adresse nicht mehr weiter.
- Der Link „johannesvollmer.de“ in der Kopfzeile führt zur Website.
- `/wertung` leitet nur in der eigenständigen App um (`redirects()` in `next.config.mjs`).
