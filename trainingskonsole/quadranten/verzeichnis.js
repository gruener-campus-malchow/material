/* =====================================================================
   VERZEICHNIS DER QUADRANTEN (Fächer) UND SEKTOREN (Inhaltspakete)

   Neuen Sektor hinzufügen:
     1. Sektor-Datei in den Ordner des Quadranten legen, z. B. quadranten/physik/optik.js
     2. Den Dateinamen unten bei „sektoren“ eintragen: 'physik/optik.js'
   Neuen Quadranten hinzufügen: Ordner anlegen und einen Block wie unten ergänzen.

   farbe: o (orange), p (pfirsich), l (lavendel), b (blauviolett), t (hellblau),
          r (rot), y (gelb), g (grün) – oder eine CSS-Farbe wie '#66cc99'.

   Läuft die Konsole auf einem Webserver mit PHP, findet verzeichnis.php neue
   Sektor-Dateien in den Quadranten-Ordnern auch ohne Eintrag hier automatisch.
   ===================================================================== */
Konsole.verzeichnis({
  // Zertifikat: optionale Adresse, die beim Knopf „Per Mail versenden“ als Empfänger eingetragen wird
  zertifikat: { mail: '' },
  // Test als PDF: Knopf „Test erstellen“ in den Lektionen (für Lehrkräfte). false blendet ihn aus, z. B. auf Schülergeräten.
  test: { knopf: true },
  // Fehler melden: Knopf bei jeder Aufgabe. false blendet ihn aus.
  fehler: { knopf: true },
  // Export für Moodle (SCORM, Moodle-XML, Paketdatei) auf der Startseite. false blendet den Knopf aus, z. B. auf Schülergeräten.
  export: { knopf: true },
  // Zeitdruck: false schaltet Zeitlimit, Zeitbonus und Zeitstopp für alle ab (sonst wählbar unter Optionen → Spielweise).
  // zeitdruck: false,
  // Kursmaterial: Knopf „Material“ zeigt Markdown-Archive von GitHub im Stil der Konsole (immer aktuell, auch per Doppelklick).
  // repo: öffentliches GitHub-Repository, zweig, start: Startdatei, web: optional dieselben Dateien im Netz (für Links und Bilder).
  // Weitere Archive lassen sich je Browser in den Optionen eintragen. knopf: false blendet den Knopf aus.
  material: {
    knopf: true,
    archive: [
      { id: 'gcm', titel: 'Material GCM', repo: 'gruener-campus-malchow/material', zweig: 'main', start: 'index.md', web: 'https://gcm.schule/material/' }
    ]
  },
  // Fest eingebundene Quadranten-Pakete (.lkq.js, liegen im Ordner quadranten/). Pakete können auch per „Quadrant laden“ kommen.
  pakete: [
    // 'abitur-physik.lkq.js'
  ],
  quadranten: [
    {
      id: 'informatik',
      name: 'Informatik',
      farbe: 'b',
      beschreibung: 'Programmieren und Webtechnologien',
      sektoren: [
        'informatik/js-events.js'
      ]
    },
    {
      id: 'physik',
      name: 'Physik',
      farbe: 'o',
      beschreibung: 'Mechanik, Messen und Experimentieren',
      sektoren: [
        'physik/bewegung-freier-fall.js',
        'physik/felder-lk12.js'
      ]
    }
  ]
});
