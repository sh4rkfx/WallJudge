# Auftrag: WallJudge unter johannesvollmer.de/walljudge umsetzen

Du setzt in diesem Next.js-Projekt die Seite **/walljudge** um: eine Wertungs-App für Kletterwettkämpfe (Boulder und Lead, Regeln von World Climbing 2026). Schiedsrichter tragen damit am Wettkampftag Ergebnisse ein, unterschreiben und senden ein Jury-Protokoll als PDF.

Es gibt einen fertigen, getesteten Prototyp. **Deine Aufgabe ist eine Portierung, kein Neuentwurf.** Verhalten, Texte, Regeln und Aussehen stammen aus dem Prototyp. Wo dieser Prompt und der Prototyp sich widersprechen, gilt der Prototyp, außer bei den Punkten in Abschnitt 12 („Abweichungen vom Prototyp“).

Der Ordner `walljudge-handoff/` liegt diesem Prompt bei. Lege ihn ins Repo (zum Beispiel nach `docs/walljudge-handoff/`). Alle Pfade unten sind relativ zu diesem Ordner.

---

## 1. Was im Ordner liegt

| Pfad | Inhalt | Wofür |
|---|---|---|
| `reference/prototype/Main.dc.html` | Der ganze Prototyp in einer Datei: oben das Template, unten `class Component` mit aller Logik | Maßgebliche Quelle für Logik, Texte und Stilwerte |
| `reference/prototype/template-struktur.txt` | Dasselbe Template ohne Stilangaben | Schneller Überblick über Aufbau, Rollen und Texte |
| `reference/golden/golden.json` | Soll-Ergebnisse aus dem Prototyp: Punkte, Namen, Titel, Ranglisten, Austausch-Kodierung, Dateinamen | Deine reinen Funktionen müssen genau diese Ausgaben liefern |
| `reference/golden/erzeugen.js` | Erzeugt `golden.json` aus dem Prototyp | Zeigt, wie Eingaben und Ausgaben zusammenhängen |
| `reference/tests/*.js` | Sieben Node-Tests gegen den Prototyp (laufen mit `node reference/tests/<datei>`) | Vorlage für deine Tests, siehe Abschnitt 11 |
| `reference/screens/*.png` | 25 Bildschirmfotos: Handy 390 px, Tablet 1180 × 820 und 820 × 1180, Desktop 1440 | Soll-Aussehen je Zustand |
| `reference/pdf-beispiele/*.pdf` | Sechs Jury-Protokolle aus dem Prototyp | Soll-Aussehen des PDFs |
| `reference/logo/` | Logo als SVG und PNG, App-Symbol in 512, 192, 180, 32 und 16 px | Kopfzeile, Favicon, Metadaten |

Hinweis zu den Bildschirmfotos: Sie wurden ohne Zugriff auf die Schriftdateien gerendert und zeigen deshalb eine Ersatzschrift. Maßgeblich ist IBM Plex (Abschnitt 8). Abstände, Farben und Aufbau stimmen.

Der Prototyp ist in einem eigenen Format geschrieben (`<x-dc>`, `{{ platzhalter }}`, `<sc-if>`, `<sc-for>`, `renderVals()`). Das Format übernimmst du nicht. `renderVals()` liefert alle Werte fürs Template und ist deine Quelle für Anzeigelogik, Texte und Inline-Stile.

---

## 2. Bevor du Code schreibst

1. Lies das Repo: Router (App oder Pages), Sprache (JS oder TS), Styling, Test-Framework, Lint-Regeln, bestehende Seiten als Stilvorbild, `README` und `CHANGELOG`.
2. Lies `src/game/engine.mjs` und die Funktion `score`. Sie ist die bestehende Boulder-Wertung und **soll wiederverwendet werden**. Vergleiche ihre Ergebnisse mit `golden.json → boulderPoints`:
   - Gleiche Ergebnisse: direkt verwenden.
   - Gleiche Regeln, andere Einheit oder Signatur: dünnen Adapter schreiben, `score` nicht verändern.
   - Andere Ergebnisse: **anhalten und mir die Abweichungen zeigen.** Nicht selbst entscheiden, welche Seite recht hat.
3. Lies `Main.dc.html` vollständig, zuerst die Methoden vor `renderVals()`.
4. Führe die sieben Referenztests einmal aus, damit du weißt, dass die Vorlage grün ist.
5. Lege das Epic und die Stories aus Abschnitt 10 auf GitHub an, bevor du mit der ersten Story beginnst.

**Halte an und frage mich**, wenn eine Regel im Prototyp deiner Meinung nach falsch ist, wenn `score` abweicht, wenn du das GitHub-Projektboard nicht eindeutig findest oder wenn eine Vorgabe aus Abschnitt 3 sich mit dem Repo nicht vereinbaren lässt.

---

