#!/usr/bin/env node
/* =====================================================================
   PAKET-WERKZEUG: Quadranten-Pakete packen, prüfen und exportieren
   (Grundlage für Weitergabe über Moodle / Lernraum Berlin)

   node werkzeuge/paket.js packen  quadranten/physik/felder-lk12.js [weitere.js] [-o pakete/x.lkq] [--id x] [--titel "…"] [--quadrant physik] [--js]
        Wandelt Sektor-Dateien (.js) in ein Paket (.lkq) um. Mit --js zusätzlich als .lkq.js
        (zum festen Eintrag in verzeichnis.js unter „pakete“).
   node werkzeuge/paket.js pruefen  pakete/x.lkq [weitere]
        Prüft Pakete: Aufbau, IDs, Quellenangaben, BE, Bilder, Mission.
   node werkzeuge/paket.js scorm    QUELLEN… [--sektor id]… [--einzeln] [--mastery 60] [-o ordner]
        SCORM-1.2-ZIP für Moodle. QUELLEN: .lkq/.lkq.js/.json oder Sektor-.js.
        Ohne --sektor alle Sektoren der Quellen; --einzeln = ein ZIP je Sektor.
   node werkzeuge/paket.js moodle   QUELLEN… [--sektor id]… [-o fragen.xml]
        Moodle-XML-Fragen (Auswahl, Wahr/falsch, Erklären, Abitur als Freitext).
   node werkzeuge/paket.js js       pakete/x.lkq
        Erzeugt x.lkq.js (Konsole.paket(...)) neben der Datei.
   ===================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

/* ---------- Konsole in einer Sandbox laden (echte konsole.js, damit IDs gleich sind) ---------- */
function sandbox(){
  const ctx = { console, setInterval(){}, setTimeout(){}, clearInterval(){}, TextEncoder, JSON, Math, Date,
    document: { addEventListener(){}, documentElement: { classList: { add(){} } } },
    localStorage: { getItem(){ return null; }, setItem(){} }, location: { hash: '', protocol: 'file:' }, history: {}, navigator: {} };
  ctx.window = ctx; vm.createContext(ctx);
  for(const f of ['konsole.js', 'operatoren.js', 'pakete.js', 'export.js'])
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8') + (f === 'konsole.js' ? '\n;window.Konsole = Konsole;' : ''), ctx, { filename: f });
  const vz = path.join(root, 'quadranten', 'verzeichnis.js');
  if(fs.existsSync(vz)){ vm.runInContext(fs.readFileSync(vz, 'utf8'), ctx, { filename: 'verzeichnis.js' }); ctx.Konsole.paketDateien = []; }
  return ctx;
}
function quelleLaden(ctx, datei, quadrantOpt){
  const K = ctx.Konsole, text = fs.readFileSync(datei, 'utf8');
  if(/\.(lkq|json)$/i.test(datei) || /\.lkq\.js$/i.test(datei)){
    const p = ctx.Pakete.parse(text), r = ctx.Pakete.registrieren(p, 'datei');
    if(!r.ok){ console.error('✗ ' + datei + ':\n  ' + r.fehler.join('\n  ')); process.exit(1); }
    return K.pakete[p.id].sektoren;
  }
  K._letzter = null;
  vm.runInContext(text, ctx, { filename: datei });
  if(!K._letzter){ console.error('✗ ' + datei + ' enthält keinen Sektor.'); process.exit(1); }
  const d = K.sektoren[K._letzter];
  const rel = path.relative(path.join(root, 'quadranten'), path.resolve(datei)).split(path.sep).join('/');
  let q = K.quadranten.find(x => x.sektoren.includes(rel));
  if(quadrantOpt) q = K.quadranten.find(x => x.id === quadrantOpt) || K.quadrant({ id: quadrantOpt });
  if(!q) q = K.quadrant({ id: rel.includes('/') ? rel.split('/')[0] : (d.quadrant || 'allgemein') });
  q.geladen = q.geladen || []; if(!q.geladen.includes(d.id)) q.geladen.push(d.id);
  d.quadrant = q.id; d.datei = rel;
  return [d.id];
}

/* ---------- Argumente ---------- */
const [, , befehl, ...rest] = process.argv;
const opt = { quellen: [], sektor: [] };
for(let i = 0; i < rest.length; i++){
  const a = rest[i];
  if(a === '-o') opt.o = rest[++i];
  else if(a === '--sektor') opt.sektor.push(rest[++i]);
  else if(a.startsWith('--')){ const k = a.slice(2); opt[k] = (rest[i + 1] && !rest[i + 1].startsWith('-')) && !['einzeln', 'js'].includes(k) ? rest[++i] : true; }
  else opt.quellen.push(a);
}
function hilfe(){ console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 20).join('\n').replace(/^ {3}/gm, '')); process.exit(1); }
if(!befehl || !opt.quellen.length) hilfe();
const schreib = (datei, daten) => { fs.mkdirSync(path.dirname(path.resolve(datei)), { recursive: true }); fs.writeFileSync(datei, daten); };
const mb = n => (n / 1048576).toFixed(2) + ' MB';

