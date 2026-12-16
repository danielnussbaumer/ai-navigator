# Swissmem AI-Assistent – Prototyp

Klickbarer Prototyp des AI-Assistenten für swissmem.ch.

- `index.html` – Übersicht mit Links zu allen Seiten
- `assistent-v2.html` – Version 2 (aktueller Prototyp)
- `assistent-v2b.html` – Version 2b (wie Version 2, mit den Grundfarben des Designsystems)
- `ai-suche-v1.html` – Version 1 (erster Entwurf)
- `teaser-uebersicht.html` – Übersicht der Teaser-Cards aus dem Designsystem, mit Hover und Entwickler-Infos
- `CLAUDE.md` – Projektkontext und Regeln für Claude Code
- `swissmem-index.json` – Index aller deutschen Seiten von swissmem.ch (Stand 15.12.2026), Grundlage der Seitensuche
- `swissmem-wissen.md` – recherchierte Fakten für die Antworten

Lokal starten: im Ordner `python3 -m http.server 8765` und dann http://localhost:8765/assistent-v2.html öffnen.
Die Seite muss über einen Server laufen, weil der Index per `fetch` geladen wird.