## 3. Feste Vorgaben

- **Kein Login, kein Server.** Die Seite läuft vollständig im Browser. Keine API-Routen, keine Server Actions, kein `fetch` mit Wettkampfdaten, keine Analytics-Ereignisse mit Namen oder Ergebnissen. Grund: Bei U-Klassen geht es um Daten Minderjähriger.
- **Keine externen Schriften und Skripte.** Keine Anfragen an fremde Hosts zur Laufzeit. IBM Plex wird lokal ausgeliefert (so wie die Website es schon macht; der `<link>` zu Google Fonts im Prototyp entfällt). Keine CDN-Skripte.
- **Keine neuen Laufzeit-Abhängigkeiten für QR-Code und PDF.** Der Prototyp erzeugt beides selbst (`qrMake`, `pdfBytes`). Portiere diesen Code.
- **Wertungslogik als reine Funktionen** in eigenen Modulen ohne DOM, ohne `window`, ohne `Date.now()` im Inneren (Zeit als Parameter). Die Oberfläche ruft sie nur auf.
- **`localStorage` ist erlaubt** und der einzige Speicher.
- **Sprache der Oberfläche: Deutsch, Du-Form.** Texte wörtlich aus dem Prototyp übernehmen, einschließlich Anführungszeichen „…“, Halbgeviertstrichen und Mittelpunkten.
- **Adresse:** `/walljudge`. `/wertung` leitet dauerhaft auf `/walljudge` um.

---

## 4. Fachregeln

Alles hier ist aus dem Prototyp abgeleitet und durch `golden.json` belegt.

### 4.1 Boulder (`sB`, `ev`)

- Punkte werden als **ganze Zehntel** gerechnet und gespeichert: 250 = 25,0 Punkte. Anzeige mit Komma und einer Nachkommastelle.
- Je Boulder: Zone-Versuch `z` und Top-Versuch `t` (0 = nicht erreicht).
  - Top: `250 − (t − 1)`
  - nur Zone: `100 − (z − 1)`
  - nichts: 0
  - nie unter 0
- Ein Top enthält die Zone. Ein Top ohne eingetragene Zone ist gültig und zählt voll.
- `z > t` bei `t > 0` (Zone nach dem Top) ist ungültig und zählt 0. Die Oberfläche verhindert diese Eingabe (Abschnitt 6.3).
- „Kein Versuch“ an einem Boulder zählt 0 Punkte und wird im PDF als „k. V.“ geführt.
- Gesamt = Summe über die Boulder der Runde (1 bis 8, Standard 4).

### 4.2 Boulder-Gleichstand (`cmpD`)

Reihenfolge bei gleichen Gesamtpunkten:

1. **Countback:** besserer Platz aus der Vorrunde. Gilt nur, wenn die Runde nicht „Qualifikation“ ist und beide einen Vorrundenplatz haben.
2. **Weniger Versuche für die Tops:** Summe der Top-Versuche über alle getoppten Boulder.
3. **Weniger Versuche für die Zonen:** Summe über alle Boulder mit Zone oder Top. Auf getoppten Bouldern zählt der Zonen-Versuch mit; fehlt er, zählt der Top-Versuch.
4. Sonst geteilter Platz.

### 4.3 Lead (`ev`, `rank`)

- Ergebnis: höchster kontrollierter Griff, optional „+“, oder Top.
- Sortierschlüssel: `2 × Griff + (Plus ? 1 : 0)`; Top = `2 × Griffzahl + 2`.
- Anzeige: „31“, „31+“, „Top“, „–“ bei Griff 0.
- Gleichstand: Countback wie beim Bouldern.
- **Nur im Finale:** Steht eine Gleichstandsgruppe auf einem Podiumsplatz (Gruppe beginnt auf Position 1 bis 3), entscheidet die kürzere Kletterzeit. Die Plätze werden nur getrennt, wenn beide eine Zeit haben und die Zeiten verschieden sind.

### 4.4 Plätze und DNS (`rank`)

- Geteilte Plätze bekommen denselben Platz, danach geht es mit der Position weiter (1, 1, 3).
- „Nicht angetreten“ (DNS): ohne Platz, am Ende der Liste, in Rangliste und PDF als „DNS“.

### 4.5 Runden und Zeiten

| Einstellung | Standard | Grenzen | Schritt |
|---|---|---|---|
| Runde | Qualifikation | Qualifikation, Halbfinale, Finale | – |
| Boulder in der Runde | 4 | 1 bis 8 | 1 |
| Zeit je Boulder | 5:00, im Finale 4:00 | 1:00 bis 15:00 | 30 s |
| Nummerierte Griffe (Lead) | 40 | 10 bis 99 | 1 |
| Kletterzeit je Route (Lead) | 6:00 | 1:00 bis 15:00 | 30 s |

