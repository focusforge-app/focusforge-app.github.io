# ANONYMOUS · Uncensored Questions

Eigenständige Extra-Seite unter `https://focusforge-app.github.io/anonymous/`
(kein Bestandteil der Haupt-App, kein Kontakt zum Terrarium-Projekt).

## Ablauf

1. Frage in die Chatbox eingeben → `[ SEND ]` (Enter sendet, Shift+Enter = neue Zeile).
2. `[ PAYPAL → 10€ ]` → `rotkaeppchen.support@gmail.com` (10,00 €, Rücksprung mit `?paid=1`).
3. Nach Zahlung öffnet sich das Kontaktmenü (alternativ über `[ Ich habe gezahlt → Code eingeben ]`):
   Zuerst **Zahlungscode** eingeben (PayPal-Transaktions-ID / Bestätigungscode, mind. 6 Zeichen) –
   erst dann schaltet das Kontaktformular frei: Telefonnummer **Pflicht**, Name und E-Mail optional.
   Der Code wird vor der Zahlung bereits als „Schlüssel" angekündigt und im Tracker mitprotokolliert,
   damit die Zahlung zugeordnet werden kann. Eine echte PayPal-Verifizierung gibt es auf statischem
   GitHub Pages nicht; der Code dient als Hürde und Zuordnungshilfe.
4. Hinweis auf der Seite: *Daten werden gelöscht, sobald die Anfrage bearbeitet wurde.*

## Lokaler Tracker / History

Da GitHub Pages rein statisch ist, gibt es kein Backend und keinen Server-Speicher.
Der Tracker (`app.js`) protokolliert alles ausschließlich **im Browser dieses Geräts**:
Seitenaufrufe, Tastentwürfe, Fragen, PayPal-Klicks, Kontaktangaben, Fehler und Zeitstempel.
Zusätzlich werden für die wichtigsten Ereignisse History-Einträge (`#log-…`) angelegt.

- Öffnen: `[ LOG ]` oben rechts oder `Strg+Umschalt+H`
- Löschen: einzelne Einträge `[del]` oder `[ ALLES LÖSCHEN ]` (leert `localStorage` und entfernt den Hash)
- Nach dem Abarbeiten manuell im Browser löschen. Für die Zustellung der Antwort muss der
  Kontakt-Eintrag im selben Browser bis zur Bearbeitung erhalten bleiben.

## Deploy

Dateien liegen im Ordner `anonymous/` auf `main`; GitHub Pages liefert Root aus.
Keine externen Fonts, Skripte oder Tracking-Dienste.
