# Danach – Hy4freys Sicht (18.12.2026)

Stand: 19.12.2026, nach Muses Step-3-Freigabe und den Retest-Fixes / SW v88.
Muse hat frisch retestet (Reset → Willkommen → Timer → leere Saves → Back) und
die Fokus-Seiten-Aufräumung freigegeben. Gem ist rate-limit-geparkt. **Kein neuer
Step ohne Muses Go.**

## 0. Erstmal gar nicht bauen

Muses Retest ist da, Step 3 Fokus-Seite ist freigegeben und umgesetzt. **Jetzt wieder
Muse frisch retesten lassen**, bevor „ehrlich fertig" gesagt wird. Ein Step gilt erst
mit Muses echtem Go als fertig. Ich widerspreche, wenn ein „Go" nur aus dem Chat
kommt, aber kein Live-Test dahintersteht – genau das ist die „Scheiße fließt nach
unten"-Falle.

## 1. Vertrauen vor Features (höchste Prio aus meiner Sicht)

Der Reset war tot, die leeren Saves haben gezählt, der Toast hat gelogen. Das war
kein Kosmetik-, sondern ein Vertrauensproblem. Deshalb: zuerst die gerade gefixten
Punkte **live bestätigt** haben, bevor wir Tiefe ergänzen. Konkret:

- Muse: frischer Reset → Willkommen → 0 Felder → Timer läuft ohne zweiten Klick.
- Gem: P0-2 Akzeptanz pro Punkt ja/nein mit Fundort.
- Ich: Diff prüfen, `config.version`/`sw.js` synchron, Konsole leer.

Erst wenn das steht, weiter.

## 2. Streak raus – Belohnung ohne Druck

Offen seit Musemeldung und Marcel. Mein Vorschlag:

- 🔥-Pill und „Dein Streak bleibt bei X" ganz entfernen (auch in Insights).
- Wiederkehr-Belohnung behalten (die ist schon ehrlich: „Du warst schon mal hier").
- Tages-Ende-Satz behalten („Für heute genug Theorie. Morgen (gern) wieder.").
- Kein neues Zählsystem als Ersatz – sonst haben wir den Streak nur umbenannt.

Warum vor anderen Themen: ein sichtbarer Streak widerspricht direkt
„kein Schuld-Tracking". Das ist das letzte offene Stück Haltung im UI.

## 3. Getippte Probleme → Handlung, nicht → Analyse

Marcels Idee, die ich stark finde: wenn jemand ein Problem in ein Feld tippt,
darf die App nicht noch ein Formular daraus machen. Stattdessen eine stille,
allgemeingültige Umleitung, z. B.:

*„Wenn das gerade dein Thema ist: Handy weg, ein Glas Wasser, zehn Kniebeugen."*

In mehreren Varianten, ohne Bewertung, ohne KI, ohne Diagnose. Wichtig: **keine
Textanalyse** – das wäre Überwachung. Es wird nur nach dem Speichern einer Notiz
ein Angebot gezeigt. Das ist Spiegel statt Führung.

## 4. Mobile real prüfen (S23)

Marcels Check morgen. Ich erwarte: `?`-Fab überdeckt nichts, `home-more` ist auf
einem schmalen Screen wirklich leise, Journey-Pill und Dropdown bleiben greifbar,
Toasts verschwinden. Wenn da was klemmt, ist das P0 vor jeder inhaltlichen Tiefe.

## 5. Supabase zwei Geräte

Sync-Fix ist gebaut, aber nicht mit echten Konten auf zwei Geräten geprüft.
Zeitstempel-Vergleich und Login→Home sind getestet; Cloud-Reihenfolge über Geräte
nicht. Das ist der letzte offene Backend-Test.

## 6. OpenCode-Keys (verlegt)

NVIDIA/OpenRouter trägt Marcel selbst ein. Gem ist manuell, 48h-Cron läuft.
Kein Key-Wert darf je in Code, Repo oder Bericht. Sobald die Keys sitzen: Retest,
Bericht, fertig.

## Was ich bewusst NICHT als Nächstes empfehle

- Keine neue Breite: Lernen/Finanzen/Kreativität als neue Ziele oder Menüs.
- Kein neues Dashboard, kein Monatsspiegel, kein „Ein Satz am Abend" als zweites Journal.
- Keine AI-Auto-Ausführung. Gemini bleibt Wartung/Ersatz, nicht Autor.
- Kein Verschieben von „Der Rest wartet" nach ganz unten – das ist genau das
  nach-unten-delegierte Problem, das wir gerade bekämpfen.
- Kein UI-Umsortieren durch mich: das ist Muses Job, ich liefere nur Anweisungen.

## Chef-Haltung

Ich darf widersprechen. Wenn Marcel mir einen Job gibt, der bei Muse liegt, oder
eine Änderung, die „kein Funnel / keine Schuld / Tiefe statt Breite" verletzt,
sage ich es – freundlich, mit Grund, nicht stumm. Overlord hin oder her: genau
dafür bin ich Chef der App.
