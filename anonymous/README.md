# ANONYMOUS · Uncensored Questions

Eigenständige Extra-Seite unter `https://focusforge-app.github.io/anonymous/`
(kein Bestandteil der Haupt-App, kein Kontakt zum Terrarium-Projekt).

## Einmaliges Supabase-Setup (2 Minuten)

Die Seite nutzt dasselbe Supabase-Projekt wie die FocusForge-App
(`config.js` spiegelt `../js/config.js`, Publishable Key ist browser-sicher).

1. [supabase.com](https://supabase.com) → Projekt **focusforge** → **SQL Editor** → **New query**
2. Inhalt von `anonymous/supabase-setup.sql` einfügen → **Run**
3. Fertig: Tabelle `public.anonymous_requests` existiert, Besucher dürfen **nur einfügen**
   (RLS: kein Lesen für `anon`), nur der Betreiber liest und löscht.

⚠ Falls dein Supabase-Login eine andere E-Mail als `rotkaeppchen.support@gmail.com` hat,
die drei `auth.jwt() ->> 'email' = ...`-Zeilen in `supabase-setup.sql` entsprechend anpassen.

## Ablauf für Besucher

1. Frage in die Chatbox eingeben → `[ SEND ]` (Enter sendet, Shift+Enter = neue Zeile).
2. `[ PAYPAL → 10€ ]` → `rotkaeppchen.support@gmail.com` (10,00 €, Rücksprung mit `?paid=1`).
   Vorher steht schon der Hinweis: nach der Zahlung gibt es einen **Zahlungscode** in der
   PayPal-Bestätigung (Transaktions-ID), der den Kanal öffnet.
3. Nach Zahlung öffnet sich `[ SCHLÜSSEL ERFORDERLICH ]`: Code eingeben (mind. 6 Zeichen) →
   das Kontaktformular schaltet frei: Telefonnummer **Pflicht**, Name & E-Mail optional.
4. Absenden → Frage(n), Zahlungscode, Kontakt und der komplette lokale Tracker-Verlauf werden
   per Supabase REST in `anonymous_requests` eingetragen.
5. Hinweis auf der Seite: *Daten werden gelöscht, sobald die Anfrage bearbeitet wurde.*

## Wo du die Fragen siehst

- **Direkt auf der Seite:** `[ POSTBOX ]` oben rechts → mit deinem Supabase-Login anmelden →
  alle Anfragen mit Code, Telefon, optionalem Namen/E-Mail und Fragen → `[ ERLEDIGT / LÖSCHEN ]`
  löscht den Eintrag endgültig aus Supabase.
- **Alternativ:** Supabase Dashboard → Table Editor → `anonymous_requests`.

## Lokaler Tracker / History

Zusätzlich protokolliert `app.js` alles **im Browser des Besuchers** (Aufrufe, Entwürfe,
Fragen, PayPal-Klicks, Code, Kontaktangaben, Fehler, Zeitstempel) History-Einträge `#log-…`.

- Öffnen: `[ LOG ]` oben rechts oder `Strg+Umschalt+H`
- Löschen: einzelne Einträge `[del]` oder `[ ALLES LÖSCHEN ]` (leert `localStorage` und entfernt den Hash)
- Nach dem Abarbeiten in **beiden** Stellen löschen: Postbox (Supabase) + lokaler Verlauf.

## Deploy

Dateien liegen im Ordner `anonymous/` auf `main`; GitHub Pages liefert Root aus.
Keine externen Fonts, Skripte oder Dritt-Tracker.
