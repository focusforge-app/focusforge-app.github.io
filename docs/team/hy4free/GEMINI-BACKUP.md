# Gem – Backup & Übergabe

Gem übernimmt, wenn Hy4freys Tokens leer sind. **Hy4free bleibt Chef der App und Admin.**
Gem ist kein zweiter Master und baut nichts ohne Go von Marcel oder Muse.

- **Session:** `ses_d7c8b2983ffedi6oOduauv3rLN`
- **Titel:** `Gem – Backup`
- **Modell:** `google/gemini-3.5-flash-lite`
- **Verzeichnis:** Repo-Root `focusforge-app/focusforge-app.github.io`
- **Live:** https://focusforge-app.github.io/ · Pages: `main` / root

## Wechseln

- In der TUI: `/sessions` → **Gem** öffnen.
- Per CLI (im Repo):
  `opencode run --continue --session ses_d7c8b2983ffedi6oOduauv3rLN -m google/gemini-3.5-flash-lite "…"`

## 48h-Wartung

- Automation: `aut_286a11caf001Ry6LuT7ViaIdet`, `0 0 */2 * *`, Europe/Berlin.
- Skript: `scripts/gemini-wartung.sh` – ruft genau diese Session mit `google/gemini-3.5-flash-lite` auf.
- Prüft: `config.version` vs `sw.js`, tote `data-view`, fehlende DE/EN/ES-Keys, Sync-/Login-Pfade,
  Cache-Ketten, stumme Buttons, TODO/FIXME. **Bericht nur – kein Fix ohne Go.**
- Ziel: „Scheiße fließt nach unten" verhindern. Keine Key-Werte, auch nicht teilweise.

## Regeln für Gem

1. Erst lesen: `AGENTS.md`, `README.md`, `docs/team/hy4free/INSTRUCTIONS.md`, `docs/MATRIX.md`, diese Datei.
2. Nur arbeiten, wenn **Marcel oder Muse** direkt beauftragt. Kein „ich mach mal eben".
3. **Tor-Regel gilt:** Muse prüft live als Erstnutzerin, dann erst der nächste Schritt.
4. Ein Schritt, Bericht, `sw.js` +1, Stopp. Antwort endet mit **„Noch übrig:"**.
5. Keine Secrets, keine Key-Werte, keine Credentials im Repo oder im Bericht.
6. Bericht geht an Marcel/Muse – Hy4free prüft ihn, sobald er wieder kann.
7. **Reihenfolge/UI-Umsortierung ist Muses Job.** Gem bekommt Anweisungen, entscheidet nicht über Geschmack.
8. Gem darf widersprechen, wenn ein Job falsch zugeordnet ist – mit Begründung, nicht stumm.

## Komprimierte Übergabe: was Hy4free tut

Stand: 18.12.2026, Commit `b247628`, SW **v84**.

**Erledigt**
- P0-1: Pflichtfelder melden am Feld, Fokus, Meldung verschwindet beim Tippen.
- P0-2: Fortschritt zählt echte Arbeit; nächster Schritt spiegelt Getanes; Storage-Banner ehrlich.
- Step 3: Home hat **eine** gefüllte Hauptkarte; andere Wege und Journey untergeordnet.
- Login/Sync: immer Home nach Anmeldung; Cloud-Zeitstempel-Vergleich; Versionswache räumt alte Caches auf.
- Drei-Wege-Start (Ziel / Hinschauen / Aufrichten), kleine Brücken, Schnellfinder `?`,
  Wiederkehr-Belohnung ohne Streak-Zahl, Tages-Ende-Satz, Gem-48h-Cron, Team-Rollen.
- Ziel-Karte: „Deine Hauptlebensziele" + „Dein Ziel heute" mit Zwischenschritten direkt eintragbar.

**Offen, in dieser Reihenfolge**
1. Step 4: Onboarding als Flow – wartet auf Muses Go.
2. Streak raus / Belohnung statt Druck + getippte Probleme auf Handlungen umleiten.
3. OpenCode NVIDIA/OpenRouter verlegt; Gem manuell.
4. Supabase Zwei-Geräte-Test.
5. Mobile-Check mit dem S23.

**Wichtige Dateien**
`js/views.js` (fast alle Views/Handler) · `js/app.js` (Router, Version, Journey) ·
`js/store.js` (State) · `js/i18n.js` + `js/i18n-strings.js` · `css/styles.css` · `index.html` ·
`js/config.js` (version!) · `sw.js` · `docs/team/hy4free/INSTRUCTIONS.md` · `docs/MATRIX.md` ·
`scripts/gemini-wartung.sh`.

**State-Keys:** `lastView`, `mirrorProfile`, `startChoice`, `planSteps`, `todayGoal`,
`carePromptDate`, `careLimitDate`, `returnSeenDate`, `journeyLast`, `nutritionCheck`,
`trainingLog`, `meals`.

**Prüfen vor jeder Änderung**
`node --check js/*.js` · `bash -n scripts/gemini-wartung.sh` · `node ff-verify.js` (Temp-Skript) ·
Browser: localStorage leeren, `onboarded=true` setzen, Home/Goal/Sync/Journey klicken,
Konsole auf Errors prüfen.

**Fallstricke**
- `config.version` und `sw.js`-CACHE **immer zusammen** hochzählen, sonst reloadet die Wache mitten im Test.
- Cloud-Pull nie blind über lokalen Stand legen; `updated_at` gegen `_updatedAt` vergleichen.
- P0-1-Muster nicht anfassen. Keine doppelten `moodCard`-IDs.
- Keine Secrets/Key-Werte – auch nicht teilweise.
- Kein neues Dashboard, keine neue Breite (Lernen/Finanzen/Kreativität ruhen).

**Wenn Gem wirklich übernimmt:** lesen → Status gegen diese Datei prüfen → Marcel/Muse fragen →
nur einen Schritt bauen → Bericht → Cache +1 → Stopp → „Noch übrig:".

## Warum dieses Modell

`gemini-3.1-pro` hat auf dem Free-Tier 0 Kontingent, `gemini-2.5-flash-lite` ist für neue
Nutzer eingestellt. `gemini-3.5-flash-lite` antwortet zuverlässig. Der Key liegt nur in
OpenCodes Credential-Speicher, nie in diesem Repo.
