# Swissmem AI-Assistent – Prototyp

Klickbarer Prototyp des AI-Assistenten für swissmem.ch.

- `assistent-v2.html` – aktueller Prototyp (Version 2)
- `swissmem-index.json` – Index aller deutschen Seiten von swissmem.ch (Stand 15.12.2026), Grundlage der Seitensuche
- `swissmem-wissen.md` – recherchierte Fakten für die Antworten

Lokal starten: im Ordner `python3 -m http.server 8765` und dann http://localhost:8765/assistent-v2.html öffnen.
Die Seite muss über einen Server laufen, weil der Index per `fetch` geladen wird.
