# Memo Adversary Recheck – 26.12.2026

Stand: `cccda84` / SW **v111**. Prüfung gegen die eigene Regel 2
(`INSTRUCTIONS.md`): ein Claim muss **Kontext, Konsequenz, Korrektur** überleben.
Diese Datei ist selbst falsifizierbar – bei Code-Änderung ist sie veraltet, nicht „weiter gültig".

## Widerlegbare Widersprüche, die ich selbst gefunden und korrigiert habe

1. `GEMINI-BACKUP.md` behauptete „immer Home nach Anmeldung"; Code (`js/views.js`,
   `showAccessModal`) navigiert seit `1ecc0cb` auf `mindset`. Korrigiert.
2. `INSTRUCTIONS.md` präsentierte das Drei-Wege-Start-Layout als aktuell; seit
   `d9ebffe`/Step 3 hat Home **eine** dominante Aktion, der Rest ist eingeklappt.
   Als historisch markiert, nicht gelöscht.
3. `NEXT-from-Hy4free.md` und `GEMINI-BACKUP.md` führten Marcels Punkte weiter,
   obwohl er sie am 26.12. gelöscht hat. Entfernt.

## Verifizierte Fakten ohne Auftrag (keine To-Dos, nur Spur)

- `AGENTS.md` sagt weiter „Login-Resume: nach Supabase-Pull `App.navigate(cloud.lastView)`
  statt `home()`", während der Login im Code immer auf `mindset` landet. `AGENTS.md`
  ist keine Datei unter `docs/team/hy4free/` – nicht von mir geändert.
- `Store.reset()` löscht den lokalen Zustand; bereits in Supabase hochgeladene Zeilen
  bleiben dort unverändert.
- Der Krisen-Hinweis in DE und EN nennt die deutschen Nummern (0800 111 0 111 /
  116 123 / 112); ES ist auf DE eingefroren.
- `streak` wird intern weiter fortgeschrieben (`updateStreak`), ist aber nirgends
  sichtbar. Kein sichtbarer Claim, kein sichtbarer Widerspruch.
- Fokus-Pause: `startBtn` bleibt deaktiviert, zeigt „Pausiert"; `pauseBtn` schaltet
  auf „Fortsetzen". Kein doppelter Start, kein toter Klick.

## Prüfung der eigenen Regeln (1–7)

Jede Regel in `INSTRUCTIONS.md` ist mit Bedingung und Falsifikator prüfbar; keine
behauptet Certainty. Regel 2 gilt auch für diesen Recheck: fällt eine Änderung in
`js/views.js`, `js/store.js` oder `AGENTS.md`, ist die obige Spur zu korrigieren,
nicht zu verteidigen.
