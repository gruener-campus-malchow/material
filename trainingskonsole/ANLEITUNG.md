# Trainingskonsole – Anleitung

Die Trainingskonsole ist ein Lernspiel, das nur aus HTML und JavaScript besteht. Die **Konsole** ist für alle Fächer gleich. Die Inhalte liegen als **Sektoren** in Ordnern, und jeder Ordner gehört zu einem Fach, einem **Quadranten**.

```
trainingskonsole/
├── index.html                  Startseite (diese Datei öffnen)
├── konsole.js                  Logik der Konsole – für neue Inhalte nicht ändern
├── zertifikat.js              Lernzertifikat (Verlauf der letzten 24 h, Download, Mail)
├── quadranten/
│   ├── verzeichnis.js          Liste der Quadranten und Sektoren
│   ├── verzeichnis.php         optional: findet Sektoren auf PHP-Servern automatisch
│   ├── informatik/
│   │   └── js-events.js        Sektor „JavaScript & Events“
│   └── physik/
│       └── bewegung-freier-fall.js   Sektor „Bewegung & freier Fall“
├── vorlage/
│   └── sektor-vorlage.js       kommentierte Vorlage für neue Sektoren
└── werkzeuge/
    ├── pruefe-sektor.js        prüft Sektor-Dateien auf Fehler (Node.js)
    ├── browsertest.py          spielt alle Sektoren im Browser durch (Playwright)
    └── zertifikate-auslesen.py liest gesammelte Zertifikate in CSV-Tabellen ein
```

## Starten

| Wo | Wie |
|---|---|
| **Lokal** | `index.html` per Doppelklick öffnen. Funktioniert ohne Server und offline. |
| **Webserver** (Schulserver, GitHub Pages …) | Den ganzen Ordner hochladen und `…/index.html` aufrufen. |
| **Kiosk / Smartphone** | Direktlink auf einen Sektor: `…/index.html#bewegung-freier-fall`. Auf ein Fach verweist `…/index.html#physik`. |

Die Schüler müssen nie selbst eine Datei laden. Alle Sektoren im Verzeichnis stehen auf der Startseite zur Auswahl.

## Neuen Sektor anlegen

1. `vorlage/sektor-vorlage.js` kopieren, z. B. nach `quadranten/physik/optik.js`.
2. In der Datei `id`, `titel`, `themen`, `mission`, Lektionen und Aufgaben anpassen. Die `id` muss eindeutig sein, sie ist auch der Direktlink.
3. Den Pfad in `quadranten/verzeichnis.js` beim passenden Quadranten eintragen:
   ```js
   sektoren: [
     'physik/bewegung-freier-fall.js',
     'physik/optik.js'
   ]
   ```
4. Prüfen: `node werkzeuge/pruefe-sektor.js quadranten/physik/optik.js`

Läuft die Konsole auf einem Webserver **mit PHP**, ist Schritt 3 nicht nötig: `verzeichnis.php` findet neue Dateien in den Quadranten-Ordnern selbst.

## Neuen Quadranten (Fach) anlegen

Einen Ordner anlegen, z. B. `quadranten/chemie/`, und in `verzeichnis.js` einen Block ergänzen:

```js
{ id: 'chemie', name: 'Chemie', farbe: 'g', beschreibung: 'Stoffe und Reaktionen', sektoren: [ 'chemie/atombau.js' ] }
```

Farben: `o` orange · `p` pfirsich · `l` lavendel · `b` blauviolett · `t` hellblau · `r` rot · `y` gelb · `g` grün, oder eine CSS-Farbe wie `'#66cc99'`.

## Aufgabenformate

Bei Auswahl-Aufgaben steht die **richtige Antwort immer an erster Stelle**. Die Konsole mischt die Reihenfolge beim Anzeigen. Zeilennummern zählen ab **0**.

