# Changelog

Alle Änderungen an WallJudge. Jede User Story hat eine eigene Version ([Semantic Versioning](https://semver.org/lang/de/)): neue Funktion = Minor, Korrektur = Patch.

## [0.15.0] – 2026-12-10

Story #32: Austausch-Links und Jury-Protokoll zeigen auf GitHub Pages

### Geändert

- Austausch-Links und QR-Codes beginnen mit `https://sh4rkfx.github.io/WallJudge/#w=`. Die Website leitet `/walljudge` ab dem Livegang nicht mehr weiter.
- Fußzeile und Metadaten des Jury-Protokolls nennen `sh4rkfx.github.io/WallJudge/`.
- Hinweistext und Platzhalter im Austausch nennen die neue Adresse.

### Unverändert

- Links mit der alten Adresse `https://johannesvollmer.de/walljudge#w=…` lassen sich weiterhin einfügen und einlesen. Antippen oder Scannen öffnet sie aber nicht mehr.

## [0.14.0] – 2026-12-09

Story #29: WallJudge auf GitHub Pages

### Hinzugefügt

- `npm run build:pages`: statischer Export für https://sh4rkfx.github.io/WallJudge/. Die Startseite ist dort direkt die App, alle Adressen tragen den Pfad `/WallJudge`.
- Workflow `pages.yml` veröffentlicht den Export nach den Tests bei jedem Push auf `main`.

### Geändert

- Der Link „johannesvollmer.de“ in der Kopfzeile führt zur Website (https://johannesvollmer.de/).
- Austausch-Links, QR-Codes und das Jury-Protokoll nennen weiter `johannesvollmer.de/walljudge`; die Website leitet diese Adresse samt Daten hinter `#` auf GitHub Pages weiter.

### Entfernt

- `npm run build:embed` (Einbau in die Website).

## [0.13.0] – 2026-12-08

Einbau in johannesvollmer.de

### Hinzugefügt

- `npm run build:embed`: statischer Export für die Website. Die Seite liegt in `out/walljudge/`, alle Assets unter `/walljudge/_next/`.
- Mit `NOINDEX=1` trägt der Export „noindex, nofollow“ (Testumgebung der Website).
- Die CI baut den Export bei jedem Pull Request.

### Geändert

- Der Link „johannesvollmer.de“ in der Kopfzeile lädt die Seite neu, statt innerhalb der App zu wechseln.

## [0.12.0] – 2026-12-08

Story 12 (#13): Tastatur und Screenreader

### Hinzugefügt

- Sichtbarer Tastaturfokus auf allen Bedienelementen.
- Tabs mit Pfeiltasten, Pos1 und Ende; Rückfrage mit Fokus und Escape.
- Tests für Rollen, Ansagen, Kontrast und fremde Hosts im Produktions-Build.

## [0.11.0] – 2026-12-08

Story 11 (#12): Logo, Metadaten und Weiterleitung

### Hinzugefügt

- WallJudge-Logo in der Kopfzeile, Größe je Layout und Zustand.
- Favicon, Apple-Touch-Icon und Open-Graph-Bild aus dem App-Symbol.
- `/wertung` leitet dauerhaft auf `/walljudge` um.

## [0.10.0] – 2026-12-08

Story 10 (#11): Layouts für Handy, Tablet und Desktop

### Hinzugefügt

- Breakpoints 768, 1024 und 1280 px: Handy mit vier Tabs, Tablet und Desktop mit „Wertung“ (Eingabe und Rangliste zusammen).
- Eingabe als Matrix mit Kopfzeile auf Tablet und Desktop; Rangliste 400 bzw. 440 px.
- Größere Tippflächen auf Tablet und Desktop.
- Bildschirmfotos der Vorlagen-Zustände beim Browser-Test.

## [0.9.0] – 2026-12-08

Story 9 (#10): Austausch zwischen Geräten

### Hinzugefügt

- Setup und Ergebnisse als Link `https://johannesvollmer.de/walljudge#w=…`, zeichengenau wie im Prototyp; alte `/wertung`-Links werden gelesen.
- QR-Code ohne Bibliothek, „Per WhatsApp senden“, „Link kopieren“, „Mit Kamera scannen“, „Link einfügen“.
- Einlesen immer über eine Vorschau mit Absender, Unterschrift, Bouldern und Abweichungen; das Fragment wird aus der Adresse entfernt.
- Übersicht je Boulder und Liste „Eingelesen“; übernommene Zellen sind gesperrt.
- Test: keine Anfrage mit Wettkampfdaten und keine an fremde Hosts.

## [0.8.0] – 2026-12-08

Story 8 (#9): Eigene Boulder je Gerät

### Hinzugefügt

- Auswahl „Welche Boulder wertest du auf diesem Gerät?“ in der Eingabe, einschließlich „Keinen – nur auswerten“.
- Hinweis „Noch offen: …“ in der Rangliste, solange Boulder fehlen.
- Teil-Protokoll: nur die eigenen Boulder, ohne Platz und Gesamt.

## [0.7.0] – 2026-12-08

Story 7 (#8): Jury-Protokoll als PDF

### Hinzugefügt

- PDF ohne Bibliothek: A4, Boulder quer, Lead hoch, Helvetica; Logo als Vektor, Tabelle, Fußnoten, Notizen, Unterschriftsblock, Fußzeile mit Seitenzahl.
- Die sechs Beispiel-PDFs des Prototyps entstehen Byte für Byte.
- „Jury-Protokoll senden“ über den Teilen-Dialog des Geräts, sonst Speichern mit Meldung; „Als PDF speichern“.

## [0.6.0] – 2026-12-08

Story 6 (#7): Abschluss und Unterschrift

### Hinzugefügt

- „Eingabe abschließen“ mit Prüfliste in drei Stufen; „Boulder 1 nicht versucht“ bietet „Als DNS markieren“ an.
- Feld „Schiedsrichter“ mit Name und Unterschrift (Finger, Stift oder Maus).
- Nach der Unterschrift sind Setup und Eingabe gesperrt.
- „Eingabe wieder öffnen“ führt zu einer neuen Fassung mit Änderungsvermerk.

## [0.5.0] – 2026-12-08

Story 5 (#6): Lead

### Hinzugefügt

- Nachtragen: Griff mit −5, −, +, +5, Schalter „Plus (+)“, „Top (Umlenkung geclippt)“.
- Live-Protokoll: Start, Griff für Griff, Doppeltipp-Schutz (700 ms), 2 Sekunden halten für Top, „Wie endete der Versuch?“.
- Kletterzeit mit selbsttätigem Ende bei Ablauf; Korrektur im Finale.
- Lead-Rangliste mit Countback und Kletterzeit im Finale.

## [0.4.0] – 2026-12-08

Story 4 (#5): Boulder live

### Hinzugefügt

- „Neuer Versuch“, „Zone gehalten“, „Top“ und „Letzten Versuch zurücknehmen“.
- Zeit je Boulder als Countdown mit „Zeit starten“ und „Zeit zurücksetzen“.
- Nach Ablauf: „Zeit abgelaufen“, kein neuer Versuch, Zone und Top im laufenden Versuch weiter möglich.

## [0.3.0] – 2026-12-08

Story 3 (#4): Boulder nachtragen und Rangliste

### Hinzugefügt

- Eingabe je Athlet und Boulder mit Chips „–“, 1 bis 9 und „10+“; unmögliche Werte werden erklärt statt übernommen.
- „Kein Versuch“, „Nicht angetreten“ und Notiz für die Jury.
- Zurück und Weiter in Rotationsreihenfolge.
- Rangliste mit Gleichstandshinweis, Notizen und Regel-Satz der Runde; Ansage für Screenreader.

## [0.2.0] – 2026-12-08

Story 2 (#3): Setup unter /walljudge

### Hinzugefügt

- Seite `/walljudge` ohne Anmeldung; IBM Plex lokal ausgeliefert.
- Startkarte „Wie fängst du an?“, Setup mit Titel, Disziplin, Altersklasse, Geschlecht, Runde, Boulder- oder Griffzahl, Zeiten und Athletenliste.
- Meldung bei doppelten Startnummern.
- Automatisches Speichern unter `walljudge-v1`, Wiederherstellen beim Laden, „Neuen Wettbewerb beginnen“ mit Rückfrage.
- Browser-Tests mit Playwright gegen den Produktions-Build.

## [0.1.0] – 2026-12-08

Story 1 (#2): Wertung als reine Funktionen

### Hinzugefügt

- Projektgerüst: Next.js, Vitest, ESLint; Übergabe-Ordner unter `docs/walljudge-handoff/`.
- Boulder-Punkte in Zehnteln (`sB`), Gleichstand (`cmpD`), Plätze mit geteilten Plätzen und DNS (`rank`), Lead-Schlüssel und Kletterzeit im Finale.
- Anzeige von Namen („NACHNAME Vorname“), Titeln, Punkten und Zeiten.
- Tests gegen `golden.json` und die Referenztests 01 und 02 (offizielle Ergebnisliste, Zonen-Tie-Break).

## [0.0.1] – 2026-12-08

Story CI (#26): Automatische Prüfung

### Hinzugefügt

- GitHub Actions (`.github/workflows/ci.yml`): Lint, Tests, Produktions-Build und Browser-Tests bei jedem Pull Request und jedem Push auf `main`.
