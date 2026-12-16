# Trainingskonsole – Anleitung

Die Trainingskonsole ist ein Lernspiel, das nur aus HTML und JavaScript besteht. Die **Konsole** ist für alle Fächer gleich. Die Inhalte liegen als **Sektoren** in Ordnern, und jeder Ordner gehört zu einem Fach, einem **Quadranten**.

```
trainingskonsole/
├── index.html                  Startseite (diese Datei öffnen)
├── konsole.js                  Logik der Konsole – für neue Inhalte nicht ändern
├── zertifikat.js              Lernzertifikat (Aktivität der letzten 24 h, PDF, Mail)
├── test.js                    Test als PDF zu einer Lektion (Testbogen + Lösungen, für Lehrkräfte)
├── auswertung.html             Auswertung gesammelter Zertifikate im Browser (für Lehrkräfte)
├── operatoren.js              zentrale Operatorenliste (IQB/KMK) mit Erklärung beim Überfahren
├── abitur.js                  Aufgabentyp „abi“ (Abitur-Schnipsel mit Quelle, Material, BE)
├── pakete.js                  Quadranten-Pakete (.lkq) laden, prüfen, im Browser speichern
├── fehler.js                  Knopf „Fehler melden“ (E-Mail + JSON-Datei)
├── scorm.js                   Punkte-Rückmeldung, wenn die Konsole als SCORM-Paket in Moodle läuft
├── export.js                  Export für Moodle: SCORM 1.2, Moodle-XML, Paketdatei
├── PAKETFORMAT.md             genaue Beschreibung des Paketformats (für Autorinnen und Autoren)
├── pakete/
│   └── felder-lk12.lkq         Beispielpaket (Sektor „Felder LK 12“ umgewandelt)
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
    ├── zertifikate-auslesen.py liest gesammelte Zertifikate in CSV-Tabellen ein
    ├── paket.js                Pakete packen, prüfen, SCORM und Moodle-XML erzeugen (Node.js)
    └── fehlermeldungen-auslesen.py  liest gesammelte Fehlermeldungen in CSV/Markdown ein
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
| Abitur-Schnipsel | `abi(thema, { id, titel, quelle, kontext, material, teilaufgaben })` | siehe unten; Selbstbewertung nach BE, ab ⅔ gelöst |

Für Informatik gibt es zusätzlich `out(...)` und `val(...)`, bei denen das Prüfwerkzeug die Programmausgabe nachrechnet.

**Material:** Mit `material: { art: 'text' }` erscheinen Rechnungen und Texte in normaler Schrift. Mit `art: 'code'` werden sie als Programmcode mit Umbruch an Punkten und Klammern dargestellt. `ausgabe` legt die Beschriftung des Ergebnis-Kastens in den Lektionen fest, z. B. „Ergebnis“ oder „Konsole“.

## Abitur-Schnipsel (Aufgabentyp `abi`)

Eine Abiturklausur wird in sinnvolle **Schnipsel** zerlegt: ein Ausschnitt mit eigenem Material (Text, Bild, Tabelle, Diagramm) und einer oder mehreren Teilaufgaben. Jeder Schnipsel ist eine Aufgabe im Pool. Vollständiges Format mit Beispiel: `PAKETFORMAT.md`.

- **Quelle ist Pflicht und immer sichtbar** (über dem Schnipsel, im Logbuch, in Fehlermeldungen und Exporten): `quelle: { jahr, kurs: 'GK'|'LK', termin: 'HT'|'NT'|'Pool', dokument, aufgabe, seite, herausgeber, niveau, url }`.
- Je Teilaufgabe: `nr`, `text` (HTML), `be`, `afb`, `operator`, `erwartung` (Erwartungshorizont, HTML), optional `kriterien: [{ text, be }]`. Mit Kriterien hakt der Trainee ab, ohne Kriterien vergibt er sich 0 … be BE selbst.
- Material `typ`: `text` (HTML), `bild` (`inhalt` = data:-URL oder `medien:schlüssel`), `tabelle` (`inhalt: { head, rows }`), `diagramm` (`inhalt: { x, y, reihen: [{ name, punkte: [[x, y], …], linie }] }`, wird als SVG gezeichnet).
- In Missionen über `mission.formate.abi` (feste Anzahl), in Mini-Check und Themen-Training über das Thema. Zeit im Einsatz: 90 s je BE, mindestens 3 min. Im Test als PDF sind Schnipsel nicht enthalten.

### Operatoren

Die Liste steht zentral in `operatoren.js`. Grundlage ist der IQB/KMK-„Grundstock von Operatoren“ für Biologie, Chemie und Physik (Stand 31.03.2022), ergänzt um in Berlin gebräuchliche Operatoren wie *bestimmen*, *zeigen/nachweisen* und *aufbauen*. Die Konsole erkennt Operatoren im Text von Abitur-Schnipseln automatisch („Berechnen Sie“, „Leiten Sie … her“, „Geben Sie … an“, auch Du-Form) und erklärt sie beim Überfahren, Antippen oder per Tastatur (Tab). Explizit markieren: `<span class="op" data-op="herleiten">Leiten Sie</span>`.

In Lektionen zeigt der Baustein `{ h: 'Operatoren', operatoren: true }` die ganze Tabelle; `operatoren: ['III']` nur einen Anforderungsbereich, `operatoren: ['berechnen', 'erläutern']` nur diese. Mit `opMarkieren: true` an einer Lektion werden auch dort Operatoren im Text erklärt.

## Quadranten-Pakete (.lkq)

Damit Konsole und Inhalte getrennt weitergegeben werden können, lässt sich ein ganzer Quadrant (Sektoren, Lektionen, Aufgaben, Lösungen, Bilder) als **eine Datei** speichern, z. B. `abitur-physik.lkq`. Die Konsole kann öffentlich liegen, die Pakete gibt man nur an die eigenen Kurse (z. B. als Datei im Moodle-Kurs).

- **Laden:** Startseite → **Quadrant laden …** oder die Datei ins Fenster ziehen. Funktioniert auch per Doppelklick (file://), ohne Server. Das Paket bleibt im Browser gespeichert (IndexedDB) und wird **nicht übertragen**. „Entfernen“ (zweimal klicken) löscht es wieder.
- **Fest einbinden:** Paket mit `node werkzeuge/paket.js js datei.lkq` in `datei.lkq.js` umwandeln, in `quadranten/` legen und in `verzeichnis.js` unter `pakete: ['datei.lkq.js']` eintragen.
- **Sortierung:** Sektoren mit `gruppe` (z. B. `'Q1'` … `'Q4'`) erscheinen unter einer Überschrift je Gruppe, `reihenfolge` sortiert innerhalb.
- **Stabile Aufgaben-IDs:** Jede Aufgabe im Paket hat eine feste `id` (z. B. `abi-2015-gk-ht-2.1`); bei Änderungen wird `rev` hochgezählt. Aufgaben in Sektor-Dateien ohne `id` bekommen automatisch eine Prüfsumme aus dem Inhalt.
- **Sicherheit:** HTML aus Paketen wird beim Laden bereinigt (keine Skripte, keine Ereignis-Attribute, keine externen Bilder). Ein Schutz vor dem Weitergeben ist das nicht: Wer die Datei hat, kann sie lesen. Den Zugang steuert der Moodle-Kurs.

Werkzeug (Node.js):

```bash
node werkzeuge/paket.js packen quadranten/physik/felder-lk12.js        # Sektor-Datei → pakete/felder-lk12.lkq
node werkzeuge/paket.js pruefen pakete/abitur-physik.lkq                # IDs, Quellen, BE, Bilder, Mission prüfen
node werkzeuge/paket.js js pakete/abitur-physik.lkq                     # → abitur-physik.lkq.js
```

## Export für Moodle / Lernraum Berlin (für Lehrkräfte)

Startseite → **Für Moodle exportieren …**, Sektoren auswählen (auch aus geladenen Paketen):

- **SCORM-Paket (ZIP):** Konsole + gewählte Sektoren. Standard ist **ein Paket je Sektor**, damit man in Moodle genau die Sektoren als Aktivität anlegt, die gerade gebraucht werden; abgewählt kommen alle gewählten Sektoren in ein Paket. In Moodle: Aktivität **SCORM-Paket** anlegen, ZIP hochladen. Bei genau einem Sektor startet die Konsole direkt im Briefing. Unter file:// fragt der Browser einmal nach dem Ordner `trainingskonsole` (die Dateien werden nur gelesen).
  - **Bewertung:** Gewertet werden Runden mit mindestens 8 Aufgaben (Mission, Themen-Training; nicht Duell, nicht Mini-Check). Ergebnis = erreichte Punkte in Prozent (Teilpunkte bei Erklär- und Abituraufgaben anteilig). Moodle bekommt das **beste** Ergebnis (`cmi.core.score.raw`); ab der Bestehensgrenze (Standard 60 %) „bestanden“, sonst „unvollständig“. Test-PDF und Export sind im SCORM-Paket ausgeblendet.
- **Moodle-XML-Fragen:** Auswahl, Wahr/falsch, Erklären (Freitext mit Bewertungshinweis) und Abitur-Schnipsel (Freitext, Punkte = BE, Erwartungshorizont als Bewertungshinweis, Bilder eingebettet). Kategorie je Quadrant/Sektor/Thema. Zeile finden, Reihenfolge, Puzzle und Fehler finden lassen sich nicht übertragen und werden gezählt. In Moodle: Fragensammlung → Import → „Moodle XML“.
- **Paketdatei (.lkq):** die gewählten Sektoren als Paket, z. B. um nur einen Teil weiterzugeben.

Auf Schülergeräten den Knopf ausblenden: `export: { knopf: false }` in `verzeichnis.js`. Dasselbe per Kommandozeile:

```bash
node werkzeuge/paket.js scorm pakete/abitur-physik.lkq --einzeln -o export/      # ein ZIP je Sektor
node werkzeuge/paket.js scorm pakete/abitur-physik.lkq --sektor abi-q1-felder     # nur ein Sektor
node werkzeuge/paket.js moodle pakete/abitur-physik.lkq -o export/fragen.xml
```

## Fehler melden

Bei jeder Aufgabe (während der Runde und im Logbuch danach) gibt es den Knopf **Fehler melden**. Die Runde pausiert. Der Trainee wählt die Art, beschreibt den Fehler kurz und **trägt die Empfänger-Adresse selbst ein** (wird für das nächste Mal im Browser gemerkt).

- **E-Mail erstellen** öffnet das Mailprogramm mit Betreff `[LernKonsole] Fehler in quadrant/sektor/aufgaben-id`, lesbarem Text (Sektor, Version, Quelle, Aufgabentext, Beschreibung) und am Ende einem JSON-Block für die automatische Auswertung.
- **Als Datei speichern** lädt `fehler_<sektor>_<aufgabe>_<zeit>.json` herunter. **In Ordner speichern …** (Chrome/Edge) schreibt direkt in einen gewählten Ordner, z. B. einen Sammelordner für Meldungen.
- Alle Meldungen bleiben zusätzlich im Browser; „Alle … Meldungen herunterladen“ speichert sie in einer Datei.
- Eindeutige Zuordnung: `quadrant/sektor/aufgaben-id` + Sektor-Version + `rev` (+ Paket-Version und Quelle bei Abitur-Schnipseln).
- Ausblenden: `fehler: { knopf: false }` in `verzeichnis.js`.

**Gesammelt auswerten:** Meldungen (`.json`) und/oder gespeicherte Mails (`.eml`) in einen Ordner legen und

    python3 werkzeuge/fehlermeldungen-auslesen.py ORDNER

Ergebnis: `fehlermeldungen.csv`, `fehlermeldungen.md` (nach Aufgabe gruppiert, gut zum Übergeben an Claude) und `fehlermeldungen-gesamt.json`. Doppelte Meldungen zählen einmal.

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
- Die Konsole hat eine eigene Version (`TK-1.2`, in `konsole.js`), jeder Sektor ebenfalls (`version: 'PH-1.0'`). Das Briefing zeigt beide an.

## Prüfen

```bash
node werkzeuge/pruefe-sektor.js                  # alle Sektoren aus verzeichnis.js
node werkzeuge/pruefe-sektor.js pfad/zum/sektor.js
python3 werkzeuge/browsertest.py                 # braucht: pip install playwright && playwright install chromium
```

Das Prüfwerkzeug findet unter anderem: unbekannte Themen, falsche Antwort-Indizes, doppelte Antworten, Zeilennummern außerhalb des Materials, zu wenige Aufgaben für Mission oder Mini-Check. Bei Informatik-Sektoren rechnet es außerdem Programmausgaben nach.

Hat eine Sektor-Datei einen Schreibfehler, startet die Konsole trotzdem. Auf der Startseite steht dann ein Hinweis, welche Datei betroffen ist.

## Test als PDF (für Lehrkräfte)

In jeder Lektion erstellt der Knopf **Test erstellen (PDF)** einen Test zum Thema der Lektion.

- **Anzahl** frei wählbar (bis zur Zahl der passenden Aufgaben). Jede Aufgabe zählt **3 BE**. Aufgabenformate lassen sich abwählen, einzelne Aufgaben über „Tauschen“ ersetzen, „Neu auslosen“ zieht neu. Reihenfolge auf dem Blatt: erst kurze Formate (Wahr/falsch, Auswahl), dann längere (Zeilen, Reihenfolge, Fehler finden, Erklären).
- Überschrift, Bearbeitungszeit und Hinweistext sind änderbar. Optional wird bei Auswahl-, Wahr/falsch- und Zeilen-Aufgaben eine Begründung verlangt (1 BE Antwort + 2 BE Begründung).
- **Testbogen** (A4, kompakt gesetzt): Kopf mit Feldern für Name, Klasse/Kurs und Datum, je Aufgabe ein BE-Kasten, Schreiblinien je nach Format, am Ende eine Bewertungstabelle (BE je Aufgabe, Gesamt, Note/Notenpunkte, Kürzel Lehrkraft) und eine Zeile für die Unterschrift einer/eines Erziehungsberechtigten. Folgeseiten haben ein Namensfeld.
- **Lösungen** (zweites PDF): Kurzübersicht aller Antworten für die schnelle Korrektur, dann je Aufgabe die Lösung, die Erklärung aus dem Sektor bzw. die Musterlösung mit Erwartungen und ein Bewertungshinweis zur Aufteilung der 3 BE.
- Beide PDFs tragen dieselbe **Test-Nr.**; Antwortreihenfolgen werden bei jedem Auslosen neu gemischt.
- PDF ohne Bibliothek und offline: je Seite ein Graustufenbild mit 300 dpi (verlustfrei), gut zum Drucken und Kopieren.
- Auf Schülergeräten den Knopf ausblenden: in `quadranten/verzeichnis.js` `test: { knopf: false }` setzen.

## Lernzertifikat

Der Knopf **Zertifikat** am linken Rand zeigt die aktive Zeit der letzten 24 Stunden und öffnet das Zertifikat. Es fasst die gesamte Tätigkeit in der Konsole zusammen, getrennt nach Sektoren: Lesezeit je Lektion, Übungszeit, alle Runden mit Ergebnissen (auch abgebrochene), Ergebnisse nach Themen, Mini-Checks und die Spielzeit im Asteroiden-Scan.

- **Was gemessen wird:** alle 10 Sekunden, in welchem Bereich man gerade ist (Lektion lesen, Lektionsübersicht, Aufgaben/Auswertung, Briefing, Asteroiden-Scan). Gezählt wird nur, wenn die Seite sichtbar ist und in den letzten 3 Minuten eine Eingabe (Maus, Tastatur, Scrollen, Tippen) kam. Startseite und Zertifikatsseite zählen nicht.
- **Gespeichert** wird nur im Browser (localStorage): `tk_aktiv` (Zeitabschnitte) und `tk_verlauf` (Ergebnis je Runde). Keine Namen, keine Antworten. Einträge älter als 24 Stunden werden automatisch gelöscht; „Verlauf löschen“ löscht sofort alles. Duell-Runden kommen nicht aufs Zertifikat.
- Der Name wird nur beim Erstellen abgefragt und nicht gespeichert. Sektoren und Runden lassen sich abwählen (geteilte Rechner).
- **Quoten** beziehen sich auf bearbeitete Aufgaben; bei abgebrochenen Runden steht z. B. „1 / 1 von 12“.
- **Abbrechen:** Während einer Runde beendet der Knopf „Abbrechen“ (zweimal klicken) die Runde und zeigt die Auswertung. Wurde noch nichts beantwortet, geht es ohne Eintrag zurück.
- **Ausgabe nur als PDF** (A4, erzeugt ohne Bibliothek, offline): „PDF herunterladen“ und „Per Mail versenden“. Per Mail öffnet, wo möglich (Tablet, Handy, Windows mit Chrome/Edge), das Teilen-Menü mit dem PDF als Anhang. Sonst wird das PDF heruntergeladen und das Mailprogramm mit einer Zusammenfassung geöffnet; das PDF muss dann von Hand angehängt werden (mailto kann keine Anhänge).
- Empfänger vorbelegen: in `quadranten/verzeichnis.js` bei `zertifikat: { mail: '' }` eine Adresse eintragen.
- Das Zertifikat ist selbst erstellt und keine amtliche Bescheinigung.

### Zertifikate auswerten (für Lehrkräfte)

**Im Browser:** `auswertung.html` öffnen (Doppelklick oder vom Webserver) und die gesammelten PDFs, gespeicherten Mails (`.eml`) oder einen ganzen Ordner hineinziehen. Oben die **erwartete Zahl** an Zertifikaten eintragen (z. B. Kursgröße), daraus wird die Rücklaufquote. Die Seite zeigt Kennzahlen, Grafiken (Zeit je Schüler/in, Sektoren, Themen-Quoten, Lektionen, Runden, Uhrzeiten, Eingang nach Tag), eine sortierbare Schülertabelle mit Einzelheiten und die Dateiliste mit Prüfstatus. Ein Sektor-Filter grenzt alles auf einen Sektor ein; „CSV“ speichert die Schülertabelle, „Gesamt PNG“ in der Seitenleiste speichert die ganze Auswertung (Kennzahlen, Grafiken, Tabellen, geöffnete Einzelheiten) als ein Bild, der PNG-Knopf an jeder Grafik nur diese Grafik, „Drucken“ ergibt ein PDF.

- **Datenschutz:** Alles wird nur im Browser gelesen. Die Seite hat keine externen Bibliotheken und sperrt per Content-Security-Policy jede Netzwerkverbindung – auch auf einem Webserver wird nichts hochgeladen. Gespeichert wird nur die erwartete Zahl (localStorage). Vorbelegen per Adresse: `auswertung.html?erwartet=24`.
- Doppelte Dateien zählen einmal. Veränderte Zertifikate (Prüfcode passt nicht) werden markiert und nur auf Wunsch mitgezählt. Schickt jemand mehrere Zertifikate mit überschneidendem Zeitraum (24-h-Fenster), zählt nur das umfangreichste, damit Zeiten nicht doppelt eingehen. Namen werden ohne Groß-/Kleinschreibung zusammengeführt.
- Ältere Zertifikate (Formatversion 1, HTML/PNG) liest nur das Python-Werkzeug.

**Als CSV-Tabellen:**

Jedes PDF enthält die Daten als eingebetteten Dateianhang **`tk-zertifikat.json`** (in PDF-Programmen unter „Anhänge“ sichtbar) – nur das, was auch auf dem Zertifikat steht.

Auswerten: PDFs (oder ganze Mails als `.eml`) in einen Ordner legen und

    python3 werkzeuge/zertifikate-auslesen.py ORDNER

aufrufen (nur Python nötig). Es entstehen `zertifikate.csv`, `sektoren.csv`, `lektionen.csv`, `runden.csv` und `themen.csv` (Trennzeichen `;`, öffnen sich direkt in Excel/LibreOffice). Doppelt geschickte Zertifikate werden nur einmal gezählt. Der Prüfcode wird nachgerechnet; bearbeitete Daten werden als „VERÄNDERT“ gemeldet. Ältere Zertifikate (HTML/PNG, Formatversion 1) werden ebenfalls gelesen.

Aufbau (Formatversion 2; neue Felder werden nur ergänzt, bei Umbauten steigt `version`):

```json
{
 "format": "tk-zertifikat", "version": 2, "konsole": "TK-1.0", "erstellt": "2026-12-07T10:01:08Z",
 "name": "Lena Müller",
 "zeitraum": {"von": "…", "bis": "…"},
 "aktivMin": {"gesamt": 47, "lesen": 18, "ueben": 25, "spiel": 4},
 "summen": {"sektoren": 2, "runden": 5, "aufgaben": 51, "bearbeitet": 45, "richtig": 36, "quoteProzent": 80, "punkte": 6200, "besteSerie": 9, "rang": "Führungsoffizier/in"},
 "sektoren": [{
   "id": "felder-lk12", "titel": "Felder (LK 12)", "version": "…", "quadrant": "Physik", "stufe": "…",
   "aktivMin": {"gesamt": 30, "lesen": 18, "ueben": 12},
   "summen": {"runden": 3, "aufgaben": 27, "bearbeitet": 21, "richtig": 17, "quoteProzent": 81, "punkte": 3100, "besteSerie": 7, "rang": "…"},
   "lektionen": [{"id": "fko", "titel": "Koordinaten & Felder", "lesenMin": 6, "miniCheck": "bestanden"}],
   "themen": [{"id": "fko", "name": "Koordinaten & Felder", "richtig": 4, "aufgaben": 4}],
   "runden": [{"start": "…", "modus": "training|einsatz|thema|minicheck", "detail": "", "richtig": 12, "bearbeitet": 12, "aufgaben": 12, "punkte": 2100, "dauerMin": 9, "abgebrochen": false, "ohneZeitdruck": false, "bestanden": null}]
 }],
 "pruefcode": "BC3E-2084-1E08"
}
```

Zeiten stehen in UTC (ISO 8601), Dauern in ganzen Minuten. `miniCheck` ist `"bestanden"`, `"nicht bestanden"` oder `null`; `bestanden` gibt es nur bei Mini-Checks. Der Prüfcode ist eine Prüfsumme über die übrigen Daten (Schlüssel sortiert, ohne Leerraum, `pruefcode` leer) – kein Fälschungsschutz, aber ein Hinweis auf nachträgliche Änderungen.


## Optionen (TK-1.2)

Knopf **Optionen** am linken Rand, direkt unter „Zertifikat“. Die Seite bündelt:

- **Quadranten laden**: Paketdatei (.lkq) auswählen oder ins Fenster ziehen (Drag & Drop geht weiterhin überall), geladene Pakete ansehen und entfernen.
- **Vorinstallierte Pakete laden**: Pakete, die mit der Konsole im Ordner `pakete/` ausgeliefert werden, aber nicht beim Start geladen werden (anders als `verzeichnis.js → pakete`). Ein Klick auf „Laden“ (oder „Alle noch fehlenden laden“) übernimmt sie in den Browser wie „Quadrant laden“. Ist eine neuere Version ausgeliefert, steht dort „Aktualisieren“. Die Liste steht in `pakete/vorinstalliert.js`:
  ```js
  Konsole.vorinstalliert([
    { datei: 'abitur-physik-q1.lkq.js', id: 'abitur-physik-q1', version: 'AP-1.2', titel: '…', beschreibung: '', sektoren: 1, aufgaben: 109, groesse: 7645249 }
  ]);
  ```
  Nur `datei` ist Pflicht; `id` und `version` zeigen, ob das Paket schon geladen bzw. aktuell ist. Unter file:// kann der Browser keine .lkq-Dateien nachladen, deshalb liegen die Pakete zusätzlich als `.lkq.js` vor. Beides erzeugt `node werkzeuge/vorinstalliert.js pakete/a.lkq pakete/b.lkq …` (neue Liste) bzw. ohne Angaben (bestehende Liste neu aufbauen, z. B. nach einer neuen Paketversion).
- **Zertifikate auswerten**: Link auf `auswertung.html` (öffnet in neuem Tab), lässt sich unter „Knöpfe auf diesem Gerät“ ausblenden.
- **Export für Moodle**: SCORM je Sektor, Moodle-XML, Paketdatei (wie bisher, nur nicht mehr auf der Startseite).
- **Fehlermeldungen**: Empfänger-Adresse und Name voreinstellen, gesammelte Meldungen als JSON herunterladen oder die Liste leeren.
- **Spielweise – Ohne Zeitdruck**: Solche Runden tragen im Zertifikat den Vermerk „ohne Zeitdruck“ (PDF-Zeile und JSON `ohneZeitdruck: true`); die Auswertung zeigt sie in der Spalte „Ohne Zeitdruck“, bei „Runden nach Art“, in den Einzelheiten und im CSV, `zertifikate-auslesen.py` in runden.csv. Einsatz, Duell, Mini-Check und Themen-Training laufen ohne Uhr. Folgen: kein Zeitlimit (also auch kein „Zeit abgelaufen“), kein Zeitbonus (bis zu 50 Punkte je Aufgabe), Zeitstopp-Joker ausgeblendet. Schilde, Serien-Multiplikator, Scan-Energie und Mini-Check-Bestehen bleiben gleich. Gilt ab der nächsten Runde, nur in diesem Browser (`tk_optionen.ohneZeit`). In `verzeichnis.js` erzwingt `zeitdruck: false` es für alle.
- **Knöpfe auf diesem Gerät**: Test-PDF-Knopf, Fehler-melden-Knopf und Export-Bereich nur für diesen Browser ausblenden (localStorage `tk_optionen`). Was in `quadranten/verzeichnis.js` mit `knopf:false` abgeschaltet ist, bleibt aus.
- **Lernstand sichern / wiederherstellen**: alle Einträge der Konsole (`tk_…`) als `lernstand_DATUM.json`; Format `lernkonsole-lernstand`, Version 1. Pakete sind nicht enthalten.
- **Trainingssession löschen**: löscht alle Daten der Konsole in diesem Browser (localStorage/sessionStorage `tk_…` und alte `js07_…`, auf Wunsch auch die gespeicherten Pakete in IndexedDB). Sicherheitsabfrage: Dialog mit Aufzählung, Bestätigung durch Eintippen von LÖSCHEN. Andere Daten derselben Herkunft (z. B. andere lokale HTML-Seiten) bleiben unberührt. Danach startet die Konsole neu.

Code: `optionen.js` (Bildschirm `#scrOptionen`, Dialog `#loeschDlg`).