| Format | Aufruf | Bemerkung |
|---|---|---|
| Auswahl | `mc(thema, frage, material|null, [richtig, falsch, …], erklärung)` | 2–5 Antworten |
| Wahr/falsch | `tf(thema, aussage, true|false, erklärung)` | |
| Zeile finden | `ln(thema, frage, material, zeile, erklärung)` | `zeile` kann auch `[1, 2]` sein |
| Reihenfolge | `od(thema, frage, [schritte…], erklärung)` | Sätze ordnen |
| Puzzle | `pz(thema, aufgabe, 'z1\nz2\n…', erklärung, null, [[alternative]])` | Zeilen von Material ordnen. Alternativen als Liste von Indizes, z. B. `[[1,0,2,3]]` |
| Fehler finden | `bg(thema, ziel, material, fehlerzeile, [korrektur, falsch, …], erklärung)` | Zeile anklicken, dann Korrektur wählen. Halbe Punkte, wenn nur ein Schritt stimmt. |
| Erklären | `tx(thema, aufgabe, material|null, musterantwort, [checkliste…])` | Selbstbewertung, ab ⅔ der Checkliste richtig |

Für Informatik gibt es zusätzlich `out(...)` und `val(...)`, bei denen das Prüfwerkzeug die Programmausgabe nachrechnet.

**Material:** Mit `material: { art: 'text' }` erscheinen Rechnungen und Texte in normaler Schrift. Mit `art: 'code'` werden sie als Programmcode mit Umbruch an Punkten und Klammern dargestellt. `ausgabe` legt die Beschriftung des Ergebnis-Kastens in den Lektionen fest, z. B. „Ergebnis“ oder „Konsole“.

## Mission

```js
mission: {
  themen:  { gru:1, glf:2, bes:2, frf:2, mes:1 },   // Aufgaben pro Thema (ohne Sonderformate)
  formate: { puzzle:1, bug:2, text:1 }             // feste Anzahl Sonderformate
}
```

Die Summe ist die Länge einer Mission, hier 12. Pro Thema sollte es mindestens dreimal so viele Aufgaben geben, wie eine Mission braucht, sonst wiederholen sich Missionen schnell. Das Prüfwerkzeug weist darauf hin.

## Spielmodi

- **Training:** ohne Zeitdruck.
- **Einsatz:** mit Zeitlimit, Zeitbonus und drei Schilden. Bringt Scan-Energie.
- **Duell:** zwei Personen an einem Gerät, abwechselnd.
- **Lektionen:** Mini-Check (3 Aufgaben) und Themen-Training (8 Aufgaben), beide auf Zeit. Bringen Scan-Energie.
- **Asteroiden-Scan:** Klicker-Spiel. Es verbraucht die Scan-Energie, die in Einsätzen und Lektionstests verdient wurde. Die Energie gilt für alle Sektoren gemeinsam.

## Speicher und Versionen

- Fortschritt, Rekorde und abgeschlossene Lektionen werden **pro Sektor** im Browser des Geräts gespeichert. Scan-Energie und Aufrüstungen gelten gerätweit.
- Der Sektor *JavaScript & Events* nutzt `speicher: 'js07'`. So bleibt der Fortschritt aus den früheren Fassungen JS-09.x erhalten.
- Die Konsole hat eine eigene Version (`TK-1.0`, in `konsole.js`), jeder Sektor ebenfalls (`version: 'PH-1.0'`). Das Briefing zeigt beide an.

## Prüfen

```bash
node werkzeuge/pruefe-sektor.js                  # alle Sektoren aus verzeichnis.js
node werkzeuge/pruefe-sektor.js pfad/zum/sektor.js
python3 werkzeuge/browsertest.py                 # braucht: pip install playwright && playwright install chromium
```

Das Prüfwerkzeug findet unter anderem: unbekannte Themen, falsche Antwort-Indizes, doppelte Antworten, Zeilennummern außerhalb des Materials, zu wenige Aufgaben für Mission oder Mini-Check. Bei Informatik-Sektoren rechnet es außerdem Programmausgaben nach.

Hat eine Sektor-Datei einen Schreibfehler, startet die Konsole trotzdem. Auf der Startseite steht dann ein Hinweis, welche Datei betroffen ist.

## Lernzertifikat

Über den Knopf **Zertifikat** (Briefing und Auswertung) erstellen Schüler*innen ein Zertifikat über alles, was sie in den letzten 24 Stunden im geöffneten Sektor geübt haben. Andere Sektoren werden nur mit ungefährer Zeit erwähnt („… interessiert sich auch für: …“).

