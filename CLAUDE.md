# Projektkontext: AI-Navigator für Swissmem

Agentur-Projekt (Valencia) für Swissmem: Prototyp eines AI-Assistenten für swissmem.ch plus Screens in Figma.
Diese Datei hält Regeln und Entscheide fest, die nicht aus dem Code hervorgehen. Stand: 16.12.2026.

## Sprache und Ton

- Immer auf Deutsch antworten, Schweizer Schreibweise (ss statt ß).
- Nie Versalien verwenden, auch nicht in Labels oder Flaggen (z. B. «Top» statt «TOP»).

## Inhalte

- Antworten im Prototyp müssen auf Inhalten von swissmem.ch beruhen. Keine geratenen Werte, Logik selbst prüfen.
- Quellen: `swissmem-wissen.md` (recherchierte Fakten) und `swissmem-index.json` (alle ~990 deutschen Seiten aus https://www.swissmem.ch/de/sitemap.xml, Stand 15.12.2026). Bei zeitkritischen Themen (Zölle, Abstimmungen) die Live-Seite prüfen.
- Keine echten Namen von Mitarbeitenden und keine Kontaktdaten im Prototyp. Keine Telefonnummern zeigen.
- Links auf swissmem.ch gelten als intern: Pfeil nach rechts, gleicher Tab, kein diagonaler «extern»-Pfeil.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Übersichtsseite mit allen Versionen |
| `assistent-v2.html` | Version 2, aktueller Prototyp |
| `assistent-v2b.html` | Version 2b: Kopie von v2 mit DS-Farben (`--deep:#121317; --soft:#60636C`, Glow `#0072BA`). Änderungen an v2 immer auch hier nachziehen. |
| `ai-suche-v1.html` | Version 1, erster Entwurf |
| `teaser-uebersicht.html` | Übersicht der bestehenden Teaser-Cards aus dem Designsystem, mit Hover und Entwickler-Infos |
| `swissmem-index.json`, `swissmem-wissen.md` | Wissensgrundlage (siehe oben) |

Lokal starten: `python3 -m http.server 8765` im Projektordner, dann http://localhost:8765/ öffnen (der Index wird per `fetch` geladen).

## Veröffentlichung

- GitHub: https://github.com/danielnussbaumer/ai-navigator (öffentlich, Branch `main`), GitHub Pages: https://danielnussbaumer.github.io/ai-navigator/
- Nur committen und pushen, wenn ausdrücklich gewünscht.
- Den Prototyp nicht als claude.ai-Artifact veröffentlichen (Swissmem-Branding).

## Figma

- Datei: `HXAZ8zzLQWPZUA5GGujxWD`. Seiten: «AI-Assistant» (`23193:2`), «AI-Assistant · Version 2 (DS-Farben)» (`23336:2`).
- Bestehende Farbwerte im Lightmode nicht ändern.
- DS-Komponenten nicht abändern. Neu anordnen ist erlaubt. Eigene Komponenten «Assistent / …» dürfen angepasst werden.
- Die Archiv-Seite (`21138:29646`) nicht verändern.
- Instanz-Overrides an DS-Karten haben im Figma-Client fehlerhaft gerendert. Angepasste Karten deshalb als eigene Frames bauen (z. B. «Themenseite-Karte»).
- Vor Textänderungen die Schrift «Meta Pro» (Regular/Medium/Bold) laden.

## Designsystem (Collection «Marke»)

| Token | Wert |
|---|---|
| Primary/500 | `#0072BA` |
| Primary/600 | `#0068AA` |
| Neutral/50 | `#F7F8FA` |
| Neutral/100 | `#EFF2F5` |
| Neutral/200 | `#DFE3E9` |
| Neutral/500 | `#60636C` |
| Neutral/700 | `#272A31` |
| Neutral/800 | `#121317` |

Schrift: Meta Pro (Dateien in `fonts/`). Titel in Neutral/800, Pretitle in Primary/500.
Wichtige Komponenten: «Teaser – Swissmem» (`22070:7449`), «Cards Desktop – Swissmem» (`21187:57762`), «Cards Mobile – Swissmem» (`21187:57613`), «Cards Spotlight Desktop» (`21197:63172`), «Cards Angebote» (`21301:50329`).

## Hover der Teaser-Cards (abgestimmt)

- Nur die Fläche bzw. der Bildrahmen zieht sich zusammen: 6 px, in kleinen Bildern (≤ 100 px) 4 px. Umsetzung per `clip-path: inset()` auf dem Bild bzw. `inset` auf einem `::before` der Fläche.
- Schrift wird nicht skaliert. Text und CTA schieben sich 4 px nach oben.
- Banner («Exklusiv Member», «Top») sitzen ohne Hover bündig in der Ecke und skalieren beim Hover mit (97 %, `transform-origin` in ihrer Ecke), damit sie bündig in der kleineren Ecke bleiben.
- Das Datum bleibt stehen.
- Der Hover startet erst im sichtbaren Bereich der Karte, nicht in Abständen oder Polstern des Links.
- Farben: Btn Round → Neutral/100, Primary-Button → Primary/600, Rahmen No-Media → Neutral/200, Fläche Angebote → Neutral/100.
- 350 ms, `cubic-bezier(.2,.7,.2,1)`.
- In kleinen Bildern nur ein Element zeigen: Datum (Veranstaltung) oder Play (Video).
