/* =====================================================================
   EXPORT FÜR MOODLE / LERNRAUM BERLIN (für Lehrkräfte)
   - SCORM 1.2: Konsole + ausgewählte Sektoren als ZIP. In Moodle als
     Aktivität „SCORM-Paket“ hochladen. Punkte gehen ins Bewertungsbuch.
     Wahlweise ein Paket je Sektor oder alle gewählten Sektoren in einem.
   - Moodle-XML: Auswahl-, Wahr/falsch-, Erklär- und Abituraufgaben als
     Fragensammlung (Kategorie je Sektor und Thema) für Moodle-Tests.
   Alles entsteht im Browser, nichts wird übertragen.
   Läuft auch in Node.js (werkzeuge/paket.js).
   ===================================================================== */
(function () {
'use strict';

/* ---------------- ZIP (ohne Kompression) ---------------- */
const CRC = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b){ let c = 0xFFFFFFFF; for(let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const utf8 = s => new TextEncoder().encode(s);
function zip(dateien){
  const teile = [], zentral = []; let off = 0;
  const d = new Date(), zeit = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), datum = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  dateien.forEach(f => {
    const name = utf8(f.name), daten = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(daten);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, zeit, true); h.setUint16(12, datum, true); h.setUint32(14, crc, true); h.setUint32(18, daten.length, true); h.setUint32(22, daten.length, true);
    h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    teile.push(new Uint8Array(h.buffer), name, daten);
    const z = new DataView(new ArrayBuffer(46));
    z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint16(10, 0, true);
    z.setUint16(12, zeit, true); z.setUint16(14, datum, true); z.setUint32(16, crc, true); z.setUint32(20, daten.length, true); z.setUint32(24, daten.length, true);
    z.setUint16(28, name.length, true); z.setUint32(42, off, true);
    zentral.push(new Uint8Array(z.buffer), name);
    off += 30 + name.length + daten.length;
  });
  const zlen = zentral.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, zlen, true); e.setUint32(16, off, true);
  const alle = teile.concat(zentral, [new Uint8Array(e.buffer)]);
  const out = new Uint8Array(alle.reduce((a, b) => a + b.length, 0)); let p = 0;
  alle.forEach(b => { out.set(b, p); p += b.length; });
  return out;
}

/* ---------------- Sektoren als Daten ---------------- */
const FELDER = ['id', 'titel', 'kurz', 'gruppe', 'reihenfolge', 'version', 'stufe', 'beschreibung', 'material', 'puzzleName', 'themen', 'mission', 'lektionenText', 'lektionen', 'speicher', 'farbe'];
const LAUFZEIT = ['id', 'uid', 'be'];   // von der Konsole ergänzt
function sektorDaten(def){
  const s = {};
  FELDER.forEach(f => { if(def[f] !== undefined) s[f] = JSON.parse(JSON.stringify(def[f])); });
  s.aufgaben = def.pool.map(q => {
    const o = {}; Object.keys(q).forEach(k => { if(!LAUFZEIT.includes(k) && q[k] !== undefined && q[k] !== null) o[k] = q[k]; });
    if(q.t === 'abi'){ delete o.q; if(!o.e) delete o.e; }
    return Object.assign({ id: q.uid }, JSON.parse(JSON.stringify(o)));
  });
  return s;
}
function medienRefs(o, set){ JSON.stringify(o).replace(/medien:([A-Za-z0-9._-]+)/g, (_, k) => set.add(k)); return set; }

/* Pakete für eine Auswahl von Sektoren: je Quadrant ein Paket. Sektoren aus Paketen werden
   aus dem Original übernommen (Bilder bleiben zentral in „medien“). */
