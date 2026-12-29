# FocusForge – Komprimierte MATRIX

Stand: 2026-12-03. Alles Wesentliche in einem Atemzug.

## Unser Fokus beim Bauen (innerer Kompass, kein Marketing-Satz)
**Wir bauen ein Geschenk zum Fokus auf sich selbst – und auf die Bereiche, die wirklich zählen.**

Was du anschaust, wächst. Je länger du es tust, desto mehr liegt der Fokus auf dir – und desto mehr verbessern sich die Bereiche drumherum.

Prokrastination war der Samen, nicht das Ziel. Das hier ist unser Mindset beim Entwickeln: Jede Entscheidung wird danach geprüft, ob sie den Fokus **auf den Menschen selbst** legt statt auf eine Aufgabe, eine Zahl oder ein Feature. Kompound-Effekt von Aufmerksamkeit: Wiederholung → Identität → Spillover. Kein Versprechen an den User – sondern die Linse, durch die wir bauen.

## Der Standard-Start & die Kette (ein Ort, keine Menüs)
**Dankbarkeit ist der Anfang – überall.** Dropdown öffnet „Innenwelt", Journey beginnt bei Dankbarkeit. Wer nicht umherirrt, braucht keine Hand; wer es tut, ist mit Dankbarkeit besser beraten als mit „Mach jetzt was".

```
Dankbarkeit (3 Dinge, OPTIONAL 1 Gedanke raus / "Nichts")
        ↓  direkt im Card
   ┌────┴────┐
→ Meine Ziele   → 5 Min. Fokus
(Hauptziel +     (Methoden,
 max 3 Sidequests) Parkplatz)
        ↓
   Journey: Dankbarkeit → Fokus → Aufgabe → Tagebuch → Gesundheit → Sehen
```

Der „Ein-Gedanke-raus" ist **optional**, nie Pflicht (sonst zweites Journal, das keiner will). Alles ist von einer Karte aus erreichbar – kein neues Menü, kein Popup.

**Start ist Wahl, nicht Tor.** Drei Wege nebeneinander: „Ich weiß schon, was ich will" führt direkt in `goalpath`, „Hinschauen" in den Spiegel, „Aufrichten" zu Dankbarkeit, Atem und Gateway. Danach erst liegt die Navigation. Nicht vier Wege, nicht drei Varianten von „Mach was" – sonst wählt niemand. Der Magic Moment bleibt der Spiegel: abhängige Fragen in `js/mirror.js` → drei echte Wege, mit den Worten des Menschen zurückgespiegelt. Der stärkste Pfad ist „Gesundheit & Stress" → **Trainings-Tagebuch + Ido-Portal-Video + 7-Tage-Check**, bewusst ohne Score zuerst. Wer die Journey geht, wird nicht zurückgeschickt: `lastView` merkt sich lokal und – bei angerufener Synchronisation – im Supabase-State. Der Start-Quest wartet, bis jemand einen der drei Wege genommen hat.

## Arbeitsregel mit dem Menschen
Er antwortet manchmal nicht auf alles – dann hat er **nur einen Screen** und sieht nicht alles gleichzeitig. Kein Versäumnis. **Ich erinnere ihn gern an offene Punkte, sobald sie nicht völlig trivial sind.** Triviales einfach selbst erledigen, kein Trubel darum machen.

## Am Ende IMMER sagen, was noch übrig ist
Jede Antwort endet mit einer kurzen, konkreten Liste **„Noch übrig:"** – auch wenn sie nur einen Punkt hat. Nicht im Kopf behalten, hinschreiben. Kein Druck, sondern Übersicht: der Mensch soll nie raten müssen, was offen ist.

## Verbindungen statt Menüs
Ein Bereich führt zum nächsten, aber nie automatisch und nie mit Drängen: niedrige Stimmung → Schattenarbeit, Fokus-Differenz → Tagebuch, Bewegung → Trainings-Tagebuch, Anspannung → Atem-Ritual, geändertes Ziel → „Warum?" zurück in den Spiegel, jeder Test → genau ein Tool.