if(befehl === 'pruefen'){
  const ctx = sandbox(); let schlecht = 0;
  opt.quellen.forEach(d => {
    let p; try{ p = ctx.Pakete.parse(fs.readFileSync(d, 'utf8')); }catch(e){ console.log('✗ ' + d + ': kein gültiges JSON – ' + e.message); schlecht++; return; }
    const r = ctx.Pakete.pruefe(p);
    const n = (p.sektoren || []).reduce((a, s) => a + (s.aufgaben || []).length, 0), abi = (p.sektoren || []).reduce((a, s) => a + (s.aufgaben || []).filter(q => q.t === 'abi').length, 0);
    console.log((r.fehler.length ? '✗ ' : '✓ ') + d + ' · ' + (p.titel || p.id) + ' · ' + (p.sektoren || []).length + ' Sektoren · ' + n + ' Aufgaben (' + abi + ' Abitur) · ' + Object.keys(p.medien || {}).length + ' Bilder · ' + mb(fs.statSync(d).size));
    r.fehler.forEach(f => console.log('   FEHLER  ' + f));
    r.warnungen.forEach(w => console.log('   Hinweis ' + w));
    if(r.fehler.length) schlecht++;
  });
  process.exit(schlecht ? 1 : 0);
}

if(befehl === 'js'){
  opt.quellen.forEach(d => { const ctx = sandbox(); const p = ctx.Pakete.parse(fs.readFileSync(d, 'utf8')); const z = d.replace(/\.(lkq|json)$/i, '') + '.lkq.js';
    schreib(z, '/* LernKonsole-Paket „' + (p.titel || p.id) + '“ – in quadranten/verzeichnis.js unter pakete eintragen */\nKonsole.paket(' + JSON.stringify(p) + ');\n'); console.log('✓ ' + z); });
  process.exit(0);
}

const ctx = sandbox(), K = ctx.Konsole;
let ids = [];
opt.quellen.forEach(d => { ids = ids.concat(quelleLaden(ctx, d, befehl === 'packen' ? opt.quadrant : null)); });
if(opt.sektor.length){ const fehlt = opt.sektor.filter(s => !K.sektoren[s]); if(fehlt.length){ console.error('✗ Unbekannte Sektoren: ' + fehlt.join(', ') + '. Vorhanden: ' + ids.join(', ')); process.exit(1); } ids = opt.sektor; }
if(K.fehler.length) K.fehler.forEach(f => console.log('Hinweis: ' + f));

if(befehl === 'packen'){
  const pakete = ctx.Export.paketeFuer(ids, K);
  if(pakete.length > 1){ console.error('✗ Die Sektoren gehören zu verschiedenen Quadranten (' + pakete.map(p => p.quadrant.id).join(', ') + '). Bitte je Quadrant packen oder --quadrant angeben.'); process.exit(1); }
  const p = pakete[0];
  p.id = opt.id || (ids.length === 1 ? ids[0] : p.quadrant.id + '-paket');
  p.titel = opt.titel || (ids.length === 1 ? K.sektoren[ids[0]].titel : p.quadrant.name);
  p.version = opt.version || (ids.length === 1 ? K.sektoren[ids[0]].version || '' : '');
  p.erstellt = new Date().toISOString().slice(0, 10);
  if(opt.lizenz) p.lizenz = opt.lizenz;
  const ordered = { format: p.format, formatVersion: p.formatVersion, id: p.id, version: p.version, titel: p.titel, erstellt: p.erstellt };
  Object.assign(ordered, p);
  const r = ctx.Pakete.pruefe(ordered);
  const ziel = opt.o || path.join(root, 'pakete', p.id + '.lkq');
  schreib(ziel, JSON.stringify(ordered, null, 1));
  console.log((r.fehler.length ? '✗ ' : '✓ ') + ziel + ' · ' + ordered.sektoren.length + ' Sektor(en) · ' + ordered.sektoren.reduce((a, s) => a + s.aufgaben.length, 0) + ' Aufgaben · ' + mb(fs.statSync(ziel).size));
  r.fehler.forEach(f => console.log('   FEHLER  ' + f)); r.warnungen.forEach(w => console.log('   Hinweis ' + w));
  if(opt.js){ const z = ziel.replace(/\.lkq$/, '') + '.lkq.js'; schreib(z, '/* LernKonsole-Paket „' + ordered.titel + '“ */\nKonsole.paket(' + JSON.stringify(ordered) + ');\n'); console.log('✓ ' + z); }
  process.exit(r.fehler.length ? 1 : 0);
}

if(befehl === 'scorm'){
  const konsole = {};
  ctx.Export.KONSOLE_DATEIEN.forEach(n => { const f = path.join(root, n); if(fs.existsSync(f)) konsole[n] = fs.readFileSync(f, 'utf8'); });
  const gruppen = opt.einzeln ? ids.map(i => [i]) : [ids];
  const ordner = opt.o || path.join(root, 'export');
  gruppen.forEach(g => {
    const r = ctx.Export.scorm(g, K, konsole, { mastery: opt.mastery != null ? +opt.mastery : 60, titel: opt.titel });
    const z = path.join(ordner, r.name); schreib(z, Buffer.from(r.data));
    console.log('✓ ' + z + ' · „' + r.titel + '“ · ' + mb(r.data.length));
  });
  process.exit(0);
}

if(befehl === 'moodle'){
  const r = ctx.Export.moodleXML(ctx.Export.paketeFuer(ids, K));
  const z = opt.o || path.join(root, 'export', 'moodle-fragen.xml');
  schreib(z, r.text);
  console.log('✓ ' + z + ' · ' + r.stat.ok + ' Fragen' + (Object.keys(r.stat.ausgelassen).length ? ' · nicht exportierbar: ' + JSON.stringify(r.stat.ausgelassen) : ''));
  process.exit(0);
}
hilfe();