function paketeFuer(ids, K){
  const nachQ = {};
  ids.forEach(id => {
    const d = K.sektoren[id]; if(!d) return;
    const q = K.quadranten.find(x => x.id === d.quadrant) || { id: d.quadrant || 'allgemein', name: d.quadrant || 'Allgemein' };
    const pk = d.paket && K.pakete[d.paket];
    const key = q.id;
    const ziel = nachQ[key] = nachQ[key] || { format: 'lernkonsole-quadrant', formatVersion: 1, id: 'export-' + q.id, version: '', titel: q.name,
      quadrant: { id: q.id, name: q.name, farbe: q.farbe, beschreibung: q.beschreibung || '' }, medien: {}, operatoren: {}, sektoren: [], lizenz: '' };
    if(pk){
      const s = pk.roh.sektoren.find(x => x.id === id);
      ziel.sektoren.push(JSON.parse(JSON.stringify(s)));
      medienRefs(s, new Set()).forEach(k => { if(pk.roh.medien && pk.roh.medien[k]) ziel.medien[k] = pk.roh.medien[k]; });
      Object.assign(ziel.operatoren, pk.roh.operatoren || {});
      if(pk.lizenz && !ziel.lizenz.includes(pk.lizenz)) ziel.lizenz = (ziel.lizenz ? ziel.lizenz + ' · ' : '') + pk.lizenz;
      if(pk.version && !ziel.version) ziel.version = pk.version;
    } else ziel.sektoren.push(sektorDaten(d));
  });
  return Object.values(nachQ).map(p => { if(!Object.keys(p.medien).length) delete p.medien; if(!Object.keys(p.operatoren).length) delete p.operatoren; if(!p.lizenz) delete p.lizenz; return p; });
}

/* ---------------- SCORM 1.2 ---------------- */
const KONSOLE_DATEIEN = ['index.html', 'konsole.js', 'operatoren.js', 'abitur.js', 'pakete.js', 'fehler.js', 'scorm.js', 'zertifikat.js', 'test.js', 'export.js', 'optionen.js', 'material.js'];
const xml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
function manifest(id, titel, dateien, mastery){
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<manifest identifier="' + xml(id) + '" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ' +
    'xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">\n' +
    '  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>\n' +
    '  <organizations default="ORG-1">\n    <organization identifier="ORG-1">\n      <title>' + xml(titel) + '</title>\n' +
    '      <item identifier="ITEM-1" identifierref="RES-1" isvisible="true">\n        <title>' + xml(titel) + '</title>\n' +
    (mastery != null ? '        <adlcp:masteryscore>' + (+mastery) + '</adlcp:masteryscore>\n' : '') +
    '      </item>\n    </organization>\n  </organizations>\n' +
    '  <resources>\n    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html">\n' +
    dateien.map(f => '      <file href="' + xml(f) + '"/>\n').join('') + '    </resource>\n  </resources>\n</manifest>\n';
}
/* konsole: {name: text} der Konsolen-Dateien. ids: Sektoren. Ergebnis: {name, data:Uint8Array} */
function scorm(ids, K, konsole, opt){
  opt = opt || {};
  const pakete = paketeFuer(ids, K);
  const titel = opt.titel || (ids.length === 1 ? K.sektoren[ids[0]].titel : 'LernKonsole · ' + pakete.map(p => p.quadrant.name).join(', ') + ' (' + ids.length + ' Sektoren)');
  const dateien = [];
  KONSOLE_DATEIEN.forEach(n => { if(konsole[n] != null) dateien.push({ name: n, data: konsole[n] }); });
  const pfade = pakete.map((p, i) => 'inhalt-' + (i + 1) + '.lkq.js');
  pakete.forEach((p, i) => dateien.push({ name: 'quadranten/' + pfade[i], data: '/* LernKonsole-Paket, erzeugt ' + new Date().toISOString().slice(0, 10) + ' */\nKonsole.paket(' + JSON.stringify(p) + ');\n' }));
  dateien.push({ name: 'quadranten/verzeichnis.js', data: '/* Verzeichnis für das SCORM-Paket */\nKonsole.verzeichnis(' + JSON.stringify({
    quadranten: [], pakete: pfade, start: ids.length === 1 ? ids[0] : undefined,
    test: { knopf: false }, export: { knopf: false }, material: { knopf: false }, scorm: { mastery: opt.mastery != null ? +opt.mastery : 60, sektoren: ids },
    fehler: { knopf: opt.fehlerKnopf !== false }, zertifikat: (K.zertifikat || { mail: '' })
  }, null, 2) + ');\n' });
  const id = 'lernkonsole-' + (ids.length === 1 ? ids[0] : 'sammlung-' + ids.length) + '-' + Date.now().toString(36);
  dateien.unshift({ name: 'imsmanifest.xml', data: manifest(id, titel, dateien.map(f => f.name), opt.mastery != null ? opt.mastery : 60) });
  const dateiname = 'scorm_' + (ids.length === 1 ? ids[0] : pakete.map(p => p.quadrant.id).join('-') + '_' + ids.length + '-sektoren') + '.zip';
  return { name: dateiname, data: zip(dateien), titel };
}

