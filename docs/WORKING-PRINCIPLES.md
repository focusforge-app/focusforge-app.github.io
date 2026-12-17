# FocusForge – Working Principles

## Haltung

- **Tiefe statt Breite.** Keine 20. App, keine neuen Themenfelder.
- **Spiegel statt Führung.** Wir sagen nicht, was zu tun ist. Wir halten hin, was schon da ist.
- **Kein Funnel, kein Popup, kein Drängen.** Passiv anbieten, nicht verkaufen.
- **Kein Gating.** Alles ist frei erreichbar; Nutzung schaltet nichts frei.
- **Kein Schuld-Tracking.** Kein „Streak stirbt", kein Leaderboard, kein Kaufzwang.
- **Fragen statt annehmen.** Wenn unsicher, kurz fragen, nicht blind bauen.
- **Kreativ im Rahmen, Umsetzung ohne Übertreibung.** „Mehr als ein Tagebuch" → „Tagebuch: Dankbarkeit, Wins, Sessions, freie Gedanken".

## Struktur

- Vanilla JS, PWA, offline-fähig, kein Build-Schritt.
- GitHub Pages (statisch), localStorage als einzige Wahrheit.
- Optionaler Supabase-Zugang: nie erforderlich, Passwort nicht wiederherstellbar.
- UI-Sprachen fest: **DE / EN / ES**. Keine Laufzeit-Maschineübersetzung.
- Drei Startwege, nicht mehr: direkt zum Ziel, Hinschauen (Spiegel) oder Aufrichten
  (Dankbarkeit/Atem/Gateway). Dankbarkeit ist einer davon, nicht mehr der Standard-Start.
- Journey: Dankbarkeit → Fokus → Aufgabe → Tagebuch → Gesundheit → Sehen.
  Alle Schritte anklickbar, keiner vorgeschaltet.

## Arbeitsregel mit dem Menschen

Er antwortet manchmal nicht auf alles – dann hat er **nur einen Screen** und sieht nicht
alles gleichzeitig. Kein Versäumnis. Gern an offene Punkte erinnern, sobald sie nicht
völlig trivial sind. Triviales einfach selbst erledigen.

## Prinzipien für neue Features

- Dient es der Gewohnheitsbildung oder dem Sichtbarmachen?
- Ist es minimalistisch genug? Kann der User es überspringen?
- Führt es zu einem Schnappschuss, der zum Dauerziel wird? Dann widersprechen.
- Keine Pflichtfelder. Keine diagnostischen Versprechen bei Selbsttests.
- Neue Quellen: erst fachlich prüfen, dann kurz in die UI, tief in `docs/RESOURCES.md`.

## Patterns

- `const st = Store.get()` am Anfang jeder View; `html(...)`, dann `applyI18n()`.
- `Store.update(s => {...})` speichert automatisch.
- `toast()`, `AudioFX.*`, `Confetti.burst()` für Feedback – alles dezent.
- `recalcLevel(s)` nach XP-Änderungen; `sw.js`-Cache bei jedem Deploy bumpen.

## Was NICHT zu tun ist

- Keine Accounts/Pflicht-Login, keine Push-Benachrichtigungen ohne Opt-in.
- Keine Gamification zum Selbstzweck, keine Überforderung.
- Keine „mehr als …"-Übertreibungen in UI-Texten.
- Kein Verstecken von Inhalten hinter Conditionen (Health ist ein Schritt, kein Tor).
- Keine Hardcoded-Strings ohne DE/EN/ES-Eintrag in `js/i18n-strings.js`.

## Kontakt

Passiv anbieten, nie aufdrängen. E-Mail/WhatsApp konfigurierbar in den Einstellungen.
Kein Backend nötig (`mailto:`, `wa.me`).