Ein Wechsel der Runde setzt die Zeit je Boulder neu: Finale 4:00, sonst 5:00. Die Kletterzeit im Lead bleibt unverändert.

### 4.6 Namen und Titel (`fmtName`, `nm`, `fullTitle`)

- Eingabe „Vorname Nachname“, Anzeige „NACHNAME Vorname“. Namenszusätze wie van, von, de, der gehören zum Nachnamen. Mit Komma („García López, María“) steht der Nachname vorn. Ein einzelnes Wort bleibt unverändert. Ohne Namen: „Athlet 3“ (laufende Nummer).
- Startnummer steht vor dem Namen.
- Titel: `Titel + Disziplin`, danach ` • Altersklasse Geschlecht`, zum Beispiel „West Cup Boulder • AK weiblich“. Titel, Altersklasse und Geschlecht sind optional. Altersklassen: U7, U9, U11, U13, U15, U17, U19, U21, AK. Geschlecht: weiblich, männlich.

---

## 5. Datenmodell

Feldnamen darfst du im neuen Code lesbar benennen. Die **Austausch-Kodierung** (Abschnitt 7) und ihre Kurznamen bleiben unverändert.

**Wettbewerb:** `comp` (zufällige Kennung, 6 Zeichen Basis 36, entsteht beim Anlegen), `disc` (boulder | lead), `round` (quali | halb | finale), `final` (= Runde ist Finale), `nB`, `R`, `limit` (Lead, Sekunden), `limitB` (Boulder, Sekunden), `title`, `age`, `sex`.

**Athlet (`mk`):** `id`, `name`, `bib` (Startnummer als Text), `prev` (Vorrundenplatz, 0 = keiner), `dns`, `note`, dazu für Boulder `b[8]` mit je `{ z, t, a, na, t0, over }` (`a` = gezählte Versuche, `na` = kein Versuch, `t0` = Start der Boulderzeit, `over` = Zeit abgelaufen) und für Lead `hold`, `plus`, `top`, `time` (Sekunden), `log`, `lst` (bereit | klettert | ende | fertig), `t0`, `tEnd`.

**Gerät:** `mine[8]` (welche Boulder dieses Gerät wertet), `signer`, `sig` (Striche der Unterschrift im Raster 600 × 200), `signed` (`{ name, sig, at }`), `amend` (frühere Fassungen `{ name, at }`), `recv` (eingelesene Übergaben), `imported`, `startOwn`.

**Speicherung (`save`, `load`, `st`):**
- Ein Eintrag in `localStorage`. Gespeichert werden genau die Felder aus der Liste `keep` in `save()`. Nach jeder Änderung speichern.
- Beim Laden gelten flüchtige Felder nicht (Auswahl, offene Dialoge, Meldungen), siehe `st()`.
- Ungültige oder fremde Daten im Speicher führen zu einem leeren Start, nie zu einem Fehler.
- „Neuen Wettbewerb beginnen“ löscht nach einer Rückfrage alles.

---

## 6. Bereiche und Abläufe

Bildschirmfotos zu jedem Zustand liegen in `reference/screens/`.

### 6.1 Start und Setup

- Leerer Start: Karte „Wie fängst du an?“ mit „Wettbewerb anlegen“ und „Setup vom Jurypräsidenten übernehmen“ (führt zum Austausch).
- Setup in dieser Reihenfolge: Titel, Disziplin, Altersklasse, Geschlecht, Vorschau „Titel im Jury-Protokoll“; dann Runde, Boulder-Anzahl oder Griffzahl, Zeit; dann die Liste der Athletinnen und Athleten.
- Athleten-Zeile: Startnummer, Name, Vorrundenplatz (nur wenn die Runde nicht Qualifikation ist), Löschen. Doppelte Startnummern werden gemeldet.
- **Athleten werden nur im Setup angelegt.** In der Eingabe gibt es dafür nur den Verweis „Zum Setup“.
- Nach der Unterschrift ist das Setup gesperrt.

### 6.2 Tabs

- Handy: Setup, Eingabe, Rangliste, Austausch.
- Tablet und Desktop: Setup, Wertung, Austausch. „Wertung“ zeigt Eingabe und Rangliste zusammen.

### 6.3 Boulder-Eingabe

- **Eigene Boulder wählen:** Oben in der Eingabe wählt das Gerät, welche Boulder es wertet („Keinen – nur auswerten“ ist möglich), und trägt den Namen des Schiedsrichters ein. Das steht bewusst nicht im Setup, weil der Jurypräsident das Setup verteilt.
- Je Athlet eine Zeile mit einer Zelle je Boulder. Zellenzustände: leer, Zone, Top, ungültig, ausgewählt.
- Eingabearten:
  - **Nachtragen:** Chips „–“, 1 bis 9 und „10+“ für Zone und Top. „10+“ zählt bei jedem Tippen eins weiter, höchstens 99. Unmögliche Werte sind durchgestrichen. Wer sie trotzdem antippt, bekommt eine erklärende Meldung und nichts wird geändert.
  - **Live:** „Neuer Versuch“, „Zone gehalten“, „Top“, „Letzten Versuch zurücknehmen“. Dazu die Zeit je Boulder als Countdown mit „Zeit starten“ und „Zeit zurücksetzen“. Der erste „Neue Versuch“ startet die Zeit.