/* ---------------- Moodle-XML ---------------- */
const cdata = s => '<![CDATA[' + String(s).split(']]>').join(']]]]><![CDATA[>') + ']]>';
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* HTML mit data:-Bildern -> Text mit @@PLUGINFILE@@ und <file>-Elementen */
function mitDateien(html, tag, zaehler){
  const files = [];
  html = String(html).replace(/src="data:image\/(png|jpeg|gif|webp|svg\+xml);base64,([^"]+)"/g, (_, typ, b64) => {
    const n = 'bild' + (++zaehler.n) + '.' + (typ === 'jpeg' ? 'jpg' : typ === 'svg+xml' ? 'svg' : typ);
    files.push('<file name="' + n + '" path="/" encoding="base64">' + b64 + '</file>');
    return 'src="@@PLUGINFILE@@/' + n + '"';
  });
  return '<' + tag + ' format="html"><text>' + cdata(html) + '</text>' + files.join('') + '</' + tag + '>';
}
function quelleText(qu){
  if(!qu) return '';
  const T = { HT: 'Haupttermin', NT: 'Nachschreibtermin', Pool: 'Aufgabenpool' }, KU = { GK: 'Grundkurs', LK: 'Leistungskurs' };
  return [(qu.termin === 'Pool' ? 'Abiturpool' : 'Abitur') + (qu.land ? ' ' + qu.land : '') + (qu.jahr ? ' ' + qu.jahr : ''), [qu.fach || 'Physik', KU[qu.kurs] || qu.kurs].filter(Boolean).join(' '),
    qu.niveau ? 'Niveau ' + qu.niveau : '', T[qu.termin] || qu.termin, qu.herausgeber, qu.dokument, qu.aufgabe ? 'Aufgabe ' + qu.aufgabe : '', qu.seite ? 'S. ' + qu.seite : ''].filter(Boolean).join(' · ');
}
function materialHTML(m){
  const typ = m.typ || m.art, t = m.titel ? '<p><b>' + escH(m.titel) + '</b></p>' : '';
  if(typ === 'bild') return t + '<p><img src="' + escH(m.inhalt || m.src) + '" alt="' + escH(m.alt || m.bildunterschrift || '') + '" style="max-width:100%"></p>' + (m.bildunterschrift ? '<p><i>' + m.bildunterschrift + '</i></p>' : '');
  if(typ === 'tabelle'){ const x = m.inhalt || {}; return t + '<table border="1" cellpadding="4">' + (x.head ? '<tr>' + x.head.map(h => '<th>' + h + '</th>').join('') + '</tr>' : '') + (x.rows || []).map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>'; }
  if(typ === 'diagramm'){ const x = m.inhalt || {}; return t + (x.reihen || []).map(r => '<table border="1" cellpadding="3"><tr><th>' + escH(x.x || 'x') + '</th><th>' + escH(x.y || 'y') + (r.name ? ' (' + escH(r.name) + ')' : '') + '</th></tr>' + r.punkte.map(p => '<tr><td>' + p[0] + '</td><td>' + p[1] + '</td></tr>').join('') + '</table>').join(''); }
  return t + (m.inhalt || '');
}
function codeHTML(code){ return code ? '<pre>' + escH(code) + '</pre>' : ''; }
function moodleXML(pakete){
  const out = ['<?xml version="1.0" encoding="UTF-8"?>', '<quiz>'];
  const z = { n: 0 }, stat = { ok: 0, ausgelassen: {} };
  pakete.forEach(p => {
    const medien = p.medien || {};
    const s0 = JSON.parse(JSON.stringify(p.sektoren).replace(/medien:([A-Za-z0-9._-]+)/g, (m, k) => medien[k] || m));
    s0.forEach(s => {
      Object.keys(s.themen || {}).forEach(c => {
        const auf = (s.aufgaben || []).filter(q => q.c === c);
        if(!auf.length) return;
        out.push('<question type="category"><category><text>' + xml('$course$/LernKonsole/' + p.quadrant.name + '/' + s.titel + '/' + s.themen[c].name) + '</text></category></question>');
        auf.forEach(q => {
          const name = '<name><text>' + xml(q.id + ' · ' + String(q.titel || q.q || '').replace(/<[^>]*>/g, '').slice(0, 60)) + '</text></name>';
          const idtag = '<idnumber>' + xml((p.quadrant.id + '/' + s.id + '/' + q.id).slice(0, 100)) + '</idnumber>';
          if(q.t === 'mc'){
            out.push('<question type="multichoice">' + name + mitDateien('<p>' + escH(q.q) + '</p>' + codeHTML(q.code), 'questiontext', z) +
              '<generalfeedback format="html"><text>' + cdata(escH(q.e || '')) + '</text></generalfeedback><defaultgrade>1</defaultgrade><penalty>0.3333333</penalty><hidden>0</hidden>' + idtag +
              '<single>true</single><shuffleanswers>true</shuffleanswers><answernumbering>abc</answernumbering>' +
              q.a.map((a, i) => '<answer fraction="' + (i === q.k ? 100 : 0) + '" format="html"><text>' + cdata(escH(a)) + '</text><feedback format="html"><text></text></feedback></answer>').join('') + '</question>');
          } else if(q.t === 'tf'){
            out.push('<question type="truefalse">' + name + mitDateien('<p>' + escH(q.q) + '</p>', 'questiontext', z) +
              '<generalfeedback format="html"><text>' + cdata(escH(q.e || '')) + '</text></generalfeedback><defaultgrade>1</defaultgrade><penalty>1</penalty><hidden>0</hidden>' + idtag +
              '<answer fraction="' + (q.k === 0 ? 100 : 0) + '" format="moodle_auto_format"><text>true</text><feedback format="html"><text></text></feedback></answer>' +
              '<answer fraction="' + (q.k === 1 ? 100 : 0) + '" format="moodle_auto_format"><text>false</text><feedback format="html"><text></text></feedback></answer></question>');
          } else if(q.t === 'text'){
            out.push('<question type="essay">' + name + mitDateien('<p>' + escH(q.q) + '</p>' + codeHTML(q.code), 'questiontext', z) +
              '<generalfeedback format="html"><text></text></generalfeedback><defaultgrade>' + (q.chk || []).length + '</defaultgrade><penalty>0</penalty><hidden>0</hidden>' + idtag +
              '<responseformat>editor</responseformat><responserequired>1</responserequired><responsefieldlines>10</responsefieldlines><attachments>0</attachments><attachmentsrequired>0</attachmentsrequired>' +
              mitDateien('<p><b>Musterantwort:</b> ' + escH(q.model) + '</p><ul>' + (q.chk || []).map(c => '<li>' + escH(c) + ' (1 Punkt)</li>').join('') + '</ul>', 'graderinfo', z) +
              '<responsetemplate format="html"><text></text></responsetemplate></question>');
          } else if(q.t === 'abi'){
            const be = (q.teilaufgaben || []).reduce((a, t) => a + (+t.be || 0), 0);
            const text = '<p><small><b>Quelle:</b> ' + escH(quelleText(q.quelle)) + '</small></p>' + (q.titel ? '<h4>' + escH(q.titel) + '</h4>' : '') + (q.kontext || '') +
              (q.material || []).map(materialHTML).join('') +
              '<ol type="a">' + (q.teilaufgaben || []).map(t => '<li>' + t.text + ' <i>(' + t.be + ' BE' + (t.afb ? ', AFB ' + t.afb : '') + ')</i></li>').join('') + '</ol>';
            const gi = (q.teilaufgaben || []).map((t, i) => '<p><b>' + escH(t.nr || String.fromCharCode(97 + i)) + ') Erwartungshorizont (' + t.be + ' BE)</b></p>' + (t.erwartung || '') +
              (t.kriterien && t.kriterien.length ? '<ul>' + t.kriterien.map(k => '<li>' + k.text + ' (' + k.be + ' BE)</li>').join('') + '</ul>' : '')).join('');
            out.push('<question type="essay">' + name + mitDateien(text, 'questiontext', z) +
              '<generalfeedback format="html"><text></text></generalfeedback><defaultgrade>' + be + '</defaultgrade><penalty>0</penalty><hidden>0</hidden>' + idtag +
              '<responseformat>editor</responseformat><responserequired>1</responserequired><responsefieldlines>15</responsefieldlines><attachments>1</attachments><attachmentsrequired>0</attachmentsrequired>' +
              mitDateien(gi, 'graderinfo', z) + '<responsetemplate format="html"><text></text></responsetemplate></question>');
          } else { stat.ausgelassen[q.t] = (stat.ausgelassen[q.t] || 0) + 1; return; }
          stat.ok++;
        });
      });
    });
  });
  out.push('</quiz>');
  return { text: out.join('\n'), stat };
}

const Export = { zip, crc32, sektorDaten, paketeFuer, scorm, moodleXML, manifest, KONSOLE_DATEIEN };

/* ---------------- Oberfläche (Browser) ---------------- */
if(typeof window !== 'undefined' && typeof document !== 'undefined'){
  Object.assign(Export, {
    konsole: null,
    async konsoleLesen(){
      if(this.konsole) return this.konsole;
      const k = {};
      if(location.protocol === 'file:') return null;   // unter file:// darf der Browser die eigenen Dateien nicht lesen
      try{
        for(const n of KONSOLE_DATEIEN){ const r = await fetch(n, { cache: 'no-store' }); if(!r.ok) throw new Error(n); k[n] = await r.text(); }
        return (this.konsole = k);
      }catch(e){ return null; }   // unter file:// meist nicht erlaubt -> Ordner auswählen
    },
    ordnerGewaehlt(files){
      const k = {};
      [...files].forEach(f => { const teile = (f.webkitRelativePath || f.name).split('/'); const n = teile.slice(1).join('/') || teile[0]; if(KONSOLE_DATEIEN.includes(n)) k[n] = f; });
      return k;
    },
    oeffnen(){
      const K = window.Konsole, dlg = document.getElementById('exportDlg');
      let h = '';
      K.quadranten.forEach(q => {
        if(!(q.geladen || []).length) return;
        h += '<fieldset><legend><label><input type="checkbox" data-q="' + escH(q.id) + '"> ' + escH(q.name) + '</label></legend>' +
          q.geladen.map(id => { const d = K.sektoren[id]; return '<label class="ck"><input type="checkbox" data-s="' + escH(id) + '" data-in="' + escH(q.id) + '"><span>' + escH((d.gruppe && !String(d.titel).startsWith(d.gruppe) ? d.gruppe + ' · ' : '') + d.titel) + ' <i class="muted">(' + d.pool.length + ' Aufgaben)</i></span></label>'; }).join('') + '</fieldset>';
      });
      document.getElementById('exListe').innerHTML = h;
      document.getElementById('exHinweis').textContent = '';
      dlg.querySelectorAll('[data-q]').forEach(c => c.addEventListener('change', () => dlg.querySelectorAll('[data-in="' + c.dataset.q + '"]').forEach(x => x.checked = c.checked)));
      if(window.S) { const c = dlg.querySelector('[data-s="' + window.S.id + '"]'); if(c) c.checked = true; }
      dlg.style.display = 'flex';
    },
    gewaehlt(){ return [...document.querySelectorAll('#exportDlg [data-s]:checked')].map(c => c.dataset.s); },
    hinweis(t){ document.getElementById('exHinweis').innerHTML = t; },
    laden(name, data, typ){
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: typ })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
    async scormStart(){
      const ids = this.gewaehlt();
      if(!ids.length) return this.hinweis('Bitte mindestens einen Sektor auswählen.');
      let k = await this.konsoleLesen();
      if(!k){
        this.hinweis('Der Browser darf die Konsolen-Dateien unter file:// nicht selbst lesen. Bitte im folgenden Fenster den Ordner <b>trainingskonsole</b> auswählen (die Dateien werden nur gelesen, nicht hochgeladen).');
        const inp = document.getElementById('exOrdner');
        inp.onchange = async () => {
          const f = this.ordnerGewaehlt(inp.files); inp.value = '';
          const fehlt = KONSOLE_DATEIEN.filter(n => !f[n] && n !== 'export.js' && n !== 'scorm.js');
          if(fehlt.length) return this.hinweis('Im gewählten Ordner fehlen: ' + fehlt.join(', ') + '. Bitte den Ordner trainingskonsole wählen.');
          k = {}; for(const n of Object.keys(f)) k[n] = await f[n].text();
          this.konsole = k; this.scormBauen(ids, k);
        };
        inp.click();
        return;
      }
      this.scormBauen(ids, k);
    },
    scormBauen(ids, k){
      const einzeln = document.getElementById('exEinzeln').checked, mastery = Math.max(0, Math.min(100, +document.getElementById('exMastery').value || 60));
      const gruppen = einzeln ? ids.map(i => [i]) : [ids];
      const namen = [];
      gruppen.forEach((g, i) => setTimeout(() => { const r = scorm(g, window.Konsole, k, { mastery }); this.laden(r.name, r.data, 'application/zip'); }, i * 700));
      gruppen.forEach(g => namen.push(g.length === 1 ? window.Konsole.sektoren[g[0]].titel : g.length + ' Sektoren'));
      this.hinweis('SCORM-Paket' + (gruppen.length > 1 ? 'e' : '') + ' erstellt: ' + escH(namen.join(', ')) + '. In Moodle: Aktivität „SCORM-Paket“ anlegen und die ZIP-Datei hochladen. Bestehensgrenze ' + mastery + ' %.' +
        (gruppen.length > 1 ? ' Erlaube dem Browser ggf. mehrere Downloads.' : ''));
    },
    moodle(){
      const ids = this.gewaehlt();
      if(!ids.length) return this.hinweis('Bitte mindestens einen Sektor auswählen.');
      const r = moodleXML(paketeFuer(ids, window.Konsole));
      const name = 'moodle-fragen_' + (ids.length === 1 ? ids[0] : ids.length + '-sektoren') + '.xml';
      this.laden(name, r.text, 'application/xml');
      const aus = Object.entries(r.stat.ausgelassen).map(([t, n]) => n + '× ' + t).join(', ');
      this.hinweis(r.stat.ok + ' Fragen exportiert (Auswahl, Wahr/falsch, Erklären und Abituraufgaben als Freitext).' + (aus ? ' Nicht exportierbar: ' + escH(aus) + '.' : '') + ' In Moodle: Fragensammlung → Import → Format „Moodle XML“.');
    },
    paketSpeichern(){
      const ids = this.gewaehlt();
      if(!ids.length) return this.hinweis('Bitte mindestens einen Sektor auswählen.');
      paketeFuer(ids, window.Konsole).forEach((p, i) => setTimeout(() => this.laden(p.quadrant.id + (ids.length === 1 ? '_' + ids[0] : '') + '.lkq', JSON.stringify(p), 'application/json'), i * 500));
      this.hinweis('Paketdatei(en) gespeichert. Sie lassen sich mit „Quadrant laden“ in jede Konsole laden.');
    },
    init(){
      const dlg = document.getElementById('exportDlg'); if(!dlg) return;
      document.getElementById('btnExport').addEventListener('click', () => this.oeffnen());
      document.getElementById('exScorm').addEventListener('click', () => this.scormStart());
      document.getElementById('exMoodle').addEventListener('click', () => this.moodle());
      document.getElementById('exPaket').addEventListener('click', () => this.paketSpeichern());
      document.getElementById('exZu').addEventListener('click', () => dlg.style.display = 'none');
      dlg.addEventListener('click', e => { if(e.target === dlg) dlg.style.display = 'none'; });
    }
  });
  window.Export = Export;
  document.addEventListener('DOMContentLoaded', () => Export.init());
}
if(typeof module !== 'undefined') module.exports = Export;
})();
