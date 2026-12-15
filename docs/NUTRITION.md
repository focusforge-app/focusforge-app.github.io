# Ernährungsprotokoll – Dokumentation und Bauplan

Stand: 2026-12-14. Die **einfache Version ist eingebaut**; Breite und Usability werden am Ende korrigiert.

## Haltung

Gemäß „Fokus auf sich selbst": Der Foodtracker ist ein **Spiegel**, kein Coach, keine
Kontrolle. Er zählt nicht, bewertet nicht, nennt kein „gut/schlecht", schreibt keinen Plan
vor. Er zeigt: *Das war da. So war's.* Fachliche Tiefe: Melina (Physio, PT, Medizinische
Trainerin, Gruppen-Fitness, Aqua, Ernährungsberatung).

Sätze, die gelten:
- „Was war da?" statt „Was war korrekt?"
- Kein Kalorienzähler als Standard. Zahlen nur, wenn der Mensch sie selbst will.
- Kein Schuldton bei „ungesund". Kein Heilversprechen, keine Diagnose.
- Alles lokal. Kein Konto, kein Upload, kein Tracking.

## Was jetzt gebaut ist (einfache Version)

- Eigener Menüpunkt **🍽️ Food** unter „Fokus & Alltag", direkt nach Gesundheit.
- `js/foods.js`: kleine **offline** Lebensmittelliste (24 ganze Lebensmittel, DE/EN/ES),
  als Datalist und Schnellauswahl. Kein API, kein Tracking, keine Nährwertzahlen.
- `js/views.js` → `food()`: Mahlzeit hinzufügen (Typ, Text/Auswahl, optionales Ziel,
  optionale Notiz), Liste „Heute", Löschen.
- State: `meals: []` in `defaultState`; Import-Migration ergänzt.
- Ziel-Verknüpfung: `meal.goalId` zeigt auf ein vorhandenes Ziel. Die Mahlzeit bewertet
  das Ziel nicht – sie steht daneben. Das ist der „die haben ja auch Ziele"-Punkt.
- Verlinkung: Gesundheits-View hat eine Karte „🥗 Food – Ernährungsprotokoll".

## 7-Tage-Bewusstseins-Check (Gesundheitstests)

In `Selbsttests` gibt es jetzt einen Abschnitt **🩺 Gesundheitstests** mit einem
7-Tage-Check: pro Tag eine kurze Notiz („Was ist dir aufgefallen?"), lokal gespeichert
in `nutritionCheck`. Kein Score, keine Auswertung, keine Diagnose. Am Ende gibt es drei
Reflektionsfragen; danach öffnet eine kleine Brücke mit dem Hinweis auf den größeren
Tracker (Foodtool). Ganz unten steht dauerhaft klein:
*„Für Unterstützung bei der Selbstreflektion nutze unser Foodtool →"*.
Der Hinweis ist dezent und führt nicht aus der App/Session heraus. Die Reflexion öffnet sich erst nach **7 notierten Tagen**; die Popup-Brücke erscheint nur einmal (`bridgeSeen`). Entscheidung: das Popup **bleibt** (Melina hat es ausdrücklich gewollt), aber gedrosselt auf einmal; der kleine Hinweis unten ist die stille Dauerlösung.

**Gesundheit:** das Essensprotokoll steht direkt unter dem Framework, der **Körper-Check direkt darunter**; die kuratierten YouTuber-Quellen stehen bewusst ganz unten.

Mahlzeiten speichern die Portion (`g` + haushaltsübliche Menge) aus der Offline-Liste; sie erscheint in der Tagesliste. Das Trainings-Tagebuch (`training`) ist ein eigenes Submenü unter Gesundheit und im Spiegel-Pfad „Gesundheit & Stress" verlinkt.

## Bewusste Entscheidungen

- **Foto erst einmal raus.** Kein IndexedDB, kein Upload. Ein Foto kann später
  angebunden werden, falls wir AI außerhalb von Venice integrieren. Bis dahin ist
  das Foto kein Versprechen, das wir nicht halten.
- **FDDB ist kein Beispiel für eine freie API:** die offizielle API-Seite antwortet
  mit 403. Wir bauen **keinen** paid/key-basierten Dienst und verlangen keinen Key.
- **Gewählte freie Lösung:** offline mitgelieferte Liste statt externer Datenbank.
  Sie funktioniert offline, ohne Konto, ohne Netz, ohne Datensammlung.
- **Optional später (von Melina abgehakt):** eine offene, key-freie Datenbank
  (z. B. Open Food Facts, Fertigprodukte/Barcode) – nur opt-in, **dezent inline**,
  ohne die App oder die Session zu verlassen. Nicht jetzt gebaut.
- **Ressourcen:** Ido Portal bleibt, Liebscher & Bracht ist raus, Dr. Eric Helms
  ist rein (siehe `docs/RESOURCES.md`).

## Datenmodell

```js
// js/store.js
meals: [] // [{id, date, time, type, text, goalId, note}]
// js/foods.js: window.FF_FOODS = [{id, name:{de,en,es}}]
```
Keine Foto-ID, keine externen URLs, keine Makros.

## Noch übrig (bewusst liegen gelassen)

1. Foto/IndexedDB – erst bei echter AI-Integration außerhalb von Venice.
2. „Muster sehen" – bisher nur „Heute". Bewusst noch nicht gebaut, damit es kein
   Bewertungs-Dashboard wird.
3. ~~Portionseinheiten~~ – von Melina entschieden: **Gramm und haushaltsübliche Mengen** (in `js/foods.js` umgesetzt).
4. Soll die Ziel-Auswahl automatisch das Haupt-Gesundheitsziel vorschlagen?
5. ~~Optionale offene Datenbank-Suche~~ – von Melina abgehakt; falls später, nur dezent inline.
6. ~~Fachliche Gegenprüfung der Food-Liste und von Dr. Eric Helms~~ – von Melina mit abgehakt.
7. ~~Breiten-/Usability-Korrektur am Ende~~ – von Melina mit abgehakt; läuft als eigene Runde.

## Regeln

- Keine Affiliates, keine Provision, kein Tracking, kein Heilversprechen.
- Keine Cloud-Speicherung von Fotos – auch nicht „nur temporär".
- Kein automatisches Auslesen von Mahlzeiten durch externe KI.
- Kurze UI-Zeile, Tiefe in dieser Datei und in `docs/RESOURCES.md`.
