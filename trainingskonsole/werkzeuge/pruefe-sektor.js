#!/usr/bin/env node
/* =====================================================================
   PRÜFWERKZEUG FÜR SEKTOR-DATEIEN
   Aufruf:  node werkzeuge/pruefe-sektor.js quadranten/physik/bewegung-freier-fall.js
            node werkzeuge/pruefe-sektor.js            (prüft alle Sektoren aus verzeichnis.js)
   Prüft Aufbau und Antworten. Bei Informatik-Sektoren mit Material „code“
   werden Programmausgaben, Puzzle-Lösungen und Korrekturen zusätzlich ausgeführt.
   ===================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function baukasten(def){
  const L = [];
  const A = {
    liste: L,
    add(o){ L.push(o); return o; },
    mc(c, q, code, a, e, x){ return A.add(Object.assign({c, t:'mc', q, code, a, k:0, e}, x || {})); },
    tf(c, q, wahr, e){ return A.add({c, t:'tf', q, a:['Wahr','Falsch'], k: wahr ? 0 : 1, e}); },
    ln(c, q, code, k, e, x){ return A.add(Object.assign({c, t:'line', q, code, k: Array.isArray(k) ? k : [k], e}, x || {})); },
    od(c, q, a, e, code){ return A.add({c, t:'order', q, a, e, code}); },
    out(c, code, a, e){ return A.mc(c, 'Was gibt das Programm in der Konsole aus?', code, a, e, {o:1}); },
    val(c, name, code, a, e){ return A.mc(c, 'Welchen Wert hat die Variable ' + name + ' am Ende?', code, a, e, {v:name}); },
    pz(c, task, code, e, out, alts){ return A.add({c, t:'puzzle', q: task, a: code.split('\n'), e, out, alts}); },
    bg(c, goal, code, k, fixes, e, want){ return A.add({c, t:'bug', q: goal, code, k:[k], a: fixes, kf:0, e, want}); },
    tx(c, q, code, model, chk){ return A.add({c, t:'text', q, code, model, chk, e: model}); },
    abi(c, o){ return A.add(Object.assign({c, t:'abi', q: o.titel || (o.teilaufgaben || []).map(t => t.text).join(' ')}, o)); }
  };
  Object.assign(A, {auswahl:A.mc, wahrFalsch:A.tf, zeileFinden:A.ln, reihenfolge:A.od, puzzle:A.pz, fehlerFinden:A.bg, erklaeren:A.tx});
  return A;
}

function lade(datei){
  const sektoren = [];
  const Konsole = { sektor(def){ const A = baukasten(def); if(typeof def.aufgaben === 'function') def.aufgaben(A); else (def.aufgaben || []).forEach(q => A.add(q)); def.pool = A.liste; sektoren.push(def); }, verzeichnis(){} };
  vm.runInNewContext(fs.readFileSync(datei, 'utf8'), {Konsole, console}, {filename: datei});
  return sektoren;
}

function run(code){
  const o = [];
  vm.runInNewContext(code, {console:{log:(...a) => o.push(a.join(' '))}, alert(){}}, {timeout: 500});
  return o.length ? o.join(' ') : '(keine Ausgabe)';
}
function runVal(code, name){
  return String(vm.runInNewContext(code + '\n;' + name, {console:{log(){}}, alert(){}}, {timeout: 500}));
}

function pruefe(def, datei){
  const F = [], W = [];
  const themen = Object.keys(def.themen || {});
  const pool = def.pool;
  if(!def.id) F.push('Sektor hat keine id.');
  if(!def.titel) F.push('Sektor hat keinen titel.');
  if(!themen.length) F.push('Keine themen definiert.');
  pool.forEach((q, i) => {
    const wo = '#' + (i+1) + ' (' + q.t + ', „' + String(q.q).slice(0, 50) + '…“)';
    if(!themen.includes(q.c)) F.push(wo + ': unbekanntes Thema „' + q.c + '“.');
    if(q.t === 'abi'){ if(!q.quelle || !q.quelle.jahr || !q.quelle.dokument) F.push(wo + ': Quellenangabe fehlt (quelle.jahr, kurs, termin, dokument).'); if(!(q.teilaufgaben || []).length) F.push(wo + ': keine teilaufgaben.'); return; }   // genaue Prüfung: werkzeuge/paket.js pruefen
    if(!q.e && q.t !== 'text') W.push(wo + ': keine Erklärung.');
    if(q.t === 'mc' || q.t === 'tf' || q.t === 'bug'){
      if(!Array.isArray(q.a) || q.a.length < 2) F.push(wo + ': weniger als 2 Antworten.');
      else if(new Set(q.a).size !== q.a.length) F.push(wo + ': doppelte Antworten.');
      const k = q.t === 'bug' ? q.kf : q.k;
      if(!(k >= 0 && k < (q.a || []).length)) F.push(wo + ': Index der richtigen Antwort passt nicht.');
    }
    if(q.t === 'line' || q.t === 'bug'){
      const n = String(q.code || '').split('\n').length;
      if(!q.code) F.push(wo + ': kein Material (code).');
      else if(!q.k.every(k => k >= 0 && k < n)) F.push(wo + ': Zeilennummer außerhalb des Materials (Zählung beginnt bei 0).');
    }
    if(q.t === 'bug' && q.code){
      const fehlerZeile = q.code.split('\n')[q.k[0]].trim();
      if(q.a.includes(fehlerZeile)) F.push(wo + ': eine Korrektur ist identisch mit der fehlerhaften Zeile.');
    }
    if(q.t === 'order' || q.t === 'puzzle'){
      if(!Array.isArray(q.a) || q.a.length < 2) F.push(wo + ': weniger als 2 Teile.');
      (q.alts || []).forEach(al => { if(al.length !== q.a.length || [...al].sort().join() !== q.a.map((_, j) => j).join()) F.push(wo + ': alternative Reihenfolge ist keine Vertauschung aller Teile.'); });
    }
    if(q.t === 'text' && (!q.model || !Array.isArray(q.chk) || !q.chk.length)) F.push(wo + ': Musterantwort oder Checkliste fehlt.');

    // Ausführbare Prüfungen (nur JavaScript-Code)
    const js = (def.material || {}).art !== 'text';
    try{
      if(js && q.o){ const g = run(q.code); if(g !== q.a[q.k]) F.push(wo + ': Ausgabe ist „' + g + '“, als richtig angegeben ist „' + q.a[q.k] + '“.'); if(q.a.some((x, j) => j !== q.k && x === g)) F.push(wo + ': eine falsche Antwort stimmt mit der Ausgabe überein.'); }
      if(js && q.v){ const g = runVal(q.code, q.v); if(g !== q.a[q.k]) F.push(wo + ': Wert ist „' + g + '“, angegeben „' + q.a[q.k] + '“.'); }
      if(js && q.t === 'puzzle' && q.out){
        if(run(q.a.join('\n')) !== q.out) F.push(wo + ': die Lösung ergibt nicht die angegebene Ausgabe.');
        (q.alts || []).forEach(al => { if(run(al.map(j => q.a[j]).join('\n')) !== q.out) F.push(wo + ': eine alternative Reihenfolge ergibt eine andere Ausgabe.'); });
      }
      if(js && q.t === 'bug' && q.want){
        const L = q.code.split('\n'), ind = L[q.k[0]].match(/^ */)[0];
        L[q.k[0]] = ind + q.a[q.kf];
        const g = run(L.join('\n'));
        if(g !== q.want) F.push(wo + ': die korrigierte Fassung ergibt „' + g + '“ statt „' + q.want + '“.');
      }
    }catch(e){ F.push(wo + ': Ausführung fehlgeschlagen – ' + e.message); }
  });

  // Mission und Lektionen
  const m = def.mission || {};
  Object.entries(m.themen || {}).forEach(([c, n]) => {
    if(!themen.includes(c)) F.push('Mission: unbekanntes Thema „' + c + '“.');
    const verf = pool.filter(q => q.c === c && !Object.keys(m.formate || {}).includes(q.t)).length;
    if(verf < n) F.push('Mission: Thema „' + c + '“ braucht ' + n + ' Aufgaben, es gibt nur ' + verf + '.');
    else if(verf < 3 * n) W.push('Thema „' + c + '“ hat nur ' + verf + ' passende Aufgaben – Missionen wiederholen sich schnell.');
  });
  Object.entries(m.formate || {}).forEach(([t, n]) => {
    const verf = pool.filter(q => q.t === t).length;
    if(verf < n) F.push('Mission: Format „' + t + '“ braucht ' + n + ' Aufgaben, es gibt nur ' + verf + '.');
  });
  (def.lektionen || []).forEach(l => {
    const c = l.cat || l.id;
    if(!themen.includes(c)) F.push('Lektion „' + l.title + '“: unbekanntes Thema „' + c + '“.');
    if(pool.filter(q => q.c === c).length < 3) F.push('Lektion „' + l.title + '“: weniger als 3 Aufgaben für den Mini-Check.');
    if(!l.title || !l.intro || !Array.isArray(l.parts)) F.push('Lektion „' + (l.title || l.id) + '“: title, intro oder parts fehlt.');
  });

  const typen = {}; pool.forEach(q => typen[q.t] = (typen[q.t] || 0) + 1);
  const proThema = {}; pool.forEach(q => proThema[q.c] = (proThema[q.c] || 0) + 1);
  console.log('\n■ ' + def.titel + '  [' + def.id + ']  –  ' + path.relative(root, datei));
  console.log('  ' + pool.length + ' Aufgaben · ' + (def.lektionen || []).length + ' Lektionen');
  console.log('  Formate: ' + Object.entries(typen).map(([k, v]) => k + ' ' + v).join(', '));
  console.log('  Themen:  ' + Object.entries(proThema).map(([k, v]) => k + ' ' + v).join(', '));
  W.forEach(w => console.log('  Hinweis: ' + w));
  F.forEach(f => console.log('  FEHLER:  ' + f));
  console.log(F.length ? '  ✗ ' + F.length + ' Fehler' : '  ✓ keine Fehler');
  return F.length;
}

let dateien = process.argv.slice(2);
if(!dateien.length){
  const liste = [];
  vm.runInNewContext(fs.readFileSync(path.join(root, 'quadranten/verzeichnis.js'), 'utf8'), {Konsole:{verzeichnis(v){ v.quadranten.forEach(q => q.sektoren.forEach(s => liste.push(path.join(root, 'quadranten', s)))); }}});
  dateien = liste;
}
let fehler = 0;
dateien.forEach(d => { try{ lade(d).forEach(def => fehler += pruefe(def, d)); }catch(e){ console.log('\n■ ' + d + '\n  FEHLER: Datei lässt sich nicht laden – ' + e.message); fehler++; } });
process.exit(fehler ? 1 : 0);
