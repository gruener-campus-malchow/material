# LernKonsole – Paketformat „Quadrant als Datei“ (Format 1)

Stand 15.12.2026. Gilt ab Konsole TK-1.1.

## Datei

- Endung **`.lkq`** (Inhalt ist reines JSON, UTF-8). Die Konsole nimmt auch `.json`.
- Alternativ als Skript **`.lkq.js`** mit dem Inhalt `Konsole.paket({...});` – das kann in `quadranten/verzeichnis.js` unter `pakete: ['abitur/abitur-physik.lkq.js']` fest eingetragen werden (funktioniert auch unter file://).
- Laden in der Konsole: Knopf „Quadrant laden“ auf der Startseite oder Datei ins Fenster ziehen. Das Paket bleibt im Browser (IndexedDB), bis es entfernt wird.
- Größe: Bild je höchstens **400 KB** (als data:-URL), empfohlen 30–150 KB, PNG/JPEG/SVG/WebP. Ganzes Paket empfohlen unter 40 MB.

## Hülle

```json
{
  "format": "lernkonsole-quadrant",
  "formatVersion": 1,
  "id": "abitur-physik-berlin",
  "version": "AP-1.0",
  "titel": "Abitur Physik Berlin 2015–2017",
  "erstellt": "2026-12-15",
  "autor": "…",
  "lizenz": "Hinweis zu Nutzungsrechten …",
  "quadrant": { "id": "abitur-physik", "name": "Abitur Physik", "farbe": "r", "beschreibung": "…" },
  "medien": { "abi15-gk-ht-1-fig1": "data:image/png;base64,…" },
  "sektoren": [ { …Sektor… } ]
}
```

- `quadrant.id`: Gibt es den Quadranten schon (z. B. `physik`), landen die Sektoren dort. Sonst entsteht ein neuer Quadrant.
- `medien` (optional): Bilder zentral. Überall, wo ein Bild/`src` erwartet wird, darf `"medien:<schlüssel>"` stehen; in Lektions-HTML `<img src="medien:<schlüssel>">`. Ein Bild darf auch direkt als data:-URL stehen.

## Sektor

Wie die bisherigen Sektor-Dateien, nur als Daten (keine Funktionen):

```json
{
  "id": "abi-q1-felder",
  "titel": "Q1 · Elektrisches und magnetisches Feld",
  "kurz": "Q1 Felder",
  "gruppe": "Q1",
  "reihenfolge": 1,
  "version": "AP-1.0",
  "stufe": "Qualifikationsphase · Q1",
  "beschreibung": "…",
  "material": { "art": "text", "ausgabe": "Ergebnis" },
  "themen": { "efeld": { "name": "Elektrisches Feld", "farbe": "o" } },
  "mission": { "themen": { "efeld": 2 }, "formate": { "abi": 2, "text": 1 } },
  "lektionenText": "optional",
  "lektionen": [ { "id": "…", "cat": "efeld", "group": "…", "title": "…", "kurz": "…", "intro": "…", "parts": [ … ], "merke": [ … ], "fehler": [ … ] } ],
  "aufgaben": [ { …Aufgabe… } ]
}
```

- `gruppe` (neu, optional): Überschrift, unter der der Sektor auf der Startseite einsortiert wird (z. B. Q1…Q4). `reihenfolge` sortiert innerhalb.
- Lektions-Baustein (neu): `{ "bild": { "src": "medien:x", "alt": "…", "unterschrift": "…" } }` für ein Bild. Lektion mit `"opMarkieren": true` erklärt Operatoren auch im Lektionstext.
- Lektions-Baustein (neu): `{ "h": "Operatoren", "operatoren": true }` zeigt die zentrale Operatorliste als Tabelle; `"operatoren": ["I"]` nur Anforderungsbereich I, `"operatoren": ["berechnen","erläutern"]` nur diese.

## Aufgaben: IDs

**Jede Aufgabe im Paket braucht eine stabile `id`** (Zeichenkette, im Sektor eindeutig, nur `a-z 0-9 . _ -`), z. B. `abi-2015-gk-ht-2.1-b`. Sie bleibt gleich, auch wenn sich die Aufgabe ändert; dann `rev` (Zahl) hochzählen. Daraus wird die Fehlermelde-ID: `<quadrant>/<sektor>/<aufgaben-id>` + Sektor-Version + rev.

Bisherige Aufgabenformate als Objekte (wie `A.add(...)`): `{ "id", "c", "t": "mc", "q", "code", "a": [richtig, falsch…], "k": 0, "e" }`, `t: "tf" | "line" | "order" | "puzzle" | "bug" | "text"` mit denselben Feldern wie in der Vorlage.

## Neuer Aufgabentyp `abi` (Abitur-Schnipsel)

Ein Schnipsel = ein sinnvoller Ausschnitt einer Klausur mit eigenem Material und einer oder mehreren Teilaufgaben. Im Pool ist jeder Schnipsel eine Aufgabe.

```json
{
  "id": "abi-2015-gk-ht-2.1",
  "t": "abi",
  "c": "efeld",
  "titel": "Elektronen im Plattenkondensator",
  "quelle": { "jahr": 2015, "kurs": "GK", "termin": "HT", "dokument": "Physik Grundkurs Aufgaben", "aufgabe": "2.1", "seite": 4, "url": "https://…" },
  "kontext": "<p>Einleitungstext der Aufgabe (HTML)</p>",
  "material": [
    { "typ": "text", "titel": "Material 1", "inhalt": "<p>HTML</p>" },
    { "typ": "bild", "titel": "Abb. 1", "inhalt": "medien:abi15-gk-ht-1-fig1", "bildunterschrift": "…", "alt": "Kurzbeschreibung für Screenreader" },
    { "typ": "tabelle", "titel": "Messwerte", "inhalt": { "head": ["U in V", "I in mA"], "rows": [["1,0", "12"], ["2,0", "25"]] } },
    { "typ": "diagramm", "titel": "I(U)", "inhalt": { "x": "U in V", "y": "I in mA", "reihen": [ { "name": "Messung", "punkte": [[1,12],[2,25]], "linie": false } ] } }
  ],
  "teilaufgaben": [
    { "nr": "a", "operator": "berechnen", "text": "Berechnen Sie die Geschwindigkeit …", "be": 4, "afb": "II",
      "erwartung": "<p>Erwartungshorizont aus dem Lehrerheft (HTML)</p>",
      "kriterien": [ { "text": "Energieansatz eU = ½mv²", "be": 2 }, { "text": "Ergebnis v ≈ 1,9·10⁷ m/s", "be": 2 } ] }
  ],
  "rev": 1
}
```

Pflicht: `id`, `t`, `c`, `quelle` (mind. `jahr`, `kurs`, `termin`, `dokument`), mind. eine Teilaufgabe mit `text`, `be`, `erwartung`.

- `termin`: `"HT"` (Haupttermin), `"NT"` (Nachschreibtermin) oder `"Pool"` (IQB-Aufgabenpool). `kurs`: `"GK"` oder `"LK"`. Optional `herausgeber` (z. B. „Senatsverwaltung Berlin“, „IQB“), `niveau` („grundlegend“/„erhöht“), `land`, `fach` (Standard Physik). Alles erscheint in der Quellzeile.
- Die **Quelle ist immer sichtbar** (über dem Schnipsel) und erscheint auch in Fehlermeldungen und Exporten.
- `kriterien` (optional): Selbstbewertung per Abhaken, BE je Kriterium (Summe sollte `be` ergeben). Fehlen sie, gibt sich der Trainee die BE der Teilaufgabe selbst (0…be).
- Wertung: erreichte BE / mögliche BE; ab ⅔ zählt der Schnipsel als gelöst.
- `operator`: Infinitiv aus der KMK-Liste (klein). Zusätzlich erkennt die Konsole Operatoren im Text automatisch („Berechnen Sie“, „Leiten Sie … her“, „Geben Sie … an“). Explizit markieren geht mit `<span class="op">berechnen</span>` bzw. `<span class="op" data-op="herleiten">Leiten Sie</span>`. Die Erklärungen kommen aus der **zentralen Operatorliste der Engine** (operatoren.js); ein Paket muss sie nicht mitliefern. Optional `"operatoren": { "aufbauen": { "afb": "I", "text": "…" } }` in der Hülle ergänzt Operatoren, die nicht in der Engine-Liste stehen; bei gleichen Namen gewinnt die Engine-Liste. Automatisch erkannt werden nur Operatoren der Engine-Liste, Paket-Operatoren bitte mit `<span class="op" data-op="…">` markieren.
- In Missionen kommen `abi`-Aufgaben über `mission.formate.abi` (feste Anzahl), in Mini-Check/Themen-Training über ihr Thema.
- `<img src="medien:…">` funktioniert in `kontext`, `material` (typ text), `text`, `erwartung` und Lektionen; Bilder werden auf 100 % Breite begrenzt und mit weißem Hintergrund gezeigt.
- HTML in Paketen wird beim Laden bereinigt (kein `<script>`, keine `on…`-Attribute, keine externen Quellen). Erlaubt: übliche Text-Tags, `<sub> <sup> <b> <i> <br> <table> <img src="medien:…|data:…">`, MathML nicht garantiert – Formeln bitte als Text mit Unicode (·, ², √, Δ, ε₀).

## Werkzeuge

- `node werkzeuge/paket.js packen quadranten/physik/felder-lk12.js --quadrant physik -o pakete/felder-lk12.lkq` – wandelt bestehende Sektor-Dateien um.
- `node werkzeuge/paket.js pruefen datei.lkq` – prüft ein Paket (IDs, Quelle, BE, Medien, Größen).
- SCORM-1.2-Export und Moodle-XML aus der Konsole (Lehrkraft-Menü) oder `node werkzeuge/paket.js scorm …`.
