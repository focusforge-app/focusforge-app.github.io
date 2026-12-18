# Gemini Backup – Ersatz-Session

Zweck: Wenn Hy4freys Tokens leer sind, übernimmt Gemini. **Hy4free bleibt Admin und Chef.**
Gemini ist kein zweiter Master und darf nicht eigenmächtig bauen.

- **Session:** `ses_d7c8b2983ffedi6oOduauv3rLN`
- **Titel:** `Gemini Backup`
- **Modell:** `google/gemini-3.5-flash-lite`
- **Verzeichnis:** Repo-Root `focusforge-app/focusforge-app.github.io`

## Wechseln

- In der TUI: `/sessions` → **Gemini Backup** öffnen.
- Per CLI (im Repo):
  `opencode run --continue --session ses_d7c8b2983ffedi6oOduauv3rLN -m google/gemini-3.5-flash-lite "…"`

## 48h-Wartung

- Automation: `aut_286a11caf001Ry6LuT7ViaIdet`, `0 0 */2 * *`, Europe/Berlin.
- Skript: `scripts/gemini-wartung.sh` – ruft genau diese Session mit `google/gemini-3.5-flash-lite` auf.
- Prüft: `config.version` vs `sw.js`, tote `data-view`, fehlende DE/EN/ES-Keys, Sync-/Login-Pfade,
  Cache-Ketten, stumme Buttons, TODO/FIXME. Bericht nur – **kein Fix ohne Go**.
- Ziel: „Scheiße fließt nach unten" verhindern. Keine Key-Werte, auch nicht teilweise.

## Regeln für Gemini

1. Erst lesen: `AGENTS.md`, `README.md`, `docs/team/hy4free/INSTRUCTIONS.md`, `docs/MATRIX.md`.
2. Nur arbeiten, wenn **Marcel oder Muse** direkt beauftragt. Kein „ich mach mal eben".
3. **Tor-Regel gilt:** Muse prüft Step 1 live, dann erst Step 2.
4. Ein Schritt, Bericht, `sw.js` +1, Stopp.
5. Keine Secrets, keine Key-Werte, keine Credentials im Repo oder im Bericht.
6. Bericht geht an Marcel/Muse – und wird von Hy4free gegengeprüft, sobald er wieder kann.

## Warum dieses Modell

`gemini-3.1-pro` hat auf dem Free-Tier 0 Kontingent, `gemini-2.5-flash-lite` ist für neue
Nutzer eingestellt. `gemini-3.5-flash-lite` antwortet zuverlässig. Der Key liegt nur in
OpenCodes Credential-Speicher, nie in diesem Repo.