- **Zeit abgelaufen:** Der Schiedsrichter muss eingreifen können. Die App sperrt „Neuer Versuch“, zeigt „Zeit abgelaufen“ und lässt Zone oder Top im laufenden Versuch noch zu.
- „Kein Versuch“ je Boulder, „Nicht angetreten“ je Athlet, Notiz für die Jury je Athlet.
- Ergebniszeile kurz: „24,8 Punkte · T3 z2“.
- **Zurück / Weiter** springt in Rotationsreihenfolge: erst alle am selben Boulder, dann der nächste Boulder. Nur eigene Boulder, DNS wird übersprungen. Die Schaltflächen tragen nur „Zurück“ und „Weiter“; das Ziel steht im `aria-label`.

### 6.4 Lead-Eingabe

- **Nachtragen:** Griff mit −5, −, +, +5; Schalter „Plus (+)“; „Top (Umlenkung geclippt)“.
- **Live:** „Start – verlässt den Boden“, dann je Griff ein Tipp auf „Griff n kontrolliert“.
  - Ein zweiter Tipp innerhalb von 700 ms wird ignoriert und gemeldet.
  - 2 Sekunden halten = Top, mit Fortschrittsbalken. Am letzten Griff genügt ein Tipp.
  - „Versuch beendet“ fragt „Wie endete der Versuch?“ mit den Antworten „n“ und „n+“.
  - Läuft die Kletterzeit ab, endet der Versuch von selbst. Die letzte Minute ist hervorgehoben.
  - Kletterzeit = ganze Sekunden zwischen Start und Ende. Im Finale lässt sie sich um ±1 und ±10 Sekunden korrigieren.
  - Protokoll mit Zeitstempeln, neueste zuerst; der letzte Eintrag lässt sich zurücknehmen.

### 6.5 Rangliste

- Platz, Startnummer, Name, Einzelwerte, Ergebnis. Ohne Balken und Legende.
- Bei aufgelöstem Gleichstand steht der Hinweis nur an der unteren Zeile (zum Beispiel „punktgleich mit LEITNER Ben – Tie-Break“).
- Darunter die Notizen für die Jury und ein Satz zur Gleichstandsregel der Runde.
- Wertet das Gerät nicht alle Boulder: Hinweis „Noch offen: B3, B4 …“, bis die anderen Geräte eingelesen sind.

### 6.6 Abschluss und Unterschrift

- „Eingabe abschließen“ steht am Ende der Eingabe.
- Prüfliste mit drei Stufen: blockiert („!“), Hinweis („=“), in Ordnung („✓“). Bedingungen und Texte siehe `closeChecks` in `renderVals()`. Blockierend sind: ein laufender Versuch, niemand am Start, und im Bouldern „Boulder 1 nicht versucht“ (nur wenn das Gerät Boulder 1 wertet). Letzteres gilt laut Regelwerk als DNS und bietet „Als DNS markieren“ an.
- Feld „Schiedsrichter“: Name und Unterschrift mit Finger, Stift oder Maus. Unterschreiben geht erst, wenn nichts blockiert, ein Name eingetragen ist und die Unterschrift mindestens 6 Punkte hat. Fehlt etwas, steht es darunter („Es fehlt noch: …“).
- Das Namensfeld bleibt während des Tippens offen und wird erst beim Verlassen übernommen. Danach steht der Name als Text mit „Ändern“.
- Nach der Unterschrift sind Setup und Eingabe gesperrt. Angeboten werden „Jury-Protokoll senden“, „Als PDF speichern“ und, wenn das Gerät nur einen Teil wertet oder das Setup übernommen hat, zuerst „Ergebnisse an Auswerter übergeben“.
- „Eingabe wieder öffnen“ löscht die Unterschrift. Die nächste Fassung trägt einen Änderungsvermerk.

### 6.7 Jury-Protokoll (PDF)

Portiere `pdfBytes`, `pdfLogo`, `pdfName`, `pdfSend`, `pdfEnc`, `pdfW`. Vergleiche mit `reference/pdf-beispiele/`.

