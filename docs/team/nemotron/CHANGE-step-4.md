# CHANGE-step-4: Onboarding als ein Flow

> Für: Nemotron 3 Ultra · Priorität: P0 (kritisch) · Erst nach Step-3-Bericht
> Vorher lesen: `docs/team/nemotron/README.md`, `AGENTS.md`, `docs/WORKING-PRINCIPLES.md`

## Problem (als Erstnutzer beobachtet)

Reihenfolge aktuell: localStorage-Banner → Profil (Name/Avatar/Erinnerung/
WhatsApp-Hinweis) → nach „Überspringen“ direkt Mindset → später ein
„Willkommen“-Modal mit 5-Minuten-Regel → danach Home-Anleitung „1/3“ →
nach Reload noch ein „Dein Start in 3 Schritten“-Dialog.
Der User weiß nie, ob das Onboarding vorbei ist, und wird begrüßt,
nachdem er schon gearbeitet hat.

## Aufgabe

- [ ] Erster Durchlauf (neuer User, leerer localStorage) wird genau diese Reihenfolge:
  1. Kurzer Willkommens-Screen: ein Satz Nutzen + Button `Ohne Namen starten`
     (sekundär, leiser: `Profil einrichten`)
  2. Frage: `Was schiebst du gerade auf?` / Auswahl wie bisher in der Reflexion
  3. Ergebnis: „Dein Spiegel“ (Inhalt unverändert lassen, ist stark!)
  4. Ein Haupt-Button: `5 Min starten`
  5. Danach Home mit Hauptkarte aus Step 3
- [ ] Name/Avatar/Erinnerung/WhatsApp-Sicherung erst **nach** dem ersten Erfolg
      anbieten (z. B. leise Karte auf Home oder Einstellungen), nicht davor.
- [ ] Das verspätete „Willkommen“-Modal entfernen oder in Schritt 1 integrieren.
      Es darf nicht erscheinen, nachdem der User schon gearbeitet hat.
- [ ] Home-Anleitung („So findest du dich zurecht“) nur beim ersten Home-Besuch
      zeigen und überspringbar machen (`Überspringen` sichtbar).
- [ ] „Dein Start in 3 Schritten“-Dialog nach abgeschlossenem Onboarding
      nicht bei jedem Reload zeigen. Nur, wenn Onboarding nie abgeschlossen wurde.
- [ ] localStorage-Banner vereinfachen, kein „localStorage“ im Haupttext.
      Vorschlag: `FocusForge speichert alles nur auf deinem Gerät. Kein Konto, kein Tracking.`
      Button: `Verstanden` statt `OK`.
- [ ] Neue/geänderte Texte mit DE/EN/ES-Einträgen nach i18n-Regeln.
- [ ] `sw.js`-Cache-Version hochzählen.

## Nicht ändern

- „Dein Spiegel“ (`js/mirror.js`) inhaltlich nicht umschreiben.
  Das ist der „die kennt mich“-Moment, höchste Sorgfalt.
- Kein Pflicht-Login, kein Funnel, kein Gating.

## Akzeptanzkriterien

- [ ] Neuer User erreicht in unter 60 Sekunden den gestarteten 5-Minuten-Timer,
      ohne Name, Avatar, Erinnerung oder WhatsApp gesehen zu haben.
- [ ] Kein Dialog begrüßt den User, nachdem er schon etwas getan hat.
- [ ] Reload nach Onboarding zeigt Home, keinen Start-Dialog.
- [ ] Bestehende User mit gespeichertem State landen wie bisher (Resume bleibt).

## Bericht zurück (genau dieses Format)

```text
STEP 4 FERTIG / BLOCKIERT
Geänderte Dateien: ...
Sichtbare Änderung für den User: ...
Akzeptanzkriterien getestet: ja/nein, wie: ...
Offene Punkte / Unsicherheiten: ...
```

Danach STOPP. Weitere Steps (P1) kommen von Muse als neue CHANGE-Dateien.
