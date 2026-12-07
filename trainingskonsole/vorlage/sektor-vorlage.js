/* =====================================================================
   VORLAGE FÜR EINEN NEUEN SEKTOR
   1. Diese Datei kopieren, z. B. nach quadranten/physik/optik.js
   2. id, titel, themen, mission, Lektionen und Aufgaben anpassen
   3. Den Pfad in quadranten/verzeichnis.js eintragen:  'physik/optik.js'
   4. Prüfen:  node werkzeuge/pruefe-sektor.js quadranten/physik/optik.js

   Wichtig: Alles bleibt innerhalb von (function () { … })(); – so stören sich
   mehrere Sektoren nicht gegenseitig.
   ===================================================================== */
(function () {

/* ---------------- LEKTIONEN ----------------
   Jede Lektion gehört zu einem Thema (cat). Ihr Mini-Check und das
   Themen-Training ziehen Aufgaben aus diesem Thema.
   Bausteine eines Abschnitts (parts), alle optional:
     h        Überschrift
     p        Text (HTML erlaubt: <b>, <i>, <code>)
     code     Material mit Zeilennummern (Rechnung, Text, Programm); Zeilen mit \n trennen
     out      Ergebnis-Kasten unter dem Material (Beschriftung: material.ausgabe)
     tabelle  { titel, head:[…], rows:[[…], …] }
     html     freies HTML, z. B. eine Tabelle <table class="ops">…</table>
     preview  HTML, das in einem weißen Kasten „Im Browser“ erscheint      */
const LESSONS = [
  {
    id: 'thema1', cat: 'thema1', group: 'Grundlagen',
    title: 'Titel der Lektion', kurz: 'Ein Satz, worum es geht',
    intro: 'Einleitung in ein bis drei Sätzen. <b>Wichtige Begriffe</b> fett.',
    parts: [
      { h: 'Erster Abschnitt', p: 'Erklärung …', code: 'Gegeben: …\nGesucht: …\nFormel: …', out: 'Ergebnis …' },
      { h: 'Zweiter Abschnitt', tabelle: { titel: 'Wertetabelle', head: ['x', '1', '2'], rows: [['y', '2', '4']] } }
    ],
    merke:  ['Merksatz 1', 'Merksatz 2'],
    fehler: ['Typischer Fehler 1', 'Typischer Fehler 2']
  }
];

Konsole.sektor({
  id: 'mein-sektor',              // eindeutig, nur Kleinbuchstaben, Ziffern, Bindestriche – auch der Direktlink: index.html#mein-sektor
  quadrant: 'physik',             // Ordner/ID des Quadranten
  titel: 'Titel des Sektors',
  kurz: 'Kurzname',               // erscheint in der Seitenleiste
  version: 'XX-1.0',
  stufe: 'Klasse 8',
  beschreibung: 'Ein bis zwei Sätze für das Briefing.',
  material: { art: 'text', ausgabe: 'Ergebnis' },   // art: 'text' (Rechnungen, Sätze) oder 'code' (Programme)
  puzzleName: 'Puzzle',

  // Themen innerhalb des Sektors. farbe: o p l b t r y g oder CSS-Farbe
  themen: {
    thema1: { name: 'Erstes Thema',  farbe: 'o' },
    thema2: { name: 'Zweites Thema', farbe: 'b' }
  },

  // Zusammensetzung einer Mission: Anzahl Aufgaben pro Thema + feste Anzahl Sonderformate
  mission: {
    themen:  { thema1: 1, thema2: 1 },     // im echten Sektor z. B. 2–3 pro Thema (genug Aufgaben anlegen!)
    formate: { puzzle: 1, bug: 1, text: 1 }
  },

  lektionen: LESSONS,

  /* ---------------- AUFGABEN ----------------
     Bei Auswahl-Aufgaben steht die RICHTIGE Antwort immer an erster Stelle –
     die Konsole mischt die Reihenfolge beim Anzeigen.                        */
  aufgaben: function (A) {
    const { mc, tf, ln, od, pz, bg, tx } = A;

    // Auswahl:      mc(thema, frage, material oder null, [richtig, falsch, falsch, …], erklärung)
    mc('thema1', 'Frage?', null, ['Richtige Antwort', 'Falsch 1', 'Falsch 2', 'Falsch 3'], 'Erklärung, warum.');

    // Wahr/falsch:  tf(thema, aussage, true|false, erklärung)
    tf('thema1', 'Eine Aussage, die stimmt.', true, 'Erklärung.');

    // Zeile finden: ln(thema, frage, material, index der richtigen Zeile (ab 0) oder [mehrere], erklärung)
    ln('thema2', 'Klicke auf die Zeile mit …', 'Zeile 1\nZeile 2\nZeile 3', 1, 'Zeile 2, weil …');

    // Reihenfolge:  od(thema, frage, [schritt1, schritt2, …] in richtiger Reihenfolge, erklärung)
    od('thema2', 'Bringe in die richtige Reihenfolge.', ['Erst', 'Dann', 'Zuletzt'], 'Erklärung.');

    // Puzzle:       pz(thema, aufgabe, 'zeile1\nzeile2\n…' in richtiger Reihenfolge, erklärung, null, [[alternative Reihenfolge als Indizes]])
    pz('thema1', 'Ordne die Lösungsschritte.', 'Gegeben: …\nGesucht: …\nFormel: …\nErgebnis: …', 'Erklärung.', null, [[1, 0, 2, 3]]);

    // Fehler finden: bg(thema, ziel, material, index der fehlerhaften Zeile, [richtige Korrektur, falsch, falsch, falsch], erklärung)
    bg('thema2', 'Was soll herauskommen?', 'Richtige Zeile\nFalsche Zeile', 1, ['Korrigierte Zeile', 'Andere falsche Zeile', 'Noch eine', 'Und noch eine'], 'Erklärung des Fehlers.');

    // Erklären:     tx(thema, aufgabe, material oder null, musterantwort, [checklistenpunkt, …])
    tx('thema1', 'Erkläre in ganzen Sätzen …', null, 'Musterantwort in ganzen Sätzen.', ['Punkt 1', 'Punkt 2', 'Punkt 3']);
  }
});

})();
