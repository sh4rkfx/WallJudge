# WallJudge – Übergabe an Claude Code

- `PROMPT.md` ist der Auftrag. Gib ihn Claude Code als erste Nachricht oder verweise darauf: „Lies docs/walljudge-handoff/PROMPT.md und setze den Auftrag um.“
- `reference/` enthält den Prototyp, Soll-Daten, Tests, Bildschirmfotos, Beispiel-PDFs und das Logo. `PROMPT.md` erklärt jede Datei.

Prüfen, ob die Vorlage in sich stimmt:

```
for f in reference/tests/*.js; do node "$f" > /dev/null && echo "ok $f"; done
node reference/golden/erzeugen.js
```
