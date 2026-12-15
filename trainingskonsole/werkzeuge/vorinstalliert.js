#!/usr/bin/env node
/* =====================================================================
   VORINSTALLIERTE PAKETE (TK-1.2)
   Erzeugt zu Paketdateien (.lkq) die ladbare Form x.lkq.js und schreibt die
   Liste pakete/vorinstalliert.js. Die Konsole zeigt diese Liste unter
   Optionen → „Vorinstallierte Pakete laden“. Ein Klick lädt das Paket in den
   Browser (IndexedDB), genau wie „Quadrant laden“. Nichts davon wird beim
   Start automatisch geladen (anders als verzeichnis.js → pakete).

   node werkzeuge/vorinstalliert.js pakete/a.lkq pakete/b.lkq …
        Neue Liste aus genau diesen Paketen (Reihenfolge = Anzeige).
   node werkzeuge/vorinstalliert.js
        Liste neu aufbauen: alle Einträge der bestehenden Liste, .lkq.js und
        Angaben (Version, Anzahl Aufgaben, Größe) aus den .lkq aktualisieren.

   Format der Liste (nur „datei“ ist Pflicht, der Rest dient der Anzeige;
   „id“ und „version“ zeigen an, ob das Paket schon geladen/aktuell ist):
   Konsole.vorinstalliert([
     { datei: 'x.lkq.js', id: 'x', version: '1.0', titel: '…', beschreibung: '…',
       sektoren: 1, aufgaben: 30, groesse: 19396 }
   ]);
   ===================================================================== */
const fs = require('fs'), path = require('path');
const ordner = path.join(__dirname, '..', 'pakete');
const listeDatei = path.join(ordner, 'vorinstalliert.js');

let quellen = process.argv.slice(2);
let alt = [];
if(fs.existsSync(listeDatei)){
  const Konsole = { vorinstalliert(l){ alt = l; } };
  new Function('Konsole', fs.readFileSync(listeDatei, 'utf8'))(Konsole);
}
if(!quellen.length){
  if(!alt.length){ console.error('Keine Pakete angegeben und keine Liste vorhanden.'); process.exit(1); }
  quellen = alt.map(e => path.join(ordner, e.datei.replace(/\.js$/, '')));
}
const liste = [];
for(const q of quellen){
  const voll = path.resolve(q);
  if(path.dirname(voll) !== ordner){ console.error('✗ ' + q + ': Paket muss im Ordner pakete/ liegen.'); process.exit(1); }
  const text = fs.readFileSync(voll, 'utf8');
  const p = JSON.parse(text);
  if(p.format !== 'lernkonsole-quadrant'){ console.error('✗ ' + q + ': keine Paketdatei.'); process.exit(1); }
  const js = voll.replace(/\.(lkq|json)$/i, '') + '.lkq.js';
  fs.writeFileSync(js, '/* LernKonsole-Paket „' + (p.titel || p.id) + '“ – vorinstalliert, wird bei Bedarf unter Optionen geladen */\nKonsole.paket(' + JSON.stringify(p) + ');\n');
  const vorher = alt.find(e => e.id === p.id) || {};
  liste.push({ datei: path.basename(js), id: p.id, version: p.version || '', titel: p.titel || p.id,
    beschreibung: vorher.beschreibung || p.beschreibung || '', sektoren: p.sektoren.length,
    aufgaben: p.sektoren.reduce((a, s) => a + (s.pool || s.aufgaben || []).length, 0), groesse: Buffer.byteLength(text) });
  console.log('✓ ' + path.relative(process.cwd(), js));
}
fs.writeFileSync(listeDatei, '/* Vorinstallierte Pakete: werden NICHT beim Start geladen, sondern bei Bedarf unter\n   Optionen → „Vorinstallierte Pakete laden“ in den Browser übernommen.\n   Erzeugt mit: node werkzeuge/vorinstalliert.js (siehe dort). Von Hand ergänzen geht auch. */\nKonsole.vorinstalliert(' +
  JSON.stringify(liste, null, 2).replace(/\n {4}/g, ' ').replace(/\n  \}/g, ' }') + ');\n');
console.log('✓ pakete/vorinstalliert.js (' + liste.length + ' Pakete)');
