# WallJudge

Wertung für Kletterwettkämpfe (Boulder und Lead, Regeln von World Climbing 2026). Dieser Stand enthält die Wertungslogik als reine Funktionen; die Seite `/walljudge` folgt mit Story 2.

Die App ist eine Portierung des Prototyps aus `docs/walljudge-handoff/` (Auftrag: `docs/walljudge-handoff/PROMPT.md`). Verhalten, Texte und Regeln stammen von dort.

- **Wertung als reine Funktionen** in `src/walljudge/core/` – ohne DOM, ohne `window`, ohne Uhr.

## Stand

Version und Umfang stehen im [CHANGELOG](CHANGELOG.md). Jede User Story hat eine eigene Version. Jeder Pull Request und jeder Push auf `main` wird von GitHub Actions geprüft (`.github/workflows/ci.yml`): Lint, Tests, Produktions-Build und – sobald vorhanden – die Browser-Tests.

| Version | Story | Inhalt |
|---|---|---|
| 0.0.1 | #26 | Automatische Prüfung (CI) |
| 0.1.0 | #2 | Wertung als reine Funktionen (Boulder, Lead, Ranglisten, Namen, Titel) |

## Entwickeln

```
npm install
npm test           # Unit- und Oberflächentests (Vitest)
npm run lint
npm run build
```

Voraussetzung: Node.js 22.
Next.js sendet beim Bauen anonyme Telemetrie an Vercel; mit `NEXT_TELEMETRY_DISABLED=1` ist sie aus. Die ausgelieferte Seite ist davon nicht betroffen.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/walljudge/core/scoring.mjs` | Punkte, Gleichstand, Plätze (`sB`, `ev`, `cmpD`, `rank`) |
| `src/walljudge/core/format.mjs` | Anzeige von Punkten, Zeiten, Namen und Titeln |
| `src/walljudge/core/model.mjs` | Athlet, leerer Wettbewerb, Speicherformat |
| `tests/unit/` | Tests je Story |
| `tests/fixtures.mjs` | Beispieldaten aus dem Prototyp – nur für Tests |
| `docs/walljudge-handoff/` | Auftrag, Prototyp, Soll-Daten, Bildschirmfotos, Beispiel-PDFs, Logo |

Die Funktionsnamen in `core/` entsprechen denen im Prototyp, damit sich beide Seite an Seite lesen lassen.

## Tests und Akzeptanzkriterien

Jeder Testname beginnt mit der Kennung des Akzeptanzkriteriums, zum Beispiel `[S3-AC2]` für Story 3, Kriterium 2. Die Kriterien stehen in den Issues der Stories. Soll-Vorgabe für die reinen Funktionen ist `docs/walljudge-handoff/reference/golden/golden.json`.


## Hinweise zum Einbau in johannesvollmer.de

- Dieses Projekt ist eigenständig. `src/game/engine.mjs` mit `score` gibt es hier nicht; die Boulder-Punkte berechnet `sB` in `core/scoring.mjs`. Beim Einbau in die Website ist zu prüfen, ob `score` dieselben Ergebnisse liefert (Soll: `golden.json → boulderPoints`).
