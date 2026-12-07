# Trainingskonsole – Anleitung

Die Trainingskonsole ist ein Lernspiel, das nur aus HTML und JavaScript besteht. Die **Konsole** ist für alle Fächer gleich. Die Inhalte liegen als **Sektoren** in Ordnern, und jeder Ordner gehört zu einem Fach, einem **Quadranten**.

```
trainingskonsole/
├── index.html                  Startseite (diese Datei öffnen)
├── konsole.js                  Logik der Konsole – für neue Inhalte nicht ändern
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
    └── browsertest.py          spielt alle Sektoren im Browser durch (Playwright)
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