- A4, Boulder im Querformat, Lead im Hochformat. Rand 48 pt. Schriften Helvetica und Helvetica-Bold (Standardschriften, WinAnsi), keine eingebettete Schrift.
- Seite 1: „JURY-PROTOKOLL“, Logo rechts oben (Vektor, 15 pt hoch), Titel, Metazeile, bei neuer Fassung der Änderungsvermerk.
- Tabelle: Platz, Start-Nr. (nur wenn vergeben), Name, bei Boulder je Boulder die Punkte mit Versuchen in der Form „24,8 (T3 z2)“, Vorrunde (nur ab Halbfinale), Gesamt. Bei Lead: Vorrunde, im Finale Zeit, Ergebnis.
- **Teil-Protokoll:** Wertet das Gerät nur einen Teil der Boulder, enthält das PDF nur diese Boulder, ohne Platz und ohne Gesamt, in der Reihenfolge des Setups. Die Metazeile nennt die gewerteten Boulder.
- Fußnoten je nach Inhalt, Notizen für die Jury, Unterschriftsblock „Schiedsrichter“ mit Unterschrift als Vektor, Name und Zeitpunkt.
- Fußzeile auf jeder Seite: „Erstellt mit WallJudge · johannesvollmer.de/walljudge · Datum, Uhrzeit“ und „Seite x von y“.
- Dateiname: `Jury-Protokoll <Titel> <Runde> [Fassung n] JJJJ-MM-TT.pdf` (Datum in Ortszeit).
- Senden über `navigator.share` mit der Datei. Geht das nicht, wird die Datei gespeichert und das gemeldet.
- Das PDF ist nur das Jury-Protokoll. Offizielle Ergebnislisten entstehen woanders.

---

## 7. Austausch zwischen Geräten

Der Jurypräsident verteilt das Setup, jeder Schiedsrichter gibt seine Ergebnisse zurück. Übertragen wird per **QR-Code** oder als **Link über WhatsApp**. Die Daten stehen im URL-Fragment und erreichen nie einen Server.

- Link: `https://johannesvollmer.de/walljudge#w=<kodiert>`
- Beim Öffnen liest die Seite das Fragment, zeigt eine Vorschau und **entfernt das Fragment aus der Adresse** (`history.replaceState`).
- Eingelesen wird nie automatisch. Immer erst Vorschau, dann „übernehmen“ oder „Verwerfen“.

**Kodierung (`pack`, `unpack`, `enc`, `dec`):** Felder mit `~` getrennt, Zahlen in Basis 36, Texte prozentkodiert mit `_` für Leerzeichen.

- Setup: `s1~comp~b|l~runde~nB~R~zeit~titel~altersklasse~geschlecht~athleten`
  Athlet: `id[!][:vorrunde][,startnr]*name`, durch `.` getrennt (`!` = DNS)
- Ergebnisse: `r1~comp~b|l~von~zeitpunkt~unterschrieben~boulderliste~athleten`
  Boulder: `id[!]:z,t` je eigenem Boulder, `n` = kein Versuch
  Lead: `id[!]:griff,plus,top,zeit`

Die Kodierung muss **zeichengenau** dem Prototyp entsprechen (`golden.json → exchange`), sonst passen Geräte mit verschiedenen Ständen nicht zusammen. Unbekannte Formate werden abgelehnt.

**Einlesen (`parseIn`, `applyIn`):**
- Setup übernehmen ersetzt alles auf dem Gerät. Hat das Gerät schon Ergebnisse, warnt die Vorschau.
- Ergebnisse gehören zum selben Wettbewerb (gleiche `comp`, gleiche Disziplin), sonst „Lässt sich nicht übernehmen“.
- Die Vorschau nennt Absender, Unterschrift oder „Zwischenstand“, betroffene Boulder, fehlende Athleten und bis zu fünf Abweichungen im Wortlaut „MOSER Anna B2: hier 24,8 (T3 z2), neu 24,6 (T5 z2)“.
- Nach dem Übernehmen führt die Liste „Eingelesen“ Absender und Boulder. Die Übersicht zeigt je Boulder „dieses Gerät“, den Namen des Absenders oder „offen“.

**Wege:**
- QR-Code aus `qrMake` (Byte-Modus, Fehlerkorrektur M bis Version 15, darüber L, bis Version 40) als SVG. Ab Version 21 erscheint der Hinweis, dass WhatsApp leichter geht. Passt es in keinen Code, wird nur WhatsApp angeboten.
- „Per WhatsApp senden“ öffnet `https://wa.me/?text=…` mit dem Begleittext aus `waText`.
- „Link kopieren“ über die Zwischenablage, mit Rückmeldung.
- „Mit Kamera scannen“ über `BarcodeDetector` und `getUserMedia`. Fehlt eines davon oder wird der Zugriff verweigert, erklärt ein Text den Weg über die Kamera-App oder das Einfügen des Links (`scanStart`).
- Feld „Link einfügen“ nimmt den ganzen Link, `w=…` oder die rohe Kodierung.
- Alte Links mit `/wertung#w=` werden weiterhin gelesen.

