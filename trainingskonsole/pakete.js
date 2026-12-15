/* =====================================================================
   QUADRANTEN-PAKETE (.lkq)
   Ein Paket ist eine JSON-Datei mit einem Quadranten: Sektoren, Lektionen,
   Aufgaben und eingebetteten Bildern. Es wird per Knopf „Quadrant laden“
   oder per Drag & Drop geladen und bleibt im Browser (IndexedDB) gespeichert.
   Nichts wird über das Netz übertragen.
   Format: ANLEITUNG.md, Abschnitt „Quadranten-Pakete“.
   Läuft auch in Node.js (Prüfung in werkzeuge/paket.js).
   ===================================================================== */
(function () {
'use strict';
const FORMAT = 'lernkonsole-quadrant', FORMAT_VERSION = 1;
const ID_RE = /^[a-z0-9][a-z0-9._-]*$/;
const BILD_MAX = 400 * 1024, PAKET_MAX = 60 * 1024 * 1024;

/* ---------------- Hilfen ---------------- */
function tiefe(o, f){   // ruft f(string) für jeden String auf und ersetzt ihn durch das Ergebnis
  if(typeof o === 'string') return f(o);
  if(Array.isArray(o)) return o.map(x => tiefe(x, f));
  if(o && typeof o === 'object'){ const r = {}; for(const k of Object.keys(o)) r[k] = tiefe(o[k], f); return r; }
  return o;
}
function medienRefs(o, set){ tiefe(o, s => { s.replace(/medien:([A-Za-z0-9._-]+)/g, (_, k) => set.add(k)); return s; }); return set; }
function groesse(dataUrl){ const i = dataUrl.indexOf(','); return i < 0 ? dataUrl.length : Math.floor((dataUrl.length - i - 1) * 3 / 4); }
function kb(n){ return Math.round(n / 1024) + ' KB'; }

/* Paketinhalt aus Text: reines JSON oder Konsole.paket({...}); */
function parse(text){
  text = String(text).replace(/^﻿/, '').trim();
  const m = text.match(/^(?:\/\*[\s\S]*?\*\/\s*)?(?:window\.)?Konsole\.paket\s*\(([\s\S]*)\)\s*;?\s*$/);
  return JSON.parse(m ? m[1] : text);
}

/* ---------------- Prüfung (Browser und Node) ---------------- */
function pruefe(p){
  const F = [], W = [];
  if(!p || typeof p !== 'object') return { fehler: ['Kein JSON-Objekt.'], warnungen: [] };
  if(p.format !== FORMAT) F.push('format muss „' + FORMAT + '“ sein.');
  if(p.formatVersion > FORMAT_VERSION) F.push('formatVersion ' + p.formatVersion + ' ist neuer als diese Konsole (' + FORMAT_VERSION + '). Bitte Konsole aktualisieren.');
  if(!p.id || !ID_RE.test(p.id)) F.push('Paket-id fehlt oder enthält unerlaubte Zeichen (a–z, 0–9, . _ -).');
  if(!p.quadrant || !p.quadrant.id || !ID_RE.test(p.quadrant.id)) F.push('quadrant.id fehlt oder ist ungültig.');
  if(!Array.isArray(p.sektoren) || !p.sektoren.length) F.push('Keine Sektoren.');
  const medien = p.medien || {};
  Object.keys(medien).forEach(k => {
    const v = medien[k];
    if(typeof v !== 'string' || !/^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,/.test(v)) F.push('Medium „' + k + '“ ist keine Bild-data:-URL (PNG, JPEG, GIF, WebP, SVG, base64).');
    else if(groesse(v) > BILD_MAX) W.push('Medium „' + k + '“ ist ' + kb(groesse(v)) + ' groß (empfohlen höchstens ' + kb(BILD_MAX) + ').');
  });
  const refs = medienRefs(p.sektoren || [], new Set());
  refs.forEach(k => { if(!(k in medien)) F.push('medien:' + k + ' wird verwendet, steht aber nicht in „medien“.'); });
  Object.keys(medien).forEach(k => { if(!refs.has(k)) W.push('Medium „' + k + '“ wird nirgends verwendet.'); });
  const sekIds = new Set();
  (p.sektoren || []).forEach((s, si) => {
    const wo = 'Sektor ' + (s.id || '#' + (si + 1));
    if(!s.id || !ID_RE.test(s.id)) F.push(wo + ': id fehlt oder ist ungültig.');
    if(sekIds.has(s.id)) F.push(wo + ': id doppelt.'); sekIds.add(s.id);
    if(!s.titel) F.push(wo + ': titel fehlt.');
    const themen = Object.keys(s.themen || {});
    if(!themen.length) F.push(wo + ': keine themen.');
    if(typeof s.aufgaben === 'function') F.push(wo + ': aufgaben muss eine Liste sein (keine Funktion).');
    const auf = Array.isArray(s.aufgaben) ? s.aufgaben : [];
    const ids = new Set();
    auf.forEach((q, i) => {
      const w = wo + ', Aufgabe ' + (q.id || '#' + (i + 1));
      if(!q.id || typeof q.id !== 'string' || !ID_RE.test(q.id)) F.push(w + ': stabile id fehlt oder ist ungültig (a–z, 0–9, . _ -).');
      else if(ids.has(q.id)) F.push(w + ': id doppelt im Sektor.');
      ids.add(q.id);
      if(!themen.includes(q.c)) F.push(w + ': unbekanntes Thema „' + q.c + '“.');
      if(!['mc', 'tf', 'line', 'order', 'puzzle', 'bug', 'text', 'abi'].includes(q.t)) F.push(w + ': unbekannter Typ „' + q.t + '“.');
      if((q.t === 'mc' || q.t === 'tf') && (!Array.isArray(q.a) || q.a.length < 2 || !(q.k >= 0 && q.k < q.a.length))) F.push(w + ': Antworten oder Index k passen nicht.');
      if(q.t === 'text' && (!q.model || !Array.isArray(q.chk) || !q.chk.length)) F.push(w + ': Musterantwort (model) oder Checkliste (chk) fehlt.');
      if(q.t === 'abi'){
        const qu = q.quelle || {};
        ['jahr', 'kurs', 'termin', 'dokument'].forEach(f => { if(!qu[f]) F.push(w + ': quelle.' + f + ' fehlt (Quellenangabe ist Pflicht).'); });
        if(qu.kurs && !['GK', 'LK'].includes(qu.kurs)) W.push(w + ': quelle.kurs sollte GK oder LK sein.');
        if(qu.termin && !['HT', 'NT', 'Pool'].includes(qu.termin)) W.push(w + ': quelle.termin sollte HT, NT oder Pool sein.');
        if(!Array.isArray(q.teilaufgaben) || !q.teilaufgaben.length) F.push(w + ': keine teilaufgaben.');
        (q.teilaufgaben || []).forEach((t, j) => {
          const wt = w + ' Teil ' + (t.nr || j + 1);
          if(!t.text) F.push(wt + ': text fehlt.');
          if(!(+t.be > 0)) F.push(wt + ': be fehlt.');
          if(!t.erwartung) F.push(wt + ': erwartung (Erwartungshorizont) fehlt.');
          if(t.afb && !/^(I|II|III)(–|-|\/)?(I|II|III)?$/.test(t.afb)) W.push(wt + ': afb sollte I, II oder III sein.');
          if(t.kriterien && t.kriterien.length){ const sum = t.kriterien.reduce((a, k) => a + (+k.be || 0), 0); if(sum !== +t.be) W.push(wt + ': Summe der Kriterien (' + sum + ' BE) ≠ be (' + t.be + ').'); }
        });
        (q.material || []).forEach((m, j) => { const typ = m.typ || m.art; if(!['text', 'bild', 'tabelle', 'diagramm'].includes(typ)) F.push(w + ': Material ' + (j + 1) + ' hat unbekannten typ „' + typ + '“.');
          if(typ === 'bild' && !/^(medien:|data:image\/)/.test(m.inhalt || m.src || '')) F.push(w + ': Bild-Material ' + (j + 1) + ' braucht inhalt als medien:… oder data:image/….'); });
      } else if(!q.q) F.push(w + ': Aufgabentext q fehlt.');
    });
    (s.lektionen || []).forEach(l => { if(!themen.includes(l.cat || l.id)) W.push(wo + ': Lektion „' + l.id + '“ gehört zu keinem Thema.'); });
    const m = s.mission || {};
    Object.keys(m.themen || {}).forEach(c => { if(!themen.includes(c)) F.push(wo + ': mission.themen nennt unbekanntes Thema „' + c + '“.');
      else { const n = auf.filter(q => q.c === c && !(m.formate || {})[q.t]).length; if(n < 3 * m.themen[c]) W.push(wo + ': Thema „' + c + '“ hat nur ' + n + ' Aufgaben für ' + m.themen[c] + ' je Mission (empfohlen ≥ 3×).'); } });
    Object.keys(m.formate || {}).forEach(t => { const n = auf.filter(q => q.t === t).length; if(n < m.formate[t]) F.push(wo + ': mission.formate.' + t + ' = ' + m.formate[t] + ', aber nur ' + n + ' Aufgaben dieses Typs.'); });
    if(!auf.length) W.push(wo + ': keine Aufgaben.');
  });
  return { fehler: F, warnungen: W };
}

/* ---------------- HTML bereinigen (nur im Browser) ---------------- */
const VERBOTEN = 'script,style,iframe,frame,object,embed,link,meta,base,form,input,button,select,textarea,audio,video,source,svg foreignObject';
function bereinige(html){
  if(typeof document === 'undefined' || typeof document.createElement !== 'function' || html.indexOf('<') < 0) return html;
  const t = document.createElement('template'); t.innerHTML = html;
  t.content.querySelectorAll(VERBOTEN).forEach(e => e.remove());
  t.content.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => {
    const n = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
    if(n.startsWith('on') || n === 'srcdoc' || n === 'style' && /url\s*\(|expression/.test(v)) e.removeAttribute(a.name);
    else if((n === 'src' || n === 'xlink:href') && !v.startsWith('data:image/') && !v.startsWith('medien:')) e.removeAttribute(a.name);
    else if(n === 'href'){ if(!/^https?:\/\//.test(v) && !v.startsWith('#')) e.removeAttribute(a.name); else { e.setAttribute('target', '_blank'); e.setAttribute('rel', 'noopener'); } }
  }));
  return t.innerHTML;
}

/* ---------------- Speicher (IndexedDB) ---------------- */
const DB = {
  db: null,
  oeffnen(){
    if(this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      if(typeof indexedDB === 'undefined') return rej(new Error('IndexedDB nicht verfügbar'));
      const r = indexedDB.open('lernkonsole', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('pakete', { keyPath: 'id' }); };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(modus, f){
    const db = await this.oeffnen();
    return new Promise((res, rej) => { const t = db.transaction('pakete', modus); const r = f(t.objectStore('pakete')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); });
  },
  alle(){ return this.tx('readonly', s => s.getAll()); },
  speichern(e){ return this.tx('readwrite', s => s.put(e)); },
  loeschen(id){ return this.tx('readwrite', s => s.delete(id)); },
  leeren(){ return this.tx('readwrite', s => s.clear()); }
};

/* ---------------- Registrieren ---------------- */
const Pakete = {
  FORMAT, FORMAT_VERSION, pruefe, parse,

  /* p: Paketobjekt. herkunft: 'datei' (verzeichnis.js) | 'speicher' | 'geladen'. Gibt {ok, fehler, warnungen} zurück. */
  registrieren(p, herkunft){
    const K = window.Konsole;
    const er = pruefe(p);
    if(er.fehler.length){ K.fehler.push('Paket „' + ((p && (p.titel || p.id)) || '?') + '“ nicht geladen: ' + er.fehler.slice(0, 3).join(' ') + (er.fehler.length > 3 ? ' (+' + (er.fehler.length - 3) + ' weitere)' : '')); return Object.assign({ ok: false }, er); }
    if(K.pakete[p.id]) this.entfernenAusKonsole(p.id);
    const roh = p;
    const medien = p.medien || {};
    // HTML bereinigen, dann medien:-Verweise auflösen
    const sektoren = tiefe(tiefe(p.sektoren, bereinige), s => s.indexOf('medien:') < 0 ? s : s.replace(/medien:([A-Za-z0-9._-]+)/g, (m, k) => medien[k] || m));
    const qd = K.quadrant(Object.assign({ sektoren: [] }, p.quadrant));
    qd.geladen = qd.geladen || [];
    if(!qd.ausPaket && !qd.geladen.length && !qd.sektoren.length) qd.ausPaket = p.id;   // Quadrant entsteht erst durch dieses Paket
    const ids = [];
    sektoren.forEach(s => {
      if(K.sektoren[s.id] && !K.sektoren[s.id].paket) K.fehler.push('Sektor „' + s.id + '“ aus Paket „' + (p.titel || p.id) + '“ ersetzt den gleichnamigen Sektor aus dem Ordner.');
      s.operatoren = Object.assign({}, p.operatoren || {}, s.operatoren || {});
      K._letzter = null;
      K.sektor(s);
      if(K._letzter){ const d = K.sektoren[s.id]; d.quadrant = qd.id; d.paket = p.id; if(!qd.geladen.includes(s.id)) qd.geladen.push(s.id); ids.push(s.id); }
    });
    K.pakete[p.id] = { id: p.id, titel: p.titel || p.quadrant.name || p.id, version: p.version || '', lizenz: p.lizenz || '', autor: p.autor || '', herkunft, quadrant: qd.id, sektoren: ids, roh, warnungen: er.warnungen };
    return Object.assign({ ok: true }, er);
  },
  entfernenAusKonsole(id){
    const K = window.Konsole, pk = K.pakete[id]; if(!pk) return;
    pk.sektoren.forEach(s => { delete K.sektoren[s]; K.quadranten.forEach(q => { q.geladen = (q.geladen || []).filter(x => x !== s); }); });
    K.quadranten = K.quadranten.filter(q => !(q.ausPaket === id && !(q.geladen || []).length));
    delete K.pakete[id];
  },

  /* beim Start: gespeicherte Pakete laden */
  async ausSpeicher(){
    let liste = [];
    try{ liste = await DB.alle(); }catch(e){ this.ohneSpeicher = true; return; }
    liste.sort((a, b) => (a.geladenAm || 0) - (b.geladenAm || 0)).forEach(e => {
      if(window.Konsole.pakete[e.id] && window.Konsole.pakete[e.id].herkunft === 'datei') return;   // fest eingetragenes Paket hat Vorrang
      try{ this.registrieren(parse(e.json), 'speicher'); }catch(err){ window.Konsole.fehler.push('Gespeichertes Paket „' + e.id + '“ ist beschädigt: ' + err.message); }
    });
  },

  /* Dateien aus Dateiauswahl oder Drag & Drop */
  async dateien(files){
    const meldungen = [];
    for(const f of files){
      if(!/\.(lkq|json|js)$/i.test(f.name)){ meldungen.push(f.name + ': keine Paketdatei (.lkq).'); continue; }
      if(f.size > PAKET_MAX){ meldungen.push(f.name + ': zu groß (' + Math.round(f.size / 1048576) + ' MB).'); continue; }
      let p;
      try{ p = parse(await f.text()); }catch(e){ meldungen.push(f.name + ': kein gültiges JSON (' + e.message + ').'); continue; }
      meldungen.push((await this.aufnehmen(p, f.name)).meldung);
    }
    return meldungen;
  },
  /* geprüftes Paket in die Konsole übernehmen und im Browser speichern (Datei, Drag & Drop, vorinstallierte Pakete) */
  async aufnehmen(p, name){
    const nf = window.Konsole.fehler.length;
    const r = this.registrieren(p, 'geladen');
    if(!r.ok){ window.Konsole.fehler.splice(nf); return { ok: false, meldung: name + ': ' + r.fehler.slice(0, 5).join(' ') + (r.fehler.length > 5 ? ' (+' + (r.fehler.length - 5) + ' weitere Fehler)' : '') }; }
    let gespeichert = true;
    try{ await DB.speichern({ id: p.id, json: JSON.stringify(p), name, geladenAm: Date.now() }); }catch(e){ gespeichert = false; }
    const pk = window.Konsole.pakete[p.id];
    this.zuletzt = p.quadrant.id;
    return { ok: true, meldung: '„' + pk.titel + '“ geladen: ' + pk.sektoren.length + ' Sektoren' + (gespeichert ? ', im Browser gespeichert.' : '. Achtung: Dieser Browser kann es nicht dauerhaft speichern, beim nächsten Start bitte erneut laden.') +
      (r.warnungen.length ? ' ' + r.warnungen.length + ' Hinweise beim Prüfen.' : '') };
  },

  async entfernen(id){
    this.entfernenAusKonsole(id);
    try{ await DB.loeschen(id); }catch(e){}
  },

  /* alle im Browser gespeicherten Pakete entfernen (Optionen → Trainingssession löschen) */
  async speicherLeeren(){
    Object.values(window.Konsole.pakete).filter(p => p.herkunft !== 'datei').forEach(p => this.entfernenAusKonsole(p.id));
    try{ await DB.leeren(); }catch(e){ if(!this.ohneSpeicher) throw e; }
  },

  /* ---------------- Oberfläche: Optionen-Seite (#optPakete), auf der Startseite nur die Meldung ---------------- */
  startseite(){
    const home = document.getElementById('homePakete');
    if(home) home.innerHTML = this.meldung ? '<p class="muted sm" role="status">' + this.meldung + '</p>' : '';
    const box = document.getElementById('optPakete') || home; if(!box) return;
    const K = window.Konsole, liste = Object.values(K.pakete);
    let h = (box === home ? '<h2 class="agrp">Quadranten-Pakete</h2>' : '') + '<div class="row"><button class="pill t" id="pkLaden">Quadrant laden …</button>' +
      '<span class="muted sm">Paketdatei (.lkq) auswählen oder ins Fenster ziehen. Sie bleibt in diesem Browser gespeichert und wird nicht übertragen.</span></div>' +
      '<p class="muted sm" id="pkMeldung" role="status">' + (this.meldung || '') + '</p>';
    if(liste.length) h += '<div class="pkliste">' + liste.map(pk => '<div class="pk"><b>' + esc(pk.titel) + '</b> <span class="muted">' + esc([pk.version, pk.sektoren.length + ' Sektoren', pk.herkunft === 'datei' ? 'fest eingetragen' : 'im Browser gespeichert'].filter(Boolean).join(' · ')) + '</span>' +
      (pk.lizenz ? (pk.lizenz.length > 120 ? '<details class="sm"><summary class="muted">Lizenz und Quellen</summary><span class="muted">' + esc(pk.lizenz) + '</span></details>' : '<br><span class="muted sm">' + esc(pk.lizenz) + '</span>') : '') +
      (pk.herkunft !== 'datei' ? ' <button class="mini" data-weg="' + esc(pk.id) + '">Entfernen</button>' : '') + '</div>').join('') + '</div>';
    box.innerHTML = h;
    let inp = document.getElementById('pkDatei');
    if(!inp){ inp = document.createElement('input'); inp.type = 'file'; inp.id = 'pkDatei'; inp.accept = '.lkq,.json,.js'; inp.multiple = true; inp.hidden = true; document.body.appendChild(inp);
      inp.addEventListener('change', () => { this.verarbeiten([...inp.files]); inp.value = ''; }); }
    document.getElementById('pkLaden').addEventListener('click', () => inp.click());
    box.querySelectorAll('[data-weg]').forEach(b => b.addEventListener('click', async () => {
      if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich entfernen?'; return; }
      await this.entfernen(b.dataset.weg); this.meldung = 'Paket entfernt.'; this.nachAenderung();
    }));
  },
  async verarbeiten(files){
    if(!files.length) return;
    const m = await this.dateien(files);
    this.meldung = m.map(esc).join('<br>');
    this.nachAenderung(this.zuletzt);
  },
  // Optionen-Seite offen: dort bleiben und neu zeichnen; sonst Startseite mit dem geladenen Quadranten
  nachAenderung(q){
    const opt = document.getElementById('scrOptionen');
    if(opt && opt.classList.contains('on') && window.OPT) OPT.zeichnen(); else showHome(q);
  }
};
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

if(typeof window !== 'undefined' && typeof document !== 'undefined'){
  window.Pakete = Pakete;
  // Drag & Drop überall im Fenster
  document.addEventListener('dragover', e => { if(e.dataTransfer && [...e.dataTransfer.types].includes('Files')){ e.preventDefault(); document.body.classList.add('drop'); } });
  document.addEventListener('dragleave', e => { if(!e.relatedTarget) document.body.classList.remove('drop'); });
  document.addEventListener('drop', e => {
    if(!e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault(); document.body.classList.remove('drop');
    const f = [...e.dataTransfer.files].filter(x => /\.(lkq|json|js)$/i.test(x.name));
    if(f.length) Pakete.verarbeiten(f);
  });
}
if(typeof module !== 'undefined') module.exports = Pakete;
})();
