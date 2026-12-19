# FocusForge – Agent Instructions

## Project Overview
Vanilla JS PWA for focus, gratitude and self-awareness. Offline-first, no build step,
deployed to GitHub Pages. UI languages are a fixed set: **DE / EN / ES**. No runtime
machine translation, no forced account; Supabase access is optional and opt-in.

## Key Commands
- **Run locally**: open `index.html` directly, or serve the folder (`npx serve .`)
- **Deploy**: push to `main` → GitHub Pages serves from root
- **Every deploy**: bump `const CACHE = 'focusforge-vXX'` in `sw.js`

## Architecture
- `index.html` loads scripts in this order: `i18n.js` → `i18n-strings.js` → `config.js`
  → `sync.js` → `resources.js` → `store.js` → `methods.js` → `audio.js` → `confetti.js`
  → `views.js` → `app.js`
- **State**: `Store` (localStorage wrapper) in `js/store.js`, key `focusforge_state_v1`
- **Routing**: `App.navigate(view)` in `js/app.js`; views are functions in `window.Views`
- **i18n**: dictionaries `de`/`en`/`es` in `js/i18n.js`; hardcoded-string map in
  `js/i18n-strings.js` (also `de`/`en`/`es`). Language button cycles de → en → es.
  Method names/descriptions exist only in de/en and fall back to **de** for es.
- **Methods**: 20 in `js/methods.js` (`window.METHODS`, `methodById`, `methodName`, `methodDesc`)
- **Views**: Home, Mindset, Fokus, Aufgaben, Tagebuch, Gesundheit, Insights,
  Einstellungen, Gateway, Schattenarbeit, Wahre Alchemie, Selbsttests, Beziehungen,
  Ziele & Vision, Finanzen, Lernen, Kreativität, Habits, Gesamt/Map
- **Resources**: static curated links in `js/resources.js` – no affiliates, no tracking

## Team

- Marcel entscheidet, ist aber Overlord und will korrigiert werden – Chaos managen statt nur nicken.
- Muse prüft als Erstnutzerin, ordnet UI/Reihenfolge und ist kritisch bis ungefiltert; das ist erwünscht.
- Fragt Marcel Hy4free direkt nach einer Meinung, antwortet Hy4free selbst – Muse mischt sich nicht ein.
- Hy4free ist Chef der App: baut, prüft, widerspricht, darf falsch zugeordnete Jobs ablehnen.
- **Gem** (Gemini) ist Wartungs-/Ersatzkraft unter Hy4free (48h-Cron, eigene Session), nie Master.
- Nemotron ist raus. Details: `docs/team/hy4free/INSTRUCTIONS.md`.

## Current principles (non-negotiable)
- Tiefe statt Breite. Keine 20. App, keine neuen Themenfelder.
- Spiegel statt Führung – wir sagen nicht, was zu tun ist.
- Kein Funnel, kein Popup, kein Gating. Alles ist frei erreichbar.
- **Drei Startwege, höchstens drei:** „Ich weiß schon, was ich will" (`goalpath`),
  „Hinschauen" (Spiegel), „Aufrichten" (Dankbarkeit/Atem/Gateway). Dankbarkeit ist einer
  davon, nicht mehr der zwingende erste Schritt. Kein Marmeladen-Paradoxon.
- Journey: Dankbarkeit → Fokus → Aufgabe → Tagebuch → Gesundheit → Sehen.
  Schritte sind anklickbar, nicht freigeschaltet.
- Gesundheit ist eine Journey-Stufe, **nicht** hinter Bedingungen.
- Kein Schuld-Tracking, kein "Streak stirbt", kein Leaderboard. Streak-Zähler sind aus UI entfernt (State bleibt intern).
- Nach dem Speichern einer Notiz erscheint ein allgemeingültiges Handlungsangebot – keine Textanalyse, kein KI-Call.
- One-screen rule: wenn der Mensch etwas nicht beantwortet, liegt es oft daran, dass
  er nur einen Screen sieht. Gern erinnern, außer es ist völlig trivial.
- Optionaler Zugang oben rechts. Kein Pflicht-Login. Passwort nicht wiederherstellbar.
- **Jede Antwort endet mit „Noch übrig:"** – einer kurzen Liste offener Punkte. Nie weglassen.
- **Start ist eine Wahl, kein Tor:** drei Wege nebeneinander, danach erst die Navigation.
  Kein Zwang zum Spiegel, aber auch keine vierte Option. Regel steht in
  `docs/team/hy4free/INSTRUCTIONS.md`.
- **Resume:** `lastView` lokal speichern; beim Laden dort weitermachen, nicht zum Start zurückschicken.
- **Magic Moment:** `js/mirror.js` – abhängige Fragen in Mindset → drei echte Empfehlungen.
  Das ist der erste „die kennt mich"-Moment; höchste Sorgfalt.