---

## 8. Gestaltung

Nutze die vorhandenen Tokens und Schriften der Website, wenn sie diese Werte schon abbilden. Lege sonst Tokens mit diesen Werten an. Keine neuen Farben erfinden.

### 8.1 Farben

| Wert | Verwendung im Prototyp |
|---|---|
| `#22383C` | Überschriften, ausgewählte Segmente und Chips, Top-Zelle, aktiver Tab, Logo |
| `#4A6B70` | Primärschaltfläche, Links, Rahmen der Zone-Zelle |
| `#C97B4A` | Auswahlring, Haken im Logo, Symbol „blockiert“, Rahmen der Rückfrage |
| `#5FA38F` | Rahmen „abgeschlossen“, Symbol „in Ordnung“ |
| `#1A1A1A` | Fließtext |
| `#555555` | Sekundärtext, Beschriftungen |
| `#7D8C99` | Rahmen leerer Zellen und Felder, gesperrte Schrift |
| `#D0D7E0` | Trennlinien, Kartenrahmen |
| `#F5F7FA` | Flächen, gesperrte Chips |
| `#E3EBEC` | Hintergrund der Zone-Zelle |
| `#EEF6F3` | Hintergrund „abgeschlossen“ |
| `#FBF3EE` | Hintergrund der Rückfrage |
| `#8E3B2A` auf `#FBF1EE` | ungültige Zelle (gestrichelter Rahmen), letzte Minute im Lead |
| `#8A4B24` | Warntext |
| `#FFFFFF` | Hintergrund |

### 8.2 Schrift

- IBM Plex Sans für Text und Bedienelemente, IBM Plex Sans Condensed (600) für die Überschriften `h1` und `h2`, IBM Plex Mono für Zahlen, Zeiten und Zellen. Zahlen mit `font-variant-numeric: tabular-nums`.
- Größen: 12 px Beschriftung, 14 px Standard in dichten Bereichen, 16 px Fließtext, Schaltflächen und `h3` (600), 20 px für `h2` (im Abschluss und im Austausch 24 px). Wettkampftitel `h1`: 24 px Handy, 28 px Tablet, 36 px Desktop.
- Zeilenhöhe 1,55 für Text, 1,2 für Titel.

### 8.3 Maße

- Abstände: 4, 6, 8, 12, 16, 24 px. Eckenradius durchgehend 4 px.
- Karten: Rahmen 1 px `#D0D7E0`, Innenabstand 24 px (Tablet und Desktop) oder 16 px (Handy), Schatten `0 1px 2px rgba(26,26,26,0.06)`.
- **Tippflächen:** mindestens 44 px auf dem Handy, 52 px auf Tablet und Desktop. Primärschaltflächen 52 und 56 px. Die Live-Schaltfläche im Lead 104 und 120 px.
- Auswahlring: `box-shadow: 0 0 0 3px #FFFFFF, 0 0 0 6px #C97B4A`.
- Alle Bedienelemente mit `touch-action: manipulation`.

### 8.4 Layouts

Der Prototyp schaltet das Layout über eine Eigenschaft (`mobile`, `tablet-hoch`, `tablet-quer`, `desktop`). In der Website brauchst du dafür Breakpoints. **Die folgenden Grenzen sind ein Vorschlag**, der Prototyp legt sie nicht fest:

| Breite | Layout | Aufbau |
|---|---|---|
| unter 768 px | `mobile` | Eine Spalte, vier Tabs, Rand 16 px |
| 768 bis 1023 px | `tablet-hoch` | Tabs rechts im Kopf, Eingabe und Rangliste untereinander, Rand 24 px |
| 1024 bis 1279 px | `tablet-quer` | Zwei Spalten: Eingabe flexibel, Rangliste 400 px, Abstand 24 px |
| ab 1280 px | `desktop` | Wie Tablet quer, Rangliste 440 px, Inhalt höchstens 1280 px breit, Rand 40 und 64 px |

Die Seite hat keine feste Höhe wie die Artboards; sie scrollt normal.

### 8.5 Logo

- Kopfzeile: Logo links, daneben „johannesvollmer.de / walljudge“ als Link zur Website.
- Ohne Wettkampftitel: Logo 28 px hoch (Handy), 36 px (Tablet), 44 px (Desktop). Die Überschrift `h1` „WallJudge“ ist dann nur für Screenreader da.
- Mit Wettkampftitel: Logo 22, 24 oder 28 px hoch, darunter der Titel als `h1`.
- Das Logo ist ein SVG mit `role="img"` und `aria-label="WallJudge"`. Nimm `reference/logo/WallJudge-Logo.svg`.
- Favicon, Apple-Touch-Icon und Open-Graph-Bild aus `reference/logo/` (App-Symbol). Seitentitel „WallJudge“.