- Gespeichert wird im Browser (localStorage, `tk_verlauf`) je abgeschlossener Runde nur: Sektor, Modus, Zeitpunkte, Anzahl Aufgaben, richtig, Punkte, beste Serie, Ergebnis je Thema. Keine Namen, keine Antworten. Einträge älter als 24 Stunden werden automatisch gelöscht; „Verlauf löschen“ löscht sofort alles. Duell-Runden zählen nicht.
- Der Name wird nur beim Erstellen abgefragt und nicht gespeichert.
- Ausgabe: **Herunterladen** (HTML-Datei, mit Prüfcode, der anzeigt, ob die Datei nachträglich bearbeitet wurde), **Als Bild** (PNG), **Drucken / PDF**.
- **Per Mail versenden:** Wo das System Teilen mit Dateien kann (Tablet, Handy, Windows mit Chrome/Edge), öffnet sich das Teilen-Menü mit dem Zertifikat als Bild. Sonst wird die Datei heruntergeladen und das Mailprogramm mit einer Zusammenfassung geöffnet; die Datei muss dann von Hand angehängt werden (mailto kann keine Anhänge).
- Empfänger vorbelegen: in `quadranten/verzeichnis.js` bei `zertifikat: { mail: '' }` eine Adresse eintragen.
- Das Zertifikat ist selbst erstellt und keine amtliche Bescheinigung.

### Zertifikate auswerten (für Lehrkräfte)

Jedes heruntergeladene Zertifikat (HTML) und jedes Zertifikat-Bild (PNG) enthält seine Daten zusätzlich maschinenlesbar – nur das, was auch sichtbar auf dem Zertifikat steht. Ein PDF aus dem Druckdialog enthält sie **nicht**; Schüler*innen sollen deshalb die HTML-Datei oder das Bild schicken.

Auswerten: Zertifikate (oder ganze Mails als `.eml`) in einen Ordner legen und

    python3 werkzeuge/zertifikate-auslesen.py ORDNER

aufrufen. Es entstehen `zertifikate.csv` (eine Zeile je Zertifikat), `runden.csv` und `themen.csv` (Trennzeichen `;`, öffnet sich direkt in Excel/LibreOffice). Doppelt geschickte Zertifikate werden nur einmal gezählt. Bei HTML-Dateien wird der Prüfcode nachgerechnet; nachträglich bearbeitete Dateien werden als „VERÄNDERT“ gemeldet.

Wo die Daten liegen:

- HTML: `<script type="application/json" id="tk-zertifikat-daten"> … </script>`
- PNG: Textblock (`iTXt`) mit dem Schlüsselwort `tk-zertifikat`, Inhalt UTF-8-JSON

Aufbau (Formatversion 1; neue Felder werden nur ergänzt, bei Umbauten steigt `version`):

```json
{
 "format": "tk-zertifikat", "version": 1, "konsole": "TK-1.0", "erstellt": "2026-12-07T08:55:15Z",
 "name": "Lena Müller",
 "sektor": {"id": "felder-lk12", "titel": "Felder (LK 12)", "version": "…", "quadrant": "Physik", "stufe": "…"},
 "zeitraum": {"von": "…", "bis": "…"}, "lernzeitMin": 47,
 "summen": {"runden": 3, "aufgaben": 39, "bearbeitet": 39, "richtig": 31, "quoteProzent": 79, "punkte": 4200, "besteSerie": 9, "rang": "Führungsoffizier/in"},
 "themen": [{"id": "fko", "name": "Koordinaten & Felder", "richtig": 4, "aufgaben": 4}],
 "lektionenBestanden": ["Koordinaten & Felder"],
 "runden": [{"start": "…", "modus": "training|einsatz|thema|minicheck", "detail": "", "richtig": 12, "aufgaben": 12, "punkte": 2100, "dauerMin": 9, "abgebrochen": false, "bestanden": true}],
 "interessiertAuchFuer": [{"titel": "JavaScript & Events", "zeit": "ca. 15 min"}]
}
```

Zeiten stehen in UTC (ISO 8601). `bestanden` gibt es nur bei Mini-Checks.