## Kursmaterial (TK-1.3)

Der Knopf **Material** am linken Rand zeigt Markdown-Archive von GitHub im LCARS-Stil der Konsole, z. B. das Repository `gruener-campus-malchow/material` (dieselben Dateien wie auf gcm.schule/material). Die Konsole lädt jedes Mal die aktuelle Datei und folgt nur deren Links; es gibt keine Kopie und keinen Suchindex. Neue Dateien erscheinen deshalb von selbst. Das funktioniert auch per Doppelklick (file://), weil GitHub das Lesen aus fremden Seiten erlaubt. Das Repository muss öffentlich sein.

- Links auf .md-Dateien und Ordner öffnen in der Konsole (Ordner → `index.md`, sonst `README.md`), auch wenn sie als gcm.schule-Adresse oder github.com-Link geschrieben sind. Knöpfe: Zurück, Ordner hoch, Übersicht, Archive (bei mehreren), Neu laden, Original.
- PDFs und fremde Seiten öffnen in einem neuen Tab, die Konsole bleibt offen.
- Markdown setzt die Konsole selbst um (marked, `lib/marked/`), Formeln mit KaTeX (`lib/katex/`); beides liegt lokal bei und wird erst bei Bedarf geladen. Formeln: `$$ … $$`, `\[ … \]` abgesetzt; `$ … $`, `\( … \)` im Text. Ein einzelnes „5 $“ bleibt Text, fehlerhafte Formeln erscheinen rot.
- `*.slides.md` sind Präsentationen: Folien werden an `---` getrennt. Eine Folie nach der anderen (Knöpfe, Pfeiltasten, Bild auf/ab, Leertaste), Vollbild, oder „Alle Folien“ untereinander.
- Bild-Hinweise im Alt-Text wie bei GCM Slides: `!white`, `!black`, `!round`, `!left`, `!right`, `!small`, `!large`, `!contain`, `!cover` (frei kombinierbar), z. B. `![Logo !right !white !round](…)`.
- `[toc]` wird zum Inhaltsverzeichnis. HTML im Markdown wird bereinigt (keine Skripte, keine eigenen Stile); das Aussehen kommt nur aus dem CSS der Konsole (`#matInhalt` in index.html).
- Archive fest eintragen in `quadranten/verzeichnis.js`: `material: { knopf: true, archive: [{ id, titel, repo, zweig, start, web }] }`. `web` (optional) ist dieselbe Sammlung im Netz; darüber werden Bilder aus dem Archiv geladen und gcm.schule-Links erkannt. `knopf: false` blendet den Knopf aus.
- Eigene Archive je Browser: **Optionen → Kursmaterial**, GitHub-Link zur Startdatei einfügen (z. B. `https://github.com/besitzer/repo/blob/main/index.md`).
- In SCORM-Paketen ist der Knopf ausgeblendet.