---

## 9. Bedienbarkeit

Übernimm die Rollen und Beschriftungen aus dem Template: `tablist` und `tab` mit `aria-selected`, `aria-pressed` für Segmente, Chips und Zellen, `role="switch"`, `role="timer"`, `role="status"`, `role="alert"`, `role="alertdialog"` für die Rückfrage, `aria-live="polite"` für die Ansage nach jeder Eingabe („… jetzt auf Platz 2.“).

Zwei Dinge fehlen im Prototyp und kommen dazu:

- **Sichtbarer Tastaturfokus** auf allen Bedienelementen (`:focus-visible`), im Stil der Website. Er muss sich vom Auswahlring unterscheiden.
- **Tastaturbedienung** der Tabs mit Pfeiltasten und der Rückfrage mit Escape.

Gesperrte Chips bleiben fokussierbar und erklären beim Auslösen, warum es nicht geht (`aria-disabled`, kein `disabled`). Kontrast mindestens WCAG AA.

---

## 10. Arbeitsweise

So arbeite ich in jedem Projekt, bitte genau so:

1. **Jede Änderung beginnt mit einer User Story oder einem Epic auf GitHub**, eingetragen im Projektboard des Repos. Finde Repo und Board mit `gh`. Ist das Board nicht eindeutig, frag mich.
2. Jede Story beginnt mit **„As a … (user), I want that … so that …“**.
3. Jede Story hat **feingranulare Akzeptanzkriterien**, und **jedes Kriterium ist durch mindestens einen Test belegt**. Benenne die Tests so, dass die Zuordnung erkennbar ist.
4. **Jede Änderung bekommt eine eigene semantische Version.** Neue Funktion: Minor. Korrektur: Patch.
5. Mit jeder Änderung **`CHANGELOG` und `README` aktualisieren**.
6. Tests zuerst, dann Code. Eine Story gilt erst als fertig, wenn Tests, Lint und Build grün sind.
7. Ein Pull Request je Story, verknüpft mit der Story.

### Epic und Stories

**Epic:** WallJudge – Wertung für Boulder und Lead unter /walljudge

| Nr. | Story | Kern der Akzeptanzkriterien |
|---|---|---|
| 1 | As a judge, I want that boulder and lead results are scored by pure functions that follow the World Climbing rules, so that every device computes the same ranking. | Alle Fälle aus `golden.json` (Punkte, Ranglisten, Namen, Titel, Zeitformat); `score` aus `engine.mjs` wird verwendet; keine DOM- oder Zeitabhängigkeit |
| 2 | As a jury president, I want that I can set up a competition on /walljudge without logging in, so that I can start scoring within a minute. | Seite erreichbar; Startkarte; Setup-Reihenfolge; Grenzen aus 4.5; Titelvorschau; doppelte Startnummern; automatisches Speichern und Wiederherstellen; Neu beginnen mit Rückfrage |
| 3 | As a judge, I want that I can enter zone and top attempts per boulder and see the ranking update, so that I can record results after each attempt. | Chips mit „10+“; ungültige Kombination blockiert mit Text; „Kein Versuch“; DNS; Notiz; Zurück/Weiter in Rotationsreihenfolge; Rangliste mit Gleichstandshinweis |
| 4 | As a judge, I want that I can count attempts live against the boulder time, so that I can act when the time runs out. | Neuer Versuch, Zone, Top, Zurücknehmen; Countdown; Sperre nach Ablauf, Zone und Top im laufenden Versuch weiter möglich |
| 5 | As a judge, I want that I can log a lead attempt hold by hold with the climbing time, so that the result and time are recorded without writing. | Start, Griff, Doppeltipp-Schutz, Halten für Top, Ende mit „n“ oder „n+“, Zeitablauf, Zeitkorrektur im Finale, Protokoll, Nachtragen |
| 6 | As a judge, I want that I must check and sign before results are final, so that the protocol matches what I confirmed. | Prüfliste mit allen Bedingungen; DNS-Regel für Boulder 1; Unterschrift mit Mindestlänge; Sperre; Wieder öffnen erzeugt Änderungsvermerk |
| 7 | As a judge, I want that I can send a signed jury protocol as a PDF on competition day, so that the scorer receives it immediately. | Aufbau wie Beispiel-PDFs; Hoch- und Querformat; Mehrseitigkeit; Fußnoten; Notizen; Logo; Dateiname; Teilen mit Rückfall auf Speichern |
| 8 | As a judge, I want that my device only scores the boulders assigned to me, so that several judges can work at the same time. | Auswahl in der Eingabe; „nur auswerten“; fremde Boulder gesperrt; Hinweis „Noch offen“; Teil-Protokoll ohne Platz und Gesamt |
| 9 | As a jury president, I want that setup and results travel between devices by QR code or WhatsApp link without a server, so that data of minors never leaves the devices. | Kodierung zeichengenau; Vorschau und Abweichungen; fremder Wettbewerb abgelehnt; Fragment wird entfernt; Kamera-Scan mit Rückfall; alte `/wertung`-Links; keine Netzwerkanfrage mit Daten |
| 10 | As a judge, I want that the app adapts to phone, tablet and desktop, so that I can use whatever device is at the wall. | Vier Layouts gemäß 8.4; Tippflächen; Bildvergleich mit `reference/screens/` |
| 11 | As a visitor, I want that the page carries the WallJudge logo and is found at /walljudge, so that I recognise the tool and old links keep working. | Logo-Größen je Zustand; Favicon und Metadaten; Weiterleitung von `/wertung` |
| 12 | As a judge using a keyboard or screen reader, I want that every control is reachable and announced, so that I can score without a touch screen. | Fokus sichtbar; Tabs und Rückfrage per Tastatur; Rollen und Ansagen; Kontrast; keine Anfrage an fremde Hosts |