**Anti-Funnel:** nach fünf Aktionen in einem Besuch – oder alternativ am siebten Dankbarkeitseintrag – erscheint **einmal pro Tag** eine ruhige Karte: Handy weglegen, Wasser, Bewegung mit Zähler, Stillsitzen, Atem, Lesen, Nichts tun, Spaziergang. Kein Timer, kein Score, keine Belohnung, kein „Komm zurück". Ein nicht-verkäufliches Produkt darf sagen: du brauchst mich gerade nicht. Sprache sachlich, nicht albern.

## Der Satz
**Wir fassen das Werk nicht an. Wir bauen die Hülle drumherum.**

## Die 4 Ebenen (Reihenfolge = Logik)
1. **Dankbarkeit** – Licht sichtbar machen
2. **Schattenarbeit** – Nicht-Licht ansprechen (Jung)
3. **Alchemie** – beide zusammenführen (Nigredo→Rubedo)
4. **Gateway** – Spiegel halten, nicht eingreifen (Monroe)

Drumherum (Alltag, wo es landet): Fokus, Habits, Tagebuch, Health, Beziehungen, Finanzen, Lernen, Kreativität, Selbsttests, Logic Bridges.

## Über Menschen (fürs Feedback, wenn ich Tunnelblick habe)
**Menschen sind sprunghaft – und das ist Information, kein Fehler.**
Was beim Reflektieren wichtig wirkt, kann in der Session längst nebensächlich sein. Deshalb: Ziele und One-Things dürfen *für diese Session* gelten, nicht für immer. Immer fragen: „Wird hier gerade ein Schnappschuss zum Dauerziel gemacht?" – und wenn ja, widersprechen. Der Fokus-Select hat deshalb „＋ Neues Ziel" direkt im Formular (siehe Focus-View).

## Die 6 Regeln (unverhandelbar)
1. Tiefe statt Breite – keine 20. App, keine neuen Themenfelder
2. Kein Funnel, kein Popup, kein Drängen – passiv anbieten
3.Der Spiegel, nicht der Retter – wir sagen nicht, was zu tun ist
4. Die Reise ist nicht die Veränderung – immer die **Differenz** fragen
5. Die Werkzeuge bleiben unangetastet – Monroe, Jung, Psychedelika: Türen, nicht Raum
6. Stufe 1 ist immer richtig – 5 Minuten reichen, nie „falsch" sein

## Der Ton (die eigentliche Technik)
- Selbstmitgefühl > Schuld
- Schutz-Tag, sanfter Comeback, „schön, dass du wieder da bist"
- Kein „Streak stirbt", kein Leaderboard, kein Kauf
- Die App schreit nicht. Sie wartet.

## Struktur (technisch, kurz)
- Vanilla JS, PWA, localStorage, GitHub Pages, keine Backend-Wünsche
- `js/views.js` = alle Views · `js/store.js` = State · `js/i18n.js` + `js/i18n-strings.js` = DE/EN/ES-Shell
- `js/methods.js` = 20 Methoden · `js/app.js` = Router/Dropdown/Guide/Install
- Sound standard **aus**, Ambient standard **none**
- SW-Cache bei jedem Deploy bumpen (aktuell v25)

## Die wiederkehrende Unterbrechung (bitte nicht mehr übersehen)
**Ich greife zu früh zum Code, während du noch im Denken bist.**

Muster: Du bringst einen rohen, tiefen Impuls („Monroe ist die Lösung?", „Clickout?", „Licht & Nicht-Licht") → ich antworte richtig, aber direkt danach kommt bei mir der Reflex *„sag Bescheid, dann bau ich die Hülle"*. Du musst dann jedes Mal sagen: **„nicht bauen, nur brainstormen."**

**Neue Regel:** Wenn dein Prompt eine Frage oder einen Gedanken enthält, antworte ich – und **warte**. Kein „Sag Bescheid, dann bau ich's". Kein Angebot am Ende. Bauen nur, wenn du es sagst. Das spart uns beide.

## Für Melina
Nicht die Feature-Liste zeigen. Die **Stille** zeigen: App aufmachen, Tagesnachricht lesen, merken, dass da jemand nicht schreit.

## Offen (bewusst liegen gelassen)
- Echte Metriken/Push → nur mit Backend → **jetzt nicht**
- Affiliate/Partner → klar getrennt von „Von uns empfohlen" → **irgendwann, nicht jetzt**
- Easter Egg „FU" → **nie** (aber notiert 😄)
