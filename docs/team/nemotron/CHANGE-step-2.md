# CHANGE-step-2: Fortschritt zählt, was der User getan hat

> Für: Nemotron 3 Ultra · Priorität: P0 (kritisch) · Erst nach Step-1-Bericht
> Vorher lesen: `docs/team/nemotron/README.md`, `AGENTS.md`, `docs/WORKING-PRINCIPLES.md`

## Problem (als Erstnutzer beobachtet)

User macht die Mindset-Reflexion (Schritt 1) und startet/stoppt den
Fokus-Timer (Schritt 2). Auf Home steht danach trotzdem: `0 von 6 unterwegs`.

Die App sagt dem User damit: „Deine Anstrengung hat nicht gezählt.“
Für die Zielgruppe ist das das Gegenteil von Motivation.

## Aufgabe

- [ ] Fortschritt pro Journey-Schritt im localStorage speichern.
      Bestehende State-Keys wiederverwenden, falls vorhanden; sonst neue Keys
      additiv in `defaultState` (`js/store.js`) ergänzen. Alte gespeicherte
      Daten dürfen nicht brechen (Abwärtskompatibilität).
- [ ] Mindestens diese Ereignisse zählen:
  - Reflexion („Dein Spiegel“) angesehen → Schritt 1 erledigt
  - Fokus-Timer gestartet (auch wenn gestoppt) → Schritt 2 begonnen
  - Aufgabe hinzugefügt → Schritt 3 begonnen
  - Tagebuch-Eintrag gespeichert → Schritt 4 begonnen
  - Gesundheit beantwortet → Schritt 5 begonnen
  - Insights/Auswertung geöffnet → Schritt 6 begonnen
- [ ] Anzeige auf Home entsprechend ändern, z. B.:
      `2 von 6 begonnen` oder `Schritt 1 erledigt · Schritt 2 begonnen`
      (EN/ES nach i18n-Regeln ergänzen).
- [ ] Nach Reload muss der Fortschritt erhalten bleiben.
- [ ] `sw.js`-Cache-Version hochzählen.

## Nicht ändern

- Kein Schuld-Tracking, kein „Streak stirbt“, kein Leaderboard.
- Fortschritt ist Anerkennung, kein Druckmittel. Keine roten Warnungen
  für nicht gemachte Schritte.

## Akzeptanzkriterien

- [ ] Nach Reflexion + Timer-Start zeigt Home **nicht** mehr `0 von 6`.
- [ ] Reload ändert den angezeigten Fortschritt nicht zurück.
- [ ] Alter User mit gespeichertem State: App lädt ohne Fehler, Daten bleiben.

## Bericht zurück (genau dieses Format)

```text
STEP 2 FERTIG / BLOCKIERT
Geänderte Dateien: ...
Sichtbare Änderung für den User: ...
Akzeptanzkriterien getestet: ja/nein, wie: ...
Offene Punkte / Unsicherheiten: ...
```

Danach STOPP. Step 3 erst nach Rückmeldung von Marcel/Muse.