Die Tabelle nennt nur den Kern. Schreibe die Kriterien in jeder Story aus, ein prüfbarer Satz je Kriterium.

---

## 11. Tests

- **Reine Funktionen:** `golden.json` ist die Soll-Vorgabe. Schreibe datengetriebene Tests, die jede Zeile daraus prüfen. Die Eingabefelder in `golden.json` sind lesbar benannt; wie sie auf den Prototyp abbilden, steht in `erzeugen.js`.
- **Referenztests:** Übertrage die sieben Dateien aus `reference/tests/` in das Test-Framework des Repos und richte sie auf deinen Code. Sie decken ab: Vergleich mit einer offiziellen Ergebnisliste (20 Athleten, Namen durch Kürzel ersetzt), Zonen-Tie-Break, Speichern und Zeitlimits, Austausch zwischen drei Geräten, Links, Logo und PDF, PDF-Erzeugung.
- **Oberfläche:** Tests für die Abläufe aus Abschnitt 6 mit den Werkzeugen, die das Repo schon nutzt.
- **Kein Server:** Ein Test belegt, dass beim Bedienen der Seite keine Anfrage mit Wettkampfdaten und keine Anfrage an fremde Hosts entsteht.
- **Zeit:** Tests steuern die Uhr (Boulderzeit, Kletterzeit, 700-ms-Sperre, 2-Sekunden-Halten), sie warten nicht in Echtzeit.

---

## 12. Abweichungen vom Prototyp

Nur diese Punkte setzt du anders um als im Prototyp:

| Thema | Prototyp | Umsetzung |
|---|---|---|
| Schriften | `<link>` zu Google Fonts | lokal ausgeliefert, keine fremden Hosts |
| Layout | Eigenschaft `layout`, feste Artboard-Größen | Breakpoints aus 8.4, normale Seitenhöhe |
| Speicherschlüssel | `wertung-v1` | `walljudge-v1` (es gibt keine Bestandsdaten) |
| Beispieldaten | Szenarien (`seed`, `tieSet`, `leadSet`, `sampleSig`), „Beispiel laden“ | nicht in der ausgelieferten Seite; in Tests als Fixtures erlaubt |
| Ungenutzter Code | Was `renderVals()` berechnet, das Template aber nicht anzeigt: `needCalc`, `why`, `paneTabs`, `bars`, Tabs `braucht` und `ueben`, `goPractice`, `finalToggle` | nicht portieren; maßgeblich ist, was das Template verwendet |
| Tastaturfokus | fehlt | ergänzen (Abschnitt 9) |
| Weiterleitung | – | `/wertung` → `/walljudge` |
| Kamera-Dialog | per `document.createElement` gebaut | als Komponente, gleiches Verhalten und gleiche Texte |

---

## 13. Abnahme

Fertig ist die Umsetzung, wenn:

1. alle Stories geschlossen sind und jedes Akzeptanzkriterium einen grünen Test hat,
2. alle Fälle aus `golden.json` und die sieben übertragenen Referenztests grün sind,
3. Lint und Produktions-Build ohne Fehler durchlaufen,
4. die Seite im Produktions-Build keine Anfrage an fremde Hosts stellt,
5. ein Durchlauf von Hand klappt: Setup anlegen, per Link an ein zweites Browserfenster verteilen, dort Boulder wählen und werten, unterschreiben, Ergebnisse zurückgeben, einlesen, Jury-Protokoll speichern,
6. die Bildschirme in den vier Breiten den Vorlagen in `reference/screens/` entsprechen,
7. `README` und `CHANGELOG` den Stand beschreiben und jede Story ihre eigene Version hat.

Berichte mir am Ende: die Liste der Stories mit Version und Pull Request, was du anders gelöst hast als hier beschrieben und warum, und was du nicht prüfen konntest.
