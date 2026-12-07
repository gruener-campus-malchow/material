/* =====================================================================
   ZERTIFIKAT – Lernverlauf der letzten 24 Stunden als Zertifikat
   Nutzt Hilfsfunktionen und Zustand aus konsole.js ($, store, esc, S, G,
   CATS, CATCOL, RANKS, VERSION, Konsole). Wird nach konsole.js geladen.

   Gespeichert wird (localStorage, Schlüssel tk_verlauf) je abgeschlossener
   Runde nur: Sektor, Modus, Zeitpunkte, Anzahl Aufgaben, richtig, Punkte,
   beste Serie, Ergebnis je Thema. Keine Namen, keine Antworten.
   Einträge, die älter als 24 Stunden sind, werden automatisch gelöscht.
   Der Name wird nur beim Erstellen abgefragt und nicht gespeichert.
   ===================================================================== */
const ZERT = {
  KEY: 'tk_verlauf',
  FENSTER: 24 * 3600 * 1000,
  MAX_PRO_AUFGABE: 4 * 60 * 1000,   // Obergrenze der gezählten Zeit je Aufgabe (Tab offen gelassen o. Ä.)
  MODI: {training: 'Training', einsatz: 'Einsatz', minicheck: 'Mini-Check', thema: 'Themen-Training'},
  daten: null, zurueck: 'scrStart',

  /* ---------- Verlauf ---------- */
  verlauf(){
    const jetzt = Date.now();
    return (store(this.KEY) || []).filter(e => e && typeof e.ende === 'number' && jetzt - e.ende < this.FENSTER && e.ende <= jetzt + 60000);
  },
  aufraeumen(){ store(this.KEY, this.verlauf()); },
  loeschen(){ try{ localStorage.removeItem(this.KEY); }catch(e){} },

  /* wird von endGame() in konsole.js aufgerufen */
  runde(g){
    const btn = $('btnZert');
    if(btn) btn.style.display = g && g.mode === 'duell' ? 'none' : '';
    if(!g || !S || g.mode === 'duell' || !g.log.length) return;
    const pl = g.players[0], o = g.opts || {}, kat = {};
    g.log.forEach(l => { const k = kat[l.q.c] || (kat[l.q.c] = [0, 0]); k[1]++; if(l.ok) k[0]++; });
    const ende = Date.now(), start = g.start || ende;
    const lek = o.lesson && typeof lessonById === 'function' ? lessonById(o.lesson) : null;
    const e = {
      sektor: S.id, titel: S.titel, version: S.version || '',
      start, ende,
      dauer: Math.min(ende - start, g.log.length * this.MAX_PRO_AUFGABE),
      modus: o.lesson ? 'minicheck' : o.cat ? 'thema' : g.mode,
      detail: lek ? lek.title : o.cat ? (CATS[o.cat] || o.cat) : '',
      aufgaben: g.qs.length, bearbeitet: g.log.length,
      richtig: g.log.filter(l => l.ok).length,
      punkte: pl.score, serie: pl.best,
      abbruch: g.mode === 'einsatz' && pl.shields <= 0 && g.log.length < g.qs.length,
      kat
    };
    if(o.lesson) e.bestanden = e.richtig >= Math.ceil(g.qs.length * 2 / 3) && !e.abbruch;
    const v = this.verlauf(); v.push(e);
    store(this.KEY, v.slice(-300));
  },

  /* ---------- Formatierung ---------- */
  datum(t){ return new Date(t).toLocaleDateString('de-DE', {day:'numeric', month:'long', year:'numeric'}); },
  uhr(t){ return new Date(t).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}); },
  dauer(ms){
    const m = Math.round(ms / 60000);
    if(m < 1) return 'unter 1 min';
    return m < 60 ? m + ' min' : Math.floor(m / 60) + ' Std. ' + (m % 60) + ' min';
  },
  grob(ms){ const m = Math.round(ms / 300000) * 5; return m < 5 ? 'kurz' : 'ca. ' + this.dauer(m * 60000); },
  zeitraum(a, b){
    const gleich = new Date(a).toDateString() === new Date(b).toDateString();
    return gleich ? 'am ' + this.datum(a) + ', ' + this.uhr(a) + ' bis ' + this.uhr(b) + ' Uhr'
                  : 'vom ' + this.datum(a) + ', ' + this.uhr(a) + ' Uhr bis ' + this.datum(b) + ', ' + this.uhr(b) + ' Uhr';
  },
  art(e){ return (this.MODI[e.modus] || e.modus) + (e.detail ? ' · ' + e.detail : '') + (e.abbruch ? ' (abgebrochen)' : ''); },

  /* ---------- Bildschirm: Name und Runden auswählen ---------- */
  oeffnen(){
    if(!S) return;
    SND.tap();
    const an = document.querySelector('.screen.on');
    this.zurueck = an && an.id !== 'scrZert' ? an.id : 'scrStart';
    this.aufraeumen();
    const v = this.verlauf(), eigene = v.filter(e => e.sektor === S.id), andere = {};
    v.filter(e => e.sektor !== S.id).forEach(e => { const a = andere[e.sektor] || (andere[e.sektor] = {titel: e.titel, dauer: 0}); a.dauer += e.dauer; });
    $('zSektor').textContent = S.titel;
    $('zForm').style.display = ''; $('zAnsicht').style.display = 'none'; $('zHinweis').textContent = '';
    const liste = $('zRunden');
    if(!eigene.length){
      liste.innerHTML = '<p class="muted">In diesem Sektor wurde in den letzten 24 Stunden noch keine Runde abgeschlossen. Spiele eine Mission, ein Themen-Training oder einen Mini-Check – danach kannst du hier ein Zertifikat erstellen.</p>';
    } else {
      liste.innerHTML = eigene.slice().reverse().map(e =>
        '<label class="ck"><input type="checkbox" data-ende="' + e.ende + '" checked><span>' + this.uhr(e.start) + ' Uhr · ' + esc(this.art(e)) + ' · ' + e.richtig + ' von ' + e.aufgaben + ' richtig · ' + this.dauer(e.dauer) + '</span></label>').join('') +
        (Object.keys(andere).length ? '<p class="kicker" style="margin-top:12px">Andere Sektoren (nur erwähnt, ohne Ergebnisse)</p>' +
          Object.keys(andere).map(id => '<label class="ck"><input type="checkbox" data-sektor="' + esc(id) + '" checked><span>' + esc(andere[id].titel) + ' · ' + this.grob(andere[id].dauer) + '</span></label>').join('') : '');
    }
    liste.querySelectorAll('input').forEach(i => i.addEventListener('change', () => this.pruefen()));
    this.pruefen();
    show('scrZert');
    if(eigene.length) setTimeout(() => $('zName').focus({preventScroll:true}), 50);
  },
  pruefen(){
    const ok = $('zName').value.trim().length >= 2 && !!$('zRunden').querySelector('input[data-ende]:checked');
    $('zErstellen').disabled = !ok;
  },

  /* ---------- Daten zusammenstellen ---------- */
  sammeln(){
    const name = $('zName').value.trim().replace(/\s+/g, ' ').slice(0, 40);
    const gewaehlt = [...$('zRunden').querySelectorAll('input[data-ende]:checked')].map(i => +i.dataset.ende);
    const sekAus = [...$('zRunden').querySelectorAll('input[data-sektor]:checked')].map(i => i.dataset.sektor);
    const v = this.verlauf();
    const runden = v.filter(e => e.sektor === S.id && gewaehlt.includes(e.ende)).sort((a, b) => a.start - b.start);
    if(!runden.length) return null;
    const andere = {};
    v.filter(e => e.sektor !== S.id && sekAus.includes(e.sektor)).forEach(e => { const a = andere[e.sektor] || (andere[e.sektor] = {titel: e.titel, dauer: 0}); a.dauer += e.dauer; });
    const sum = k => runden.reduce((s, e) => s + (e[k] || 0), 0);
    const kat = {};
    runden.forEach(e => Object.keys(e.kat || {}).forEach(c => { const k = kat[c] || (kat[c] = [0, 0]); k[0] += e.kat[c][0]; k[1] += e.kat[c][1]; }));
    const aufgaben = sum('aufgaben'), richtig = sum('richtig');
    const quote = aufgaben ? Math.round(richtig / aufgaben * 100) : 0;
    const q = Konsole.quadranten.find(x => x.id === S.quadrant);
    return {
      name, sektor: S.titel, sektorId: S.id, quadrant: q ? q.name : '', stufe: S.stufe || '', version: S.version || '',
      von: runden[0].start, bis: Math.max(...runden.map(e => e.ende)), erstellt: Date.now(),
      dauer: sum('dauer'), runden, aufgaben, bearbeitet: sum('bearbeitet'), richtig, quote,
      punkte: sum('punkte'), serie: Math.max(...runden.map(e => e.serie || 0)),
      rang: (RANKS.find(r => quote >= r[0]) || RANKS[RANKS.length - 1])[1],
      kat: Object.keys(kat).map(c => ({id: c, name: CATS[c] || c, farbe: CATCOL[c], r: kat[c][0], n: kat[c][1]})),
      lektionen: [...new Set(runden.filter(e => e.bestanden).map(e => e.detail))],
      andere: Object.values(andere).sort((a, b) => b.dauer - a.dauer)
    };
  },

  /* ---------- Zertifikat (HTML, auch für die Download-Datei) ---------- */
  CSS: `
.zb{--zt:#1b1b2e;--za:#c86f00;--zl:#6b4f8f;background:#fffdf8;color:var(--zt);max-width:820px;margin:0 auto;padding:34px 40px 26px;border:3px solid var(--za);border-radius:0 0 0 46px;font:15px/1.45 "Helvetica Neue",Arial,sans-serif;box-shadow:0 0 0 8px #fffdf8,0 0 0 11px var(--zl)}
.zb *{box-sizing:border-box}
.zb .zk{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-bottom:6px solid var(--za);padding-bottom:6px;margin-bottom:22px;text-transform:uppercase;letter-spacing:2px;font:600 14px "Arial Narrow",Arial,sans-serif;color:var(--zl)}
.zb .zk b{font-size:28px;color:var(--za);letter-spacing:3px}
.zb .zn{font:600 34px/1.15 Georgia,"Times New Roman",serif;margin:6px 0 6px;color:var(--zt)}
.zb p{font-family:inherit;color:var(--zt)}
.zb .zs{margin:0 0 18px;font-size:16px;line-height:1.45}
.zb .zm{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 18px}
.zb .zm div{border-left:6px solid var(--zl);background:#f3eef8;padding:6px 10px;border-radius:0 12px 12px 0;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--zl)}
.zb .zm b{display:block;font-size:20px;color:var(--zt);letter-spacing:0;text-transform:none}
.zb .zm.st div{border-color:var(--za);background:#fbf1e3;color:#8a4d00}
.zb h4{margin:18px 0 8px;font:600 13px "Arial Narrow",Arial,sans-serif;text-transform:uppercase;letter-spacing:2px;color:var(--zl)}
.zb .zc{display:grid;grid-template-columns:200px 1fr 56px;gap:8px;align-items:center;font-size:13px;margin-bottom:5px}
.zb .zc i{display:block;height:12px;border-radius:6px;background:#e6e1ea;overflow:hidden}
.zb .zc i span{display:block;height:100%;border-radius:6px}
.zb table{width:100%;border-collapse:collapse;font-size:13px}
.zb th,.zb td{text-align:left;padding:4px 6px;border-bottom:1px solid #e3dcd2}
.zb th{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--zl)}
.zb td.r,.zb th.r{text-align:right}
.zb .zi{margin:16px 0 0;padding:8px 12px;font-size:15px;background:#f3eef8;border-radius:0 12px 12px 0}
.zb .zf{margin-top:22px;padding-top:8px;border-top:2px solid var(--zl);font-size:11px;color:#5c5670;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.zb .zp{font-family:Consolas,"Liberation Mono",monospace;font-size:12px;color:var(--zt)}
.zb .zok{font-weight:600}
@media (max-width:640px){.zb{padding:20px 16px}.zb .zm{grid-template-columns:repeat(2,1fr)}.zb .zc{grid-template-columns:110px 1fr 44px}.zb .zn{font-size:26px}}
@media print{.zb{box-shadow:none;border-width:2px;max-width:none}.zb *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`,

  blatt(d){
    const m = (l, v) => '<div>' + l + '<b>' + v + '</b></div>';
    const zeilen = d.runden.map(e => '<tr><td>' + this.uhr(e.start) + '</td><td>' + esc(this.art(e)) + (e.modus === 'minicheck' ? (e.bestanden ? ' – bestanden' : ' – nicht bestanden') : '') +
      '</td><td class="r">' + e.richtig + ' / ' + e.aufgaben + '</td><td class="r">' + e.punkte + '</td><td class="r">' + this.dauer(e.dauer) + '</td></tr>').join('');
    const inhalt =
      '<div class="zk"><b>Lernzertifikat</b><span>Trainingskonsole' + (d.quadrant ? ' · ' + esc(d.quadrant) : '') + '</span></div>' +
      '<div class="zn">' + esc(d.name) + '</div>' +
      '<p class="zs">hat ' + this.zeitraum(d.von, d.bis) + ' im Sektor <b>„' + esc(d.sektor) + '“</b>' + (d.stufe ? ' (' + esc(d.stufe) + ')' : '') + ' geübt.</p>' +
      '<div class="zm">' + m('Lernzeit', this.dauer(d.dauer)) + m('Runden', d.runden.length) + m('Aufgaben', d.bearbeitet + (d.bearbeitet < d.aufgaben ? ' / ' + d.aufgaben : '')) + m('Zeitraum', this.uhr(d.von) + '–' + this.uhr(d.bis)) + '</div>' +
      '<div class="zm st">' + m('Richtig', d.richtig + ' / ' + d.aufgaben) + m('Quote', d.quote + ' %') + m('Punkte', d.punkte) + m('Beste Serie', d.serie) + '</div>' +
      '<p class="zs">Erreichter Rang: <b>' + esc(d.rang) + '</b>' + (d.lektionen.length ? ' · Bestandene Mini-Checks: ' + d.lektionen.map(esc).join(', ') : '') + '</p>' +
      (d.kat.length ? '<h4>Ergebnis nach Themen</h4>' + d.kat.map(k => '<div class="zc"><span>' + esc(k.name) + '</span><i><span style="width:' + Math.round(k.r / k.n * 100) + '%;background:' + this.farbe(k.farbe) + '"></span></i><span>' + k.r + ' / ' + k.n + '</span></div>').join('') : '') +
      '<h4>Runden</h4><table><tr><th>Start</th><th>Art</th><th class="r">Richtig</th><th class="r">Punkte</th><th class="r">Dauer</th></tr>' + zeilen + '</table>' +
      (d.andere.length ? '<p class="zi">' + esc(d.name) + ' interessiert sich auch für: ' + d.andere.map(a => esc(a.titel) + ' (' + this.grob(a.dauer) + ')').join(', ') + '.</p>' : '');
    return '<div class="zb"><div class="zinhalt">' + inhalt + '</div>' +
      '<div class="zf"><span>Selbst erstellt mit der Trainingskonsole (' + VERSION + (d.version ? ', Sektor ' + esc(d.sektorId) + ' ' + esc(d.version) : '') + ') am ' + this.datum(d.erstellt) + ', ' + this.uhr(d.erstellt) + ' Uhr. Keine amtliche Bescheinigung.</span>' +
      '<span>Prüfcode <span class="zp" id="zCode">' + '…' + '</span> <span class="zok" id="zEcht"></span></span></div></div>';
  },
  /* CSS-Variablen der Konsole in echte Farben übersetzen (für Datei und Bild) */
  farbe(f){
    const css = {o:'#ff9c00', p:'#ffcc99', l:'#cc99cc', b:'#9999ff', t:'#99ccff', r:'#cc6666', y:'#ffcc66', g:'#88cc88'};
    const m = /var\(--(\w)\)/.exec(f || ''); return m ? css[m[1]] : (f || '#9999ff');
  },

  /* ---------- Maschinenlesbare Daten (für Auswertungen durch die Lehrkraft) ----------
     Enthält nur, was auch sichtbar auf dem Zertifikat steht. Format siehe ANLEITUNG.md. */
  FORMAT: 'tk-zertifikat', FORMAT_VERSION: 1,
  json(d){
    const iso = t => new Date(t).toISOString(), min = ms => Math.round(ms / 60000);
    const o = {
      format: this.FORMAT, version: this.FORMAT_VERSION,
      konsole: VERSION, erstellt: iso(d.erstellt),
      name: d.name,
      sektor: {id: d.sektorId, titel: d.sektor, version: d.version, quadrant: d.quadrant, stufe: d.stufe},
      zeitraum: {von: iso(d.von), bis: iso(d.bis)},
      lernzeitMin: min(d.dauer),
      summen: {runden: d.runden.length, aufgaben: d.aufgaben, bearbeitet: d.bearbeitet, richtig: d.richtig, quoteProzent: d.quote, punkte: d.punkte, besteSerie: d.serie, rang: d.rang},
      themen: d.kat.map(k => ({id: k.id, name: k.name, richtig: k.r, aufgaben: k.n})),
      lektionenBestanden: d.lektionen,
      runden: d.runden.map(e => {
        const z = {start: iso(e.start), modus: e.modus, detail: e.detail || '', richtig: e.richtig, aufgaben: e.aufgaben, punkte: e.punkte, dauerMin: min(e.dauer), abgebrochen: !!e.abbruch};
        if(e.modus === 'minicheck') z.bestanden = !!e.bestanden;
        return z;
      }),
      interessiertAuchFuer: d.andere.map(a => ({titel: a.titel, zeit: this.grob(a.dauer)}))
    };
    return JSON.stringify(o, null, 1).replace(/</g, '\\u003c');   // sicher in <script> einbettbar
  },

  /* Prüfcode: Prüfsumme über den sichtbaren Text. Erkennt nachträgliches
     Bearbeiten der Datei, ist aber kein Fälschungsschutz. */
  PRUEF: 'function(t){t=t.replace(/\\s+/g," ").trim()+"|TK-Z1";var a=0x811c9dc5,b=0x01000193^0x5bd1e995;for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822519)>>>0;b=(b<<13|b>>>19)>>>0;}var h=(a.toString(16).padStart(8,"0")+b.toString(16).padStart(8,"0")).toUpperCase();return h.slice(0,4)+"-"+h.slice(4,8)+"-"+h.slice(8,12);}',
  code(el, json){ return (new Function('return ' + this.PRUEF))()(el.querySelector('.zinhalt').textContent + '|' + json); },

  /* ---------- Erstellen und Ausgabe ---------- */
  erstellen(){
    if($('zErstellen').disabled) return;
    SND.tap();
    const d = this.sammeln();
    if(!d){ this.oeffnen(); this.hinweis('Die gewählten Runden sind nicht mehr im Verlauf (älter als 24 Stunden oder gelöscht).'); return; }
    this.daten = d;
    const box = $('zBlatt');
    box.innerHTML = this.blatt(this.daten);
    this.daten.json = this.json(this.daten);
    const c = this.code(box, this.daten.json);
    box.querySelector('#zCode').textContent = c;
    this.daten.code = c;
    $('zForm').style.display = 'none'; $('zAnsicht').style.display = '';
    $('zHinweis').textContent = '';
    window.scrollTo({top:0, behavior:'smooth'});
  },
  dateiname(ext){
    const n = this.daten.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'Name';
    const d = new Date(this.daten.erstellt), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'Zertifikat_' + this.daten.sektorId + '_' + n + '_' + t + '.' + ext;
  },
  html(){
    const pruef = '<script>(function(){var f=' + this.PRUEF + ';var b=document.querySelector(".zb"),c=document.getElementById("zCode").textContent,e=document.getElementById("zEcht");' +
      'var j=document.getElementById("tk-zertifikat-daten");if(j&&f(b.querySelector(".zinhalt").textContent+"|"+j.textContent)===c){e.textContent="· unverändert";e.style.color="#2e7d32";}else{e.textContent="· VERÄNDERT";e.style.color="#c62828";}})();<\/script>';
    return '<!DOCTYPE html>\n<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Lernzertifikat · ' + esc(this.daten.name) + ' · ' + esc(this.daten.sektor) + '</title><style>body{margin:0;padding:24px;background:#eee8df}' + this.CSS + '</style></head><body>' +
      $('zBlatt').innerHTML + '\n<script type="application/json" id="tk-zertifikat-daten">' + this.daten.json + '<\/script>\n' + pruef + '</body></html>';
  },
  laden(blob, name){
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  herunterladen(){
    SND.tap();
    this.laden(new Blob([this.html()], {type:'text/html'}), this.dateiname('html'));
    this.hinweis('Gespeichert als ' + this.dateiname('html') + ' im Download-Ordner. Die Datei lässt sich in jedem Browser öffnen und drucken und enthält die Daten auch maschinenlesbar für die Lehrkraft.');
  },
  drucken(){
    SND.tap();
    document.body.classList.add('zdruck');
    const weg = () => { document.body.classList.remove('zdruck'); window.removeEventListener('afterprint', weg); };
    window.addEventListener('afterprint', weg);
    window.print();
    setTimeout(weg, 1500);
    this.hinweis('Hinweis: Ein PDF aus dem Druckdialog enthält die Daten nicht maschinenlesbar. Für die Lehrkraft besser die HTML-Datei oder das Bild schicken.');
  },

  /* Bild (PNG) für das Teilen-Menü – HTML-Dateien lassen sich dort nicht teilen */
  bild(){
    const d = this.daten, W = 1240, cv = document.createElement('canvas'), x = cv.getContext('2d');
    const zeilen = d.runden.slice(-14), H = 1020 + d.kat.length * 38 + zeilen.length * 34 + (d.andere.length ? 90 : 0);
    cv.width = W; cv.height = H;
    const T = '#1b1b2e', A = '#c86f00', L = '#6b4f8f', sans = '"Helvetica Neue",Arial,sans-serif';
    x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H);
    x.strokeStyle = L; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28);
    x.strokeStyle = A; x.lineWidth = 4; x.strokeRect(34, 34, W - 68, H - 68);
    const txt = (s, X, Y, f, c, al) => { x.font = f; x.fillStyle = c || T; x.textAlign = al || 'left'; x.fillText(s, X, Y); };
    const umbruch = (s, X, Y, maxW, f, lh) => { x.font = f; x.fillStyle = T; x.textAlign = 'left'; let z = ''; s.split(' ').forEach(w => { if(x.measureText(z + w).width > maxW && z){ x.fillText(z.trim(), X, Y); Y += lh; z = ''; } z += w + ' '; }); x.fillText(z.trim(), X, Y); return Y + lh; };
    let y = 110;
    txt('LERNZERTIFIKAT', 80, y, '600 54px "Arial Narrow",Arial,sans-serif', A);
    txt('TRAININGSKONSOLE' + (d.quadrant ? ' · ' + d.quadrant.toUpperCase() : ''), W - 80, y, '600 22px "Arial Narrow",Arial,sans-serif', L, 'right');
    x.fillStyle = A; x.fillRect(80, y + 18, W - 160, 8);
    y += 110; txt(d.name, 80, y, '600 64px Georgia,serif');
    y = umbruch('hat ' + this.zeitraum(d.von, d.bis) + ' im Sektor „' + d.sektor + '“' + (d.stufe ? ' (' + d.stufe + ')' : '') + ' geübt.', 80, y + 56, W - 160, '28px ' + sans, 38);
    const kacheln = (arr, bg, rand, lab) => { const w = (W - 160 - 3 * 16) / 4; arr.forEach((k, i) => { const X = 80 + i * (w + 16); x.fillStyle = bg; x.fillRect(X, y, w, 96); x.fillStyle = rand; x.fillRect(X, y, 10, 96); txt(k[0].toUpperCase(), X + 24, y + 32, '600 18px ' + sans, lab); txt(String(k[1]), X + 24, y + 76, '600 34px ' + sans); }); y += 116; };
    y += 10;
    kacheln([['Lernzeit', this.dauer(d.dauer)], ['Runden', d.runden.length], ['Aufgaben', d.bearbeitet], ['Zeitraum', this.uhr(d.von) + '–' + this.uhr(d.bis)]], '#f3eef8', L, L);
    kacheln([['Richtig', d.richtig + ' / ' + d.aufgaben], ['Quote', d.quote + ' %'], ['Punkte', d.punkte], ['Beste Serie', d.serie]], '#fbf1e3', A, '#8a4d00');
    y = umbruch('Erreichter Rang: ' + d.rang + (d.lektionen.length ? ' · Bestandene Mini-Checks: ' + d.lektionen.join(', ') : ''), 80, y + 20, W - 160, '24px ' + sans, 34);
    if(d.kat.length){
      y += 20; txt('ERGEBNIS NACH THEMEN', 80, y, '600 22px "Arial Narrow",Arial,sans-serif', L); y += 22;
      d.kat.forEach(k => {
        y += 38; x.font = '22px ' + sans; let n = k.name; while(x.measureText(n).width > 330 && n.length > 4) n = n.slice(0, -2) + '…';
        txt(n, 80, y, '22px ' + sans); x.fillStyle = '#e6e1ea'; x.fillRect(430, y - 18, 600, 18);
        x.fillStyle = this.farbe(k.farbe); x.fillRect(430, y - 18, 600 * k.r / k.n, 18); txt(k.r + ' / ' + k.n, W - 80, y, '22px ' + sans, T, 'right');
      });
    }
    y += 60; txt('RUNDEN' + (zeilen.length < d.runden.length ? ' (die letzten ' + zeilen.length + ')' : ''), 80, y, '600 22px "Arial Narrow",Arial,sans-serif', L);
    zeilen.forEach(e => { y += 34; x.font = '20px ' + sans; let a = this.art(e); while(x.measureText(a).width > 560 && a.length > 4) a = a.slice(0, -2) + '…';
      txt(this.uhr(e.start), 80, y, '20px ' + sans); txt(a, 170, y, '20px ' + sans); txt(e.richtig + ' / ' + e.aufgaben + ' richtig', 900, y, '20px ' + sans, T, 'right');
      txt(String(e.punkte) + ' P.', 1030, y, '20px ' + sans, T, 'right'); txt(this.dauer(e.dauer), W - 80, y, '20px ' + sans, T, 'right'); });
    if(d.andere.length) y = umbruch(d.name + ' interessiert sich auch für: ' + d.andere.map(a => a.titel + ' (' + this.grob(a.dauer) + ')').join(', ') + '.', 80, y + 64, W - 160, 'italic 22px ' + sans, 32);
    x.fillStyle = L; x.fillRect(80, H - 130, W - 160, 3);
    txt('Selbst erstellt mit der Trainingskonsole am ' + this.datum(d.erstellt) + ', ' + this.uhr(d.erstellt) + ' Uhr. Keine amtliche Bescheinigung.', 80, H - 92, '18px ' + sans, '#5c5670');
    txt('Prüfcode ' + d.code, 80, H - 62, '18px Consolas,monospace', T);
    return new Promise(res => cv.toBlob(res, 'image/png')).then(b => this.pngMitDaten(b, d.json));
  },
  async pngMitDaten(blob, text){
    try{
      const png = new Uint8Array(await blob.arrayBuffer()), enc = new TextEncoder();
      const kw = enc.encode(this.FORMAT), daten = enc.encode(text);
      const inhalt = new Uint8Array(kw.length + 5 + daten.length);   // Schlüsselwort \0 Kompr.0 Methode0 Sprache\0 Übersetzung\0 Text
      inhalt.set(kw, 0); inhalt.set(daten, kw.length + 5);
      const typ = enc.encode('iTXt'), block = new Uint8Array(12 + inhalt.length), dv = new DataView(block.buffer);
      dv.setUint32(0, inhalt.length); block.set(typ, 4); block.set(inhalt, 8);
      dv.setUint32(8 + inhalt.length, this.crc(block.subarray(4, 8 + inhalt.length)));
      const nachIHDR = 8 + 25;   // Signatur + IHDR-Block
      const neu = new Uint8Array(png.length + block.length);
      neu.set(png.subarray(0, nachIHDR), 0); neu.set(block, nachIHDR); neu.set(png.subarray(nachIHDR), nachIHDR + block.length);
      return new Blob([neu], {type: 'image/png'});
    }catch(e){ return blob; }
  },
  crc(bytes){
    if(!this._crcT){ this._crcT = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; this._crcT[n] = c >>> 0; } }
    let c = 0xFFFFFFFF; for(let i = 0; i < bytes.length; i++) c = this._crcT[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  },
  async bildLaden(){
    SND.tap();
    const b = await this.bild();
    this.laden(b, this.dateiname('png'));
    this.hinweis('Bild gespeichert als ' + this.dateiname('png') + ' im Download-Ordner.');
  },

  /* Per Mail: 1. Teilen-Menü des Systems mit Bild als Anhang (Tablet, Handy, Windows),
               2. sonst Datei herunterladen und Mailprogramm mit Text öffnen (mailto kann keine Anhänge). */
  async mail(){
    SND.tap();
    const d = this.daten;
    const betreff = 'Lernzertifikat ' + d.sektor + ' – ' + d.name;
    const text = d.name + ' hat ' + this.zeitraum(d.von, d.bis) + ' im Sektor „' + d.sektor + '“ geübt.\n' +
      'Lernzeit: ' + this.dauer(d.dauer) + ' · Runden: ' + d.runden.length + ' · Aufgaben: ' + d.bearbeitet + '\n' +
      'Richtig: ' + d.richtig + ' von ' + d.aufgaben + ' (' + d.quote + ' %) · Punkte: ' + d.punkte + ' · Rang: ' + d.rang + '\n' +
      (d.lektionen.length ? 'Bestandene Mini-Checks: ' + d.lektionen.join(', ') + '\n' : '') +
      (d.andere.length ? 'Interessiert sich auch für: ' + d.andere.map(a => a.titel + ' (' + this.grob(a.dauer) + ')').join(', ') + '\n' : '') +
      'Prüfcode: ' + d.code + '\n\nErstellt mit der Trainingskonsole. Keine amtliche Bescheinigung.';
    try{
      const b = await this.bild();
      const f = new File([b], this.dateiname('png'), {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[f]})){
        await navigator.share({files:[f], title: betreff, text});
        this.hinweis('Zertifikat an das Teilen-Menü übergeben. Wähle dort deine Mail-App.');
        return;
      }
    }catch(e){ if(e && e.name === 'AbortError'){ this.hinweis('Teilen abgebrochen.'); return; } }
    this.laden(new Blob([this.html()], {type:'text/html'}), this.dateiname('html'));
    const an = (Konsole.zertifikat && Konsole.zertifikat.mail) || '';
    location.href = 'mailto:' + encodeURIComponent(an).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    this.hinweis('Dein Mailprogramm öffnet sich mit einer Zusammenfassung. Die Datei ' + this.dateiname('html') + ' liegt im Download-Ordner – bitte hänge sie an die Mail an. Öffnet sich kein Mailprogramm (z. B. bei Web-Mail), schicke die Datei über dein Schul-Postfach.');
  },
  hinweis(t){ $('zHinweis').textContent = t; },
  verlaufLoeschen(){
    SND.tap();
    this.loeschen();
    this.hinweis('Der Lernverlauf dieses Geräts wurde gelöscht. Denk auch an den Download-Ordner, wenn du an einem geteilten Rechner sitzt.');
    $('zVerlauf').disabled = true;
  },
  init(){
    const st = document.createElement('style'); st.textContent = this.CSS; document.head.appendChild(st);
    this.aufraeumen();
    $('btnZert').addEventListener('click', () => this.oeffnen());
    $('btnZertStart').addEventListener('click', () => this.oeffnen());
    $('zName').addEventListener('input', () => this.pruefen());
    $('zName').addEventListener('keydown', e => { if(e.key === 'Enter') this.erstellen(); });
    $('zErstellen').addEventListener('click', () => this.erstellen());
    $('zAbbrechen').addEventListener('click', () => { SND.tap(); show(this.zurueck); });
    $('zZurueck').addEventListener('click', () => { SND.tap(); show(this.zurueck); });
    $('zNeu').addEventListener('click', () => { SND.tap(); $('zForm').style.display = ''; $('zAnsicht').style.display = 'none'; });
    $('zLaden').addEventListener('click', () => this.herunterladen());
    $('zBild').addEventListener('click', () => this.bildLaden());
    $('zDruck').addEventListener('click', () => this.drucken());
    $('zMail').addEventListener('click', () => this.mail());
    $('zVerlauf').addEventListener('click', () => this.verlaufLoeschen());
  }
};
document.addEventListener('DOMContentLoaded', () => ZERT.init());
