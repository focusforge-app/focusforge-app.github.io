# CHANGE-step-3: Home braucht einen dominanten nächsten Schritt

> Für: Nemotron 3 Ultra · Priorität: P0 (kritisch) · Erst nach Step-2-Bericht
> Vorher lesen: `docs/team/nemotron/README.md`, `AGENTS.md`, `docs/WORKING-PRINCIPLES.md`

## Problem (als Erstnutzer beobachtet)

Home zeigt gleichzeitig: drei Wege („Bei dir anfangen“, „Ziele anders
definieren“, „An mir arbeiten“), sechs nummerierte Schritte,
„Dein nächster Schritt“, „Mein Plan“, Hilfe, Stimmung/Energie, „Meine Ziele“.
Alles konkurriert, nichts führt. Der User muss sich erst selbst einordnen,
bevor er irgendetwas tun kann.

Design-Prinzip: Menschen werden von Aufmerksamkeitspunkten geleitet,
nicht von Logik. Ein Screen = ein Aufmerksamkeitspunkt = ein nächster Schritt.

## Aufgabe

- [ ] Oben auf Home **eine** Hauptkarte: „Dein nächster Schritt“.
- [ ] Diese Karte zeigt genau eine Aktion, abhängig vom Fortschritt (Step 2), z. B.:
  - Nichts gemacht: `Was schiebst du gerade auf?` → Button: `Anfangen (1 Minute)`
  - Reflexion gemacht, kein Timer: `Bereit für 5 Minuten Fokus?` → Button: `5 Min starten`
  - Timer gemacht: `Eine Aufgabe festhalten` → Button: `Aufgabe hinzufügen`
  - Logik an vorhandene Schritte anpassen, einfach halten.
- [ ] Nur der Button dieser Hauptkarte ist gefüllt türkis.
- [ ] Die drei Wege und sechs Schritte darunter unter eine ruhigere
      Überschrift stellen: `Andere Wege` bzw. `Deine Reise im Überblick`.
- [ ] Doppelte Inhalte nicht löschen, nur visuell unterordnen
      (kleiner, neutralere Rahmen, kein gefülltes Türkis).
- [ ] Neue Texte mit DE/EN/ES-Einträgen nach i18n-Regeln.
- [ ] `sw.js`-Cache-Version hochzählen.

## Nicht ändern

- Start bleibt immer Mindset/Selbstreflexion (siehe `AGENTS.md`).
  „Ziele anders definieren“ liegt darunter, nicht daneben.
- Kein Gating: Alle Bereiche bleiben frei erreichbar.

## Akzeptanzkriterien

- [ ] Ein neuer User kann in unter 3 Sekunden sagen, was er als Nächstes tun soll.
- [ ] Auf Home gibt es genau einen gefüllt-türkisen Button.
- [ ] Alle bisherigen Bereiche sind weiterhin erreichbar.

## Bericht zurück (genau dieses Format)

```text
STEP 3 FERTIG / BLOCKIERT
Geänderte Dateien: ...
Sichtbare Änderung für den User: ...
Akzeptanzkriterien getestet: ja/nein, wie: ...
Offene Punkte / Unsicherheiten: ...
```

Danach STOPP. Step 4 erst nach Rückmeldung von Marcel/Muse.