- **Portionen:** Gramm **und** haushaltsübliche Menge (`js/foods.js`), bei Mahlzeiten gespeichert und angezeigt, keine Nährwertzahlen.
- **Magic-Moment-Pfade:** `gesundheitStress` → Trainings-Tagebuch + Ido Portal + 7-Tage-Check. Kein Score zuerst; «kein Urteil von außen».
- **Trainings-Tagebuch:** `training` im Dropdown unter Gesundheit, State `trainingLog`, kein Plan/Vergleich.
- **Login-Resume:** nach Supabase-Pull `App.navigate(cloud.lastView)` statt `home()`; `lastView` liegt im sync-Blob.
- **7-Tage-Check:** Reflexion erst ab 7 notierten Tagen; Popup nur einmal (`bridgeSeen`).
- **i18n:** `applyI18n()` scannt auch `.modal-overlay`; dynamische Popups rufen es nach dem Einhängen auf.
- **Auto-Sync:** bei Navigation gedrosselt (60 s) und bei `visibilitychange=hidden` sofort, still und ohne UI.
- **Gesundheits-Reihenfolge:** Framework → Essensprotokoll-Menü → Körper-Check → Ziele/Tracker → Journey → YouTuber-Quellen ganz unten.
- **Entscheidung Popup:** nach der 7-Tage-Reflexion bewusst **ein** Popup (explizite Vorgabe), einmalig (`bridgeSeen`); der Food-Hinweis unten bleibt dauerhaft.
- **Verbindungen (Flow, nicht Funnel):** Stimmung ≤2 → Schattenarbeit-Link; Fokus-Differenz → Tagebuch; Bewegungs-Checks → Trainings-Tagebuch; Körper-Check „öfter" → Atem-Ritual; Ziel geändert → Warum ins Spiegel; jeder Selbsttest → genau ein passendes Tool.
- **Anti-Funnel:** ruhige Karte nach fünf Aktionen in einem Besuch, höchstens einmal pro Tag
  (`carePromptDate`); Alternative Auslösung am 7. Dankbarkeitseintrag. Kein Timer, kein Score,
  kein „Komm zurück". Sprache sachlich, nicht albern. Details in `docs/team/hy4free/INSTRUCTIONS.md`.
- **Home:** nur **eine** `moodCard` – doppelte ID entfernt.
- **Button-Gefühl:** jede Bestätigung führt sichtbar weiter (Navigation oder Scroll zum Ergebnis). Kein Toast-only-Button, kein toter Klick. Schnellfinder `?` ist lokal, ohne API und ohne Tokens.
- **Dropdown:** Gruppen heißen jetzt Themen („Sich organisieren & Produktivität", „Körper & Ernährung", „Mindset & Schattenarbeit", „Beziehungen, Ziele & Kreativität"); Fokus/Aufgaben/Dankbarkeit sind direkt erreichbar. Abstrakte Begriffe wie „Innenwelt" sind raus.

## Critical patterns
- Views start with `const st = Store.get()`, render via `html(...)`, then `applyI18n()`
- Feedback: `toast(msg)`, `AudioFX.click/success/chime()`, `Confetti.burst()`
- Mutations: `Store.update(s => { s.key = val })` → saves automatically
- After XP changes: `recalcLevel(s)`
- `navigate()` has an error boundary and redirects to onboarding if `!st.onboarded`

## File structure
```
index.html          structure, topbar, dropdown
css/styles.css      dark/light, responsive
js/i18n.js          DE/EN/ES dictionaries
js/i18n-strings.js  translation map for hardcoded strings
js/store.js         State (defaultState includes lang, planSteps, startChoice, _lastMoodWhy)
js/methods.js       20 methods
js/audio.js         Web Audio (SFX + ambient), opt-in
js/confetti.js      confetti
js/views.js         all views
js/app.js           router, dropdown, guide, install, journey bar
js/config.js        constants, profiles
js/sync.js          optional Supabase sync
js/resources.js     curated expert resources
js/foods.js         offline curated food list for the Food view (no API, no photos)
sw.js               service worker (bump cache on every deploy)
manifest.json       PWA manifest
assets/             icons
docs/               theory and working notes
```

## Common tasks
- **Add a view**: function in `views.js`, register in `window.Views`, add to dropdown
- **Add a method**: `window.METHODS` entry with `id`, `icon`, `color`, `dur`, `bestFor`,
  `name{de,en}`, `desc{de,en}`
- **Add UI text**: prefer `data-i18n` + key in both i18n files; for hardcoded strings add
  a DE/EN/ES entry to `js/i18n-strings.js`
- **Change state shape**: update `defaultState` in `store.js`

## Gotchas
- Service worker caches aggressively – always bump `sw.js` on deploy
- `navigate()` redirects to onboarding when `!st.onboarded` – test with cleared localStorage
- Dropdown accordion: one group open at a time (`app.js`)
- Install prompt: onboarded + 3+ sessions + not dismissed
- Daily reminder: `Notification` API, requires permission
- Sound off by default (`settings.soundOptIn`)
- Mood-why note is stored quietly in `_lastMoodWhy` – no toast, no scoring
- `isHealthUnlocked()` in `app.js` is a legacy helper and is **not** used for gating
