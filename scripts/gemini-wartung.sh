#!/usr/bin/env bash
# 48h-Wartung: Gemini Backup prüft FocusForge, ohne Änderungen ohne Go.
cd /c/Users/info/focus-forge || exit 1
CLI="/c/Users/info/AppData/Local/Programs/ai.opencode.desktop/resources/opencode-cli.exe"
PROMPT=$(cat <<'EOF'
FocusForge 48h-Wartung für Gem. Lies zuerst AGENTS.md, README.md, docs/team/hy4free/INSTRUCTIONS.md, docs/MATRIX.md und docs/team/hy4free/GEMINI-BACKUP.md – dort steht die komprimierte Übergabe.
Prüfe:
1. config.version gegen sw.js CACHE – bei Drift nur melden, nicht eigenmächtig bumpchen.
2. Letzte Commits und offene Änderungen auf halbfertige Pfade.
3. Tote data-view/data-* Ziele gegen window.Views.
4. Neue hardcoded UI-Texte ohne DE/EN/ES-Eintrag.
5. Sync-/Login-Pfade: lastView, pullState/pushState, Versionswache – keine Fehlerkette, kein alter Cache.
6. TODO/FIXME und stumme toast-only Buttons.
7. Supabase-/Auth-Hinweise – niemals Key-Werte oder Credentials ausgeben, auch nicht teilweise.
Keine Code-Änderung ohne ausdrückliches Go von Marcel oder Muse. Du bist Backup unter Hy4free, nicht Master.
Bericht kurz: gefunden / vermutet / dringend / nicht dringend. Ende immer mit "Noch übrig:".
Ziel: "Scheiße fließt nach unten" verhindern – Probleme nicht nach unten delegieren, sondern sichtbar machen.
EOF
)
"$CLI" run --continue --session ses_d7c8b2983ffedi6oOduauv3rLN -m google/gemini-3.5-flash-lite "$PROMPT"
