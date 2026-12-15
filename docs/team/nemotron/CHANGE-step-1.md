# CHANGE-step-1: Kein stilles Scheitern bei Pflichtfeldern

> Für: Nemotron 3 Ultra · Priorität: P0 (kritisch) · Reihenfolge: zuerst dieser Step
> Vorher lesen: `docs/team/nemotron/README.md`, `AGENTS.md`, `docs/WORKING-PRINCIPLES.md`

## Problem (als Erstnutzer beobachtet)

- Willkommen-Screen: Avatar gewählt, kein Name, Klick auf „Los geht's“ → nichts passiert sichtbar.
- Aufgaben-Screen: Klick auf „Hinzufügen“ bei leerem Feld → keine klare Meldung.
- Start-Dialog: Klick auf „Weiter“ bei leerem Hauptfeld → keine klare Meldung.

Kein Fehlertext, kein roter Rahmen, keine Erklärung. Der User denkt
„App kaputt“ oder „ich habe falsch geklickt“ und gibt auf.
Gerade Prokrastinierer geben sich selbst die Schuld und brechen ab.

## Aufgabe

- [ ] Bei jedem Pflichtfeld: Wenn es leer ist und der Haupt-Button geklickt wird,
      eine sichtbare Fehlermeldung **direkt unter dem Feld** anzeigen.
- [ ] Feld zusätzlich visuell markieren (z. B. oranger/roter Rahmen).
- [ ] Fokus automatisch ins fehlerhafte Feld setzen, ggf. dorthin scrollen.
- [ ] Fehlermeldung verschwindet, sobald der User anfängt zu tippen.
- [ ] Exakte deutsche Texte verwenden (EN/ES-Übersetzungen nach i18n-Regeln ergänzen):
  - Name: `Gib einen Namen ein – oder tippe auf „Überspringen“.`
  - Aufgabe: `Schreib kurz die Aufgabe, z. B. „E-Mail an …“.`
  - Start-Dialog: `Schreib die eine Sache hin, mit der du anfangen willst.`
- [ ] Prüfen, ob es weitere Formulare mit Pflichtfeldern gibt, und dort genauso verfahren.
- [ ] `sw.js`-Cache-Version hochzählen.

## Nicht ändern

- Keine neuen Pflichtfelder einführen. „Überspringen“ bleibt immer möglich.
- Keine Inhalte oder Funktionen löschen.
- Kein Schuld-Ton in Fehlermeldungen. Freundlich, konkret, mit Ausweg.

## Akzeptanzkriterien

- [ ] Kein Button in der App reagiert auf einen Klick mit „gar nichts“.
- [ ] Jede Fehlermeldung sagt dem User, was er konkret tun soll (inkl. Ausweg).
- [ ] Test mit geleertem localStorage: Willkommen ohne Name → Meldung erscheint,
      „Überspringen“ funktioniert weiterhin.
- [ ] Test Aufgaben: leer hinzufügen → Meldung; Aufgabe eintragen → funktioniert wie vorher.

## Bericht zurück (genau dieses Format)

```text
STEP 1 FERTIG / BLOCKIERT
Geänderte Dateien: ...
Sichtbare Änderung für den User: ...
Akzeptanzkriterien getestet: ja/nein, wie: ...
Offene Punkte / Unsicherheiten: ...
```

Danach STOPP. Step 2 erst nach Rückmeldung von Marcel/Muse.
