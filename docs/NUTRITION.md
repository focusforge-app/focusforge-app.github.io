# Ernährungsprotokoll – Dokumentation und Bauplan

Stand: 2026-12-14. Noch **nicht eingebaut**. Dies ist die Grundlage für den späteren Bau.

## Haltung

Gemäß „Fokus auf sich selbst": Das Protokoll ist ein **Spiegel**, kein Ernährungs-Coach
und keine Kontrolle. Es zählt nicht, bewertet nicht, nennt kein „gut/schlecht" und schreibt
keinen Plan vor. Es zeigt: *Das war da. So war's.* Die fachliche Tiefe liegt bei Melina
(Physio, Personal Trainer, Medizinische Trainerin, Gruppen-Fitness, Aqua, Ernährungsberatung).

Sätze, die gelten:
- „Was war da?" statt „Was war korrekt?"
- Kein Kalorien-Zähler als Standard. Zahlen nur, wenn der Mensch sie selbst will.
- Kein Schuld-Ton bei „ungesund". Kein Heilversprechen, keine Diagnose.
- Alles lokal. Kein Konto, kein Upload, kein Tracking.

## Zwei Eingabewege (beide optional)

### 1. Foto der Mahlzeit
- Foto wird **nur lokal** gespeichert (geplant: IndexedDB, nicht localStorage – der Speicher
  wäre sonst sofort voll).
- Vor dem Speichern verkleinern (Vorschlag: max. 640 px, JPEG ~0.7). Originale bleiben
  unangetastet auf dem Gerät; wir kopieren nur die komprimierte Version.
- Kein astrophysikalisches Recognition-Versprechen. Das Foto ist ein **Anker für Erinnerung**,
  kein automatischer Nährwert-Scanner.
- Export nur auf ausdrücklichen Wunsch, mit klarem Hinweis auf die Dateigröße.

### 2. Auswahl aus einer Datenbank („wie FDDB")
- **4free-Realität (wichtig):** die offizielle FDDB-API ist nicht frei öffentlich nutzbar
  (Aufruf der API-Seite ergab 403). Wir bauen **keinen** paid/key-basierten Dienst ein und
  verlangen keinen API-Key vom User.
**Primär** = eine kleine, **offline mitgelieferte Lebensmittelliste** (DE/EN/ES-Namen,
übliche Portionen, von Melina fachlich geprüft). Sie funktioniert offline und ohne Konto.

**Optional** = Suche in einer **offenen, key-freien Datenbank** (z. B. Open Food Facts,
primär für Fertigprodukte/Barcode). Nur **opt-in**, nie Standard, nie automatisch,
nie mit personenbezogenen Daten. Vor dem Bau erneut prüfen, ob die freie Nutzung
weiterhin ohne Key und ohne Nutzerkonto möglich ist.
- Für selbst gekochte Mahlzeiten bleibt die freie Textzeile der wichtigste Weg – ehrlicher
  als jede Datenbank.

## Datenmodell (Vorschlag)

```js
// in js/store.js defaultState
meals: [],   // [{id, date, time, type, photoId, foodId, text, amount, note, mood, goalId}]
// photoId zeigt auf IndexedDB (js/photoStore.js), nie auf einen externen URL
// foods: statische Liste in js/foods.js (kein Netz, keine API)
```
`goalId` verknüpft eine Mahlzeit mit einem vorhandenen Ziel (z. B. „gesundheit").
Das ist der „die haben ja auch Ziele"-Punkt: **Einträge können einem Ziel zugeordnet sein**,
aber sie bewerten es nicht. Im Ziel-Check-in erscheinen zugeordnete Mahlzeiten als Spiegel
(„In dieser Zeit war das da"), nicht als Score.

## Geplanter Bau (Reihenfolge)

1. `docs/NUTRITION.md` – diese Dokumentation (jetzt).
2. `js/foods.js` – kleine kuratierte Offline-Liste, DE/EN/ES, Portionen, keine Werbung.
3. `js/photoStore.js` – IndexedDB, Verkleinern, Löschen, Kapazitätsgrenze, kein Netz.
4. State: `meals` in `defaultState`; Import/Export-Regel für Fotos.
5. Health-View: Tab **Ernährung** – „Heute", „Mahlzeit hinzufügen", „Muster sehen".
6. Ziel-Verknüpfung: Auswahl `goalId` im Eintrag; Spiegel im Ziel-Check-in.
7. i18n DE/EN/ES für alle neuen Strings; SW-Cache bump; Browser-Test mit echtem Foto.
8. Erst danach – falls gewünscht – die **opt-in** Online-Suche. Nie vorher.

## Offene Fragen für Melina

- Welche Lebensmittel stehen in der ersten Offline-Liste? (Lieber 50 geprüfte als 500 ungeprüfte.)
- Sollen Portionen in Gramm, Handmaß oder haushaltsüblichen Einheiten erscheinen?
- Soll die Ziel-Verknüpfung automatisch das Haupt-Gesundheitsziel vorschlagen oder immer leer sein?
- Darf der „Muster sehen"-Teil Wochenmuster zeigen, oder wäre selbst das schon zu viel Bewertung?

## Regeln

- Keine Affiliates, keine Provision, kein Tracking, kein Heilversprechen.
- Keine Cloud-Speicherung von Fotos – auch nicht „nur temporär".
- Kein automatisches Auslesen von Fotos durch eine externe KI.
- Kurze UI-Zeile, Tiefe in dieser Datei und in `docs/RESOURCES.md`.
