/* =====================================================================
   ZERTIFIKAT – Lernzertifikat über die gesamte Tätigkeit der letzten 24 h
   Nutzt Hilfsfunktionen und Zustand aus konsole.js ($, store, esc, S, G,
   CATS, RANKS, VERSION, Konsole, curLesson, farbe, show, SND).
   Wird nach konsole.js geladen.

   Im Browser gespeichert (localStorage), jeweils höchstens 24 Stunden:
   - tk_aktiv:   aktive Zeit je Bereich (Lektion lesen, Üben, Briefing,
                 Asteroiden-Scan). Gezählt wird nur, wenn die Seite sichtbar
                 ist und in den letzten 3 Minuten eine Eingabe kam.
   - tk_verlauf: Ergebnis je abgeschlossener oder abgebrochener Runde
                 (keine Antworten, keine Namen).
   Der Name wird nur beim Erstellen abgefragt und nicht gespeichert.

   Ausgabe nur als PDF (ohne Bibliothek erzeugt). Die Daten stecken als
   Dateianhang „tk-zertifikat.json“ im PDF (Format siehe ANLEITUNG.md).
   ===================================================================== */
const ZERT = {
  KEY: 'tk_verlauf', AKEY: 'tk_aktiv',
  FENSTER: 24 * 3600 * 1000,
  TICK: 10000,                       // Messintervall der aktiven Zeit
  LEER: 3 * 60 * 1000,               // ohne Eingabe länger als das: Leerlauf, zählt nicht
  MAX_PRO_AUFGABE: 4 * 60 * 1000,
  MODI: {training: 'Training', einsatz: 'Einsatz', minicheck: 'Mini-Check', thema: 'Themen-Training'},
  FORMAT: 'tk-zertifikat', FORMAT_VERSION: 2,
  daten: null, pdf: null, zurueck: 'scrHome', letzteEingabe: Date.now(),

  /* ---------- Speicher ---------- */
  frisch(liste){ const j = Date.now(); return (liste || []).filter(e => e && typeof e.ende === 'number' && j - e.ende < this.FENSTER && e.ende <= j + 60000); },
  verlauf(){ return this.frisch(store(this.KEY)); },
  aktiv(){ return this.frisch(store(this.AKEY)); },
  aufraeumen(){ store(this.KEY, this.verlauf()); store(this.AKEY, this.aktiv()); },
  loeschen(){ try{ localStorage.removeItem(this.KEY); localStorage.removeItem(this.AKEY); }catch(e){} this.seite(); },

  /* ---------- Aktive Zeit messen ---------- */
  kontext(){
    const on = document.querySelector('.screen.on'); if(!on) return null;
    const id = on.id;
    if(id === 'scrGame') return {art: 'spiel', sektor: ''};
    if(!S) return null;
    if(id === 'scrLesson') return {art: 'lesen', sektor: S.id, lektion: curLesson || ''};
    if(id === 'scrArchiv') return {art: 'lesen', sektor: S.id, lektion: ''};
    if(id === 'scrQ' || id === 'scrEnd') return {art: 'ueben', sektor: S.id};
    if(id === 'scrStart') return {art: 'briefing', sektor: S.id};
    return null;                     // Startseite, Zertifikat
  },
  tick(){
    const jetzt = Date.now();
    if(document.visibilityState !== 'visible' || jetzt - this.letzteEingabe > this.LEER) return;
    const k = this.kontext(); if(!k) return;
    const sek = this.TICK / 1000;
    if(k.art === 'ueben' && G && $('scrQ').classList.contains('on')) G.aktivSek = (G.aktivSek || 0) + sek;
    const a = this.aktiv(), l = a[a.length - 1];
    if(l && l.art === k.art && l.sektor === k.sektor && (l.lektion || '') === (k.lektion || '') && jetzt - l.ende < 3 * this.TICK){ l.ende = jetzt; l.sek += sek; }
    else a.push({art: k.art, sektor: k.sektor, lektion: k.lektion || '', start: jetzt - this.TICK, ende: jetzt, sek});
    store(this.AKEY, a.slice(-3000));
    this.seite();
  },
  /* Anzeige am linken Rand */
  seite(){ const v = $('sZertV'); if(v) v.textContent = this.dauer(this.aktiv().reduce((s, e) => s + e.sek, 0) * 1000); },

  /* wird von endGame() in konsole.js aufgerufen */
  runde(g){
    if(!g || !S || g.mode === 'duell' || !g.log.length) return;
    const pl = g.players[0], o = g.opts || {}, kat = {};
    g.log.forEach(l => { const k = kat[l.q.c] || (kat[l.q.c] = [0, 0, CATS[l.q.c] || l.q.c]); k[1]++; if(l.ok) k[0]++; });
    const ende = Date.now(), start = g.start || ende;
    const lek = o.lesson && typeof lessonById === 'function' ? lessonById(o.lesson) : null;
    const schildeWeg = g.mode === 'einsatz' && pl.shields <= 0 && g.log.length < g.qs.length;
    const e = {
      sektor: S.id, titel: S.titel,
      start, ende,
      dauer: g.aktivSek ? g.aktivSek * 1000 : Math.min(ende - start, g.log.length * this.MAX_PRO_AUFGABE),
      modus: o.lesson ? 'minicheck' : o.cat ? 'thema' : g.mode,
      lektion: o.lesson || '',
      detail: lek ? lek.title : o.cat ? (CATS[o.cat] || o.cat) : '',
      aufgaben: g.qs.length, bearbeitet: g.log.length,
      richtig: g.log.filter(l => l.ok).length,
      punkte: pl.score, serie: pl.best,
      abbruch: !!g.abgebrochen || schildeWeg,
      kat
    };
    if(g.ohneZeit && g.mode === 'einsatz') e.ohneZeit = true;   // Optionen → „Ohne Zeitdruck“ (Training hat ohnehin keine Uhr)
    if(o.lesson) e.bestanden = e.richtig >= Math.ceil(g.qs.length * 2 / 3) && !schildeWeg;
    const v = this.verlauf(); v.push(e);
    store(this.KEY, v.slice(-500));
  },

  /* ---------- Formatierung ---------- */
  datum(t){ return new Date(t).toLocaleDateString('de-DE', {day:'numeric', month:'long', year:'numeric'}); },
  uhr(t){ return new Date(t).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}); },
  dauer(ms){
    const m = Math.round(ms / 60000);
    if(m < 1) return ms > 0 ? 'unter 1 min' : '0 min';
    return m < 60 ? m + ' min' : Math.floor(m / 60) + ' Std. ' + (m % 60) + ' min';
  },
  zeitraum(a, b){
    const gleich = new Date(a).toDateString() === new Date(b).toDateString();
    return gleich ? 'am ' + this.datum(a) + ' zwischen ' + this.uhr(a) + ' und ' + this.uhr(b) + ' Uhr'
                  : 'vom ' + this.datum(a) + ', ' + this.uhr(a) + ' Uhr bis ' + this.datum(b) + ', ' + this.uhr(b) + ' Uhr';
  },
  art(e){ return (this.MODI[e.modus] || e.modus) + (e.ohneZeit ? ' ohne Zeitdruck' : '') + (e.detail ? ' · ' + e.detail : '') + (e.abbruch ? ' (abgebrochen)' : ''); },
  sektorTitel(id, fallback){ const d = Konsole.sektoren[id]; return d ? d.titel : (fallback || id); },
  lektionTitel(sid, lid){ const d = Konsole.sektoren[sid], l = d && (d.lektionen || []).find(x => x.id === lid); return l ? l.title : lid; },
  themaFarbe(sid, c){
    const d = Konsole.sektoren[sid]; if(!d || !d.themen) return null;
    const i = Object.keys(d.themen).indexOf(c); if(i < 0) return null;
    const t = d.themen[c]; return this.farbe(farbe(typeof t === 'object' ? t.farbe : null, i));
  },
  farbe(f){
    if(!f) return null;
    const css = {o:'#ff9c00', p:'#ffcc99', l:'#cc99cc', b:'#9999ff', t:'#99ccff', r:'#cc6666', y:'#ffcc66', g:'#88cc88'};
    const m = /var\(--(\w)\)/.exec(f); return m ? css[m[1]] : f;
  },

  /* ---------- Bildschirm: Name und Auswahl ---------- */
  oeffnen(){
    if($('sZert').classList.contains('off')) return;
    SND.tap();
    if(G && G.timer) clearInterval(G.timer);
    const an = document.querySelector('.screen.on');
    this.zurueck = an && an.id !== 'scrZert' ? an.id : 'scrHome';
    this.aufraeumen();
    const akt = this.aktiv(), v = this.verlauf(), sek = {};
    const s = id => sek[id] || (sek[id] = {zeit: 0, runden: [], titel: this.sektorTitel(id)});
    akt.filter(e => e.sektor).forEach(e => s(e.sektor).zeit += e.sek * 1000);
    v.forEach(e => { s(e.sektor).runden.push(e); if(!Konsole.sektoren[e.sektor]) sek[e.sektor].titel = e.titel; });
    const spiel = akt.filter(e => e.art === 'spiel').reduce((x, e) => x + e.sek * 1000, 0);
    $('zForm').style.display = ''; $('zAnsicht').style.display = 'none'; this.hinweis('');
    const liste = $('zRunden'), ids = Object.keys(sek);
    if(!ids.length){
      liste.innerHTML = '<p class="muted">In den letzten 24 Stunden wurde in der Konsole noch nichts erfasst. Lies eine Lektion oder spiele eine Mission – danach kannst du hier ein Zertifikat erstellen.</p>';
    } else {
      liste.innerHTML = ids.map(id => {
        const x = sek[id];
        return '<p class="zsek">' + esc(x.titel) + '</p>' +
          '<label class="ck"><input type="checkbox" data-sektor="' + esc(id) + '" checked><span><b>Sektor einbeziehen</b> · aktive Zeit ' + this.dauer(x.zeit) + ' · ' + x.runden.length + (x.runden.length === 1 ? ' Runde' : ' Runden') + '</span></label>' +
          x.runden.slice().reverse().map(e => '<label class="ck" style="margin-left:28px"><input type="checkbox" data-ende="' + e.ende + '" data-in="' + esc(id) + '" checked><span>' + this.uhr(e.start) + ' Uhr · ' + esc(this.art(e)) + ' · ' + e.richtig + ' von ' + e.bearbeitet + ' richtig</span></label>').join('');
      }).join('') +
      (spiel ? '<p class="zsek">Asteroiden-Scan</p><label class="ck"><input type="checkbox" data-spiel="1" checked><span>Spielzeit ' + this.dauer(spiel) + ' erwähnen</span></label>' : '');
    }
    liste.querySelectorAll('input[data-sektor]').forEach(i => i.addEventListener('change', () => {
      liste.querySelectorAll('input[data-in]').forEach(r => { if(r.dataset.in === i.dataset.sektor) r.disabled = !i.checked; });
    }));
    liste.querySelectorAll('input').forEach(i => i.addEventListener('change', () => this.pruefen()));
    this.pruefen();
    show('scrZert');
    setTimeout(() => $('zName').focus({preventScroll:true}), 50);
  },
  pruefen(){
    const ok = $('zName').value.trim().length >= 2 && !!$('zRunden').querySelector('input[data-sektor]:checked');
    $('zErstellen').disabled = !ok;
  },

  /* ---------- Daten zusammenstellen ---------- */
  sammeln(){
    const L = $('zRunden'), min = ms => Math.round(ms / 60000);
    const name = $('zName').value.replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const sekAn = [...L.querySelectorAll('input[data-sektor]:checked')].map(i => i.dataset.sektor);
    const rundenAn = [...L.querySelectorAll('input[data-ende]:checked:not(:disabled)')].map(i => +i.dataset.ende);
    const mitSpiel = !!L.querySelector('input[data-spiel]:checked');
    const akt = this.aktiv(), v = this.verlauf();
    const rang = q => (RANKS.find(r => q >= r[0]) || RANKS[RANKS.length - 1])[1];
    const sektoren = sekAn.map(id => {
      const seg = akt.filter(e => e.sektor === id);
      const zeit = art => seg.filter(e => e.art === art).reduce((s, e) => s + e.sek * 1000, 0);
      const runden = v.filter(e => e.sektor === id && rundenAn.includes(e.ende)).sort((a, b) => a.start - b.start);
      const sum = k => runden.reduce((s, e) => s + (e[k] || 0), 0);
      const kat = {};
      runden.forEach(e => Object.keys(e.kat || {}).forEach(c => { const k = kat[c] || (kat[c] = [0, 0, e.kat[c][2] || c]); k[0] += e.kat[c][0]; k[1] += e.kat[c][1]; }));
      const lek = {};
      const L2 = l => lek[l] || (lek[l] = {ms: 0, check: null});
      seg.filter(e => e.art === 'lesen' && e.lektion).forEach(e => { L2(e.lektion).ms += e.sek * 1000; });
      runden.filter(e => e.modus === 'minicheck' && e.lektion).forEach(e => { const x = L2(e.lektion); x.check = x.check === 'bestanden' || e.bestanden ? 'bestanden' : 'nicht bestanden'; });
      const def = Konsole.sektoren[id], reihen = def ? (def.lektionen || []).map(l => l.id) : [];
      const lektionen = Object.keys(lek).sort((a, b) => reihen.indexOf(a) - reihen.indexOf(b))
        .map(l => ({id: l, titel: this.lektionTitel(id, l), lesenMin: min(lek[l].ms), miniCheck: lek[l].check}));
      const aufgaben = sum('aufgaben'), bearbeitet = sum('bearbeitet'), richtig = sum('richtig'), quote = bearbeitet ? Math.round(richtig / bearbeitet * 100) : 0;
      const q = def ? Konsole.quadranten.find(x => x.id === def.quadrant) : null;
      const alle = seg.map(e => [e.start, e.ende]).concat(runden.map(e => [e.start, e.ende]));
      if(!alle.length) return null;
      return {
        id, titel: this.sektorTitel(id, runden[0] && runden[0].titel), version: def ? def.version || '' : '', quadrant: q ? q.name : '', stufe: def ? def.stufe || '' : '',
        von: Math.min(...alle.map(x => x[0])), bis: Math.max(...alle.map(x => x[1])),
        lesenMs: zeit('lesen'), uebenMs: zeit('ueben'), gesamtMs: seg.reduce((s, e) => s + e.sek * 1000, 0),
        runden, aufgaben, bearbeitet, richtig, quote, punkte: sum('punkte'),
        serie: runden.length ? Math.max(...runden.map(e => e.serie || 0)) : 0,
        rang: bearbeitet ? rang(quote) : '',
        kat: Object.keys(kat).map(c => ({id: c, name: kat[c][2], farbe: this.themaFarbe(id, c), r: kat[c][0], n: kat[c][1]})),
        lektionen
      };
    }).filter(Boolean);
    if(!sektoren.length) return null;
    const spielSeg = mitSpiel ? akt.filter(e => e.art === 'spiel') : [];
    const spielMs = spielSeg.reduce((s, e) => s + e.sek * 1000, 0);
    const t = k => sektoren.reduce((s, x) => s + (x[k] || 0), 0);
    const aufgaben = t('aufgaben'), bearbeitet = t('bearbeitet'), richtig = t('richtig'), quote = bearbeitet ? Math.round(richtig / bearbeitet * 100) : 0;
    return {
      name, erstellt: Date.now(), sektoren,
      von: Math.min(...sektoren.map(x => x.von), ...spielSeg.map(e => e.start)),
      bis: Math.max(...sektoren.map(x => x.bis), ...spielSeg.map(e => e.ende)),
      lesenMs: t('lesenMs'), uebenMs: t('uebenMs'), spielMs, gesamtMs: t('gesamtMs') + spielMs,
      runden: sektoren.reduce((s, x) => s + x.runden.length, 0), aufgaben, bearbeitet, richtig, quote, punkte: t('punkte'),
      serie: Math.max(0, ...sektoren.map(x => x.serie)),
      rang: bearbeitet ? rang(quote) : ''
    };
  },

  /* ---------- Maschinenlesbare Daten (nur, was auch auf dem Zertifikat steht) ---------- */
  objekt(d){
    const iso = t => new Date(t).toISOString(), min = ms => Math.round(ms / 60000);
    return {
      format: this.FORMAT, version: this.FORMAT_VERSION, konsole: VERSION, erstellt: iso(d.erstellt),
      name: d.name,
      zeitraum: {von: iso(d.von), bis: iso(d.bis)},
      aktivMin: {gesamt: min(d.gesamtMs), lesen: min(d.lesenMs), ueben: min(d.uebenMs), spiel: min(d.spielMs)},
      summen: {sektoren: d.sektoren.length, runden: d.runden, aufgaben: d.aufgaben, bearbeitet: d.bearbeitet, richtig: d.richtig, quoteProzent: d.quote, punkte: d.punkte, besteSerie: d.serie, rang: d.rang},
      sektoren: d.sektoren.map(x => ({
        id: x.id, titel: x.titel, version: x.version, quadrant: x.quadrant, stufe: x.stufe,
        aktivMin: {gesamt: min(x.gesamtMs), lesen: min(x.lesenMs), ueben: min(x.uebenMs)},
        summen: {runden: x.runden.length, aufgaben: x.aufgaben, bearbeitet: x.bearbeitet, richtig: x.richtig, quoteProzent: x.quote, punkte: x.punkte, besteSerie: x.serie, rang: x.rang},
        lektionen: x.lektionen.map(l => ({id: l.id, titel: l.titel, lesenMin: l.lesenMin, miniCheck: l.miniCheck})),
        themen: x.kat.map(k => ({id: k.id, name: k.name, richtig: k.r, aufgaben: k.n})),
        runden: x.runden.map(e => ({start: iso(e.start), modus: e.modus, detail: e.detail || '', richtig: e.richtig, bearbeitet: e.bearbeitet, aufgaben: e.aufgaben, punkte: e.punkte, dauerMin: min(e.dauer), abgebrochen: !!e.abbruch, ohneZeitdruck: !!e.ohneZeit, bestanden: e.modus === 'minicheck' ? !!e.bestanden : null}))
      })),
      pruefcode: ''
    };
  },
  /* Kanonische Form (Schlüssel sortiert, ohne Leerraum) – gleich in werkzeuge/zertifikate-auslesen.py */
  kanon(o){
    if(Array.isArray(o)) return '[' + o.map(x => this.kanon(x)).join(',') + ']';
    if(o && typeof o === 'object') return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + this.kanon(o[k])).join(',') + '}';
    return JSON.stringify(o);
  },
  /* Prüfcode über die kanonischen Daten mit leerem Feld pruefcode. Erkennt nachträgliches
     Bearbeiten, ist aber kein Fälschungsschutz. */
  pruefsumme(t){
    t += '|TK-Z2';
    let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
    for(let i = 0; i < t.length; i++){ const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; b = (b << 13 | b >>> 19) >>> 0; }
    const h = (a.toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).toUpperCase();
    return h.slice(0, 4) + '-' + h.slice(4, 8) + '-' + h.slice(8, 12);
  },

  /* ---------- Seiten zeichnen (A4, 150 dpi) ---------- */
  W: 1240, H: 1754, RAND: 90,
  zeichnen(d){
    const W = this.W, H = this.H, R = this.RAND, UNTEN = H - 170;
    const T = '#1b1b2e', A = '#c86f00', L = '#6b4f8f', G2 = '#5c5670', sans = '"Helvetica Neue",Arial,sans-serif', eng = '"Arial Narrow",Arial,sans-serif';
    const PAL = ['#ff9c00', '#cc99cc', '#9999ff', '#ffcc99', '#88cc88', '#99ccff', '#cc6666', '#ffcc66'];
    const seiten = []; let x, y;
    const txt = (s, X, Y, f, c, al) => { x.font = f; x.fillStyle = c || T; x.textAlign = al || 'left'; x.fillText(s, X, Y); };
    const kuerzen = (s, f, w) => { x.font = f; s = String(s); while(x.measureText(s).width > w && s.length > 4) s = s.slice(0, -2) + '…'; return s; };
    const neu = erste => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; x = cv.getContext('2d'); seiten.push(cv);
      x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H);
      x.strokeStyle = L; x.lineWidth = 6; x.strokeRect(16, 16, W - 32, H - 32);
      x.strokeStyle = A; x.lineWidth = 4; x.strokeRect(36, 36, W - 72, H - 72);
      if(erste) y = 130;
      else { txt(kuerzen('LERNZERTIFIKAT · ' + d.name + ' (Fortsetzung)', '600 24px ' + eng, W - 2 * R), R, 110, '600 24px ' + eng, L); x.fillStyle = A; x.fillRect(R, 126, W - 2 * R, 4); y = 170; }
    };
    const platz = h => { if(y + h > UNTEN) neu(false); };
    const absatz = (s, f, lh, farbe) => {
      x.font = f; let z = '';
      const zeile = () => { platz(lh); y += lh; txt(z.trim(), R, y, f, farbe); z = ''; };
      s.split(' ').forEach(w => { x.font = f; if(x.measureText(z + w).width > W - 2 * R && z) zeile(); z += w + ' '; });
      if(z.trim()) zeile();
    };
    const kacheln = (arr, bg, rand, lab) => {
      platz(120); const w = (W - 2 * R - 3 * 16) / 4;
      arr.forEach((k, i) => { const X = R + i * (w + 16); x.fillStyle = bg; x.fillRect(X, y, w, 100); x.fillStyle = rand; x.fillRect(X, y, 10, 100);
        txt(k[0].toUpperCase(), X + 24, y + 34, '600 18px ' + sans, lab); txt(kuerzen(k[1], '600 34px ' + sans, w - 34), X + 24, y + 80, '600 34px ' + sans); });
      y += 118;
    };
    const ueberschrift = s => { platz(90); y += 50; txt(s.toUpperCase(), R, y, '600 22px ' + eng, L); };

    neu(true);
    txt('LERNZERTIFIKAT', R, y, '600 56px ' + eng, A);
    txt('TRAININGSKONSOLE', W - R, y, '600 22px ' + eng, L, 'right');
    x.fillStyle = A; x.fillRect(R, y + 20, W - 2 * R, 8);
    y += 120; txt(kuerzen(d.name, '600 66px Georgia,serif', W - 2 * R), R, y, '600 66px Georgia,serif');
    y += 12;
    absatz('hat ' + this.zeitraum(d.von, d.bis) + ' in der Trainingskonsole gelernt' + (d.sektoren.length > 1 ? ' – in ' + d.sektoren.length + ' Sektoren.' : ' – im Sektor „' + d.sektoren[0].titel + '“.'), '28px ' + sans, 40);
    y += 26;
    kacheln([['Aktive Zeit', this.dauer(d.gesamtMs)], ['Lektionen lesen', this.dauer(d.lesenMs)], ['Aufgaben üben', this.dauer(d.uebenMs)], ['Sektoren', d.sektoren.length]], '#f3eef8', L, L);
    kacheln([['Runden', d.runden], ['Richtig', d.richtig + ' / ' + d.bearbeitet], ['Quote', d.bearbeitet ? d.quote + ' %' : '–'], ['Punkte', d.punkte]], '#fbf1e3', A, '#8a4d00');
    if(d.rang) absatz('Erreichter Rang insgesamt: ' + d.rang + ' · Beste Serie: ' + d.serie, '24px ' + sans, 34);
    if(d.spielMs) absatz('Außerdem im Asteroiden-Scan (Spiel): ' + this.dauer(d.spielMs) + '.', '22px ' + sans, 32, G2);

    d.sektoren.forEach(s => {
      platz(220); y += 40;
      x.fillStyle = L; x.fillRect(R, y, W - 2 * R, 54);
      const sub = [s.quadrant, s.stufe].filter(Boolean).join(' · ').toUpperCase();
      x.font = '600 20px ' + eng; const subW = x.measureText(sub).width;
      txt(kuerzen('SEKTOR · ' + s.titel.toUpperCase(), '600 28px ' + eng, W - 2 * R - subW - 70), R + 20, y + 38, '600 28px ' + eng, '#fff');
      txt(sub, W - R - 20, y + 36, '600 20px ' + eng, '#fff', 'right');
      y += 54;
      absatz('Aktive Zeit ' + this.dauer(s.gesamtMs) + ' · Lesen ' + this.dauer(s.lesenMs) + ' · Üben ' + this.dauer(s.uebenMs) +
        (s.runden.length ? ' · ' + s.runden.length + (s.runden.length === 1 ? ' Runde' : ' Runden') + ' · ' + s.richtig + ' von ' + s.bearbeitet + ' bearbeiteten Aufgaben richtig (' + s.quote + ' %) · ' + s.punkte + ' Punkte · Rang ' + s.rang : ' · keine Runde gespielt'), '24px ' + sans, 36);
      if(s.lektionen.length){
        ueberschrift('Lektionen');
        s.lektionen.forEach(l => { platz(34); y += 34;
          txt(kuerzen(l.titel, '22px ' + sans, 600), R, y, '22px ' + sans);
          txt(l.lesenMin ? l.lesenMin + ' min gelesen' : 'kurz geöffnet', 880, y, '22px ' + sans, T, 'right');
          txt(l.miniCheck ? 'Mini-Check ' + l.miniCheck : '–', W - R, y, (l.miniCheck === 'bestanden' ? '600 ' : '') + '22px ' + sans, l.miniCheck === 'bestanden' ? '#2e7d32' : G2, 'right'); });
      }
      if(s.kat.length){
        ueberschrift('Ergebnis nach Themen');
        s.kat.forEach((k, i) => { platz(38); y += 38;
          txt(kuerzen(k.name, '22px ' + sans, 330), R, y, '22px ' + sans);
          x.fillStyle = '#e6e1ea'; x.fillRect(440, y - 18, 600, 18);
          x.fillStyle = k.farbe || PAL[i % PAL.length]; x.fillRect(440, y - 18, 600 * k.r / k.n, 18);
          txt(k.r + ' / ' + k.n, W - R, y, '22px ' + sans, T, 'right'); });
      }
      if(s.runden.length){
        ueberschrift('Runden');
        platz(34); y += 34;
        [['START', R, 'left'], ['ART', R + 100, 'left'], ['RICHTIG', 880, 'right'], ['PUNKTE', 1000, 'right'], ['DAUER', W - R, 'right']].forEach(h => txt(h[0], h[1], y, '600 17px ' + sans, L, h[2]));
        s.runden.forEach(e => { platz(32); y += 32;
          txt(this.uhr(e.start), R, y, '20px ' + sans);
          txt(kuerzen(this.art(e) + (e.modus === 'minicheck' ? (e.bestanden ? ' – bestanden' : ' – nicht bestanden') : ''), '20px ' + sans, 640), R + 100, y, '20px ' + sans);
          txt(e.richtig + ' / ' + e.bearbeitet + (e.bearbeitet < e.aufgaben ? ' von ' + e.aufgaben : ''), 880, y, '20px ' + sans, T, 'right'); txt(String(e.punkte), 1000, y, '20px ' + sans, T, 'right'); txt(this.dauer(e.dauer), W - R, y, '20px ' + sans, T, 'right'); });
      }
    });
    seiten.forEach((cv, i) => {
      x = cv.getContext('2d');
      x.fillStyle = L; x.fillRect(R, H - 150, W - 2 * R, 3);
      txt('Selbst erstellt mit der Trainingskonsole (' + VERSION + ') am ' + this.datum(d.erstellt) + ', ' + this.uhr(d.erstellt) + ' Uhr. Keine amtliche Bescheinigung.', R, H - 118, '17px ' + sans, G2);
      txt('Gezählt wird nur aktive Zeit (Seite sichtbar, Eingabe in den letzten 3 Minuten). Quoten beziehen sich auf bearbeitete Aufgaben.', R, H - 92, '17px ' + sans, G2);
      txt('Prüfcode ' + d.code + ' · Daten eingebettet (tk-zertifikat.json)', R, H - 64, '17px Consolas,"Liberation Mono",monospace', T);
      txt('Seite ' + (i + 1) + ' / ' + seiten.length, W - R, H - 64, '17px ' + sans, G2, 'right');
    });
    return seiten;
  },

  /* ---------- PDF ohne Bibliothek: je Seite ein JPEG-Bild, Daten als Dateianhang ---------- */
  pdfErzeugen(seiten, json, info){
    const enc = new TextEncoder(), teile = [], offs = [];
    let pos = 0;
    const raus = b => { if(typeof b === 'string') b = enc.encode(b); teile.push(b); pos += b.length; };
    const hex = s => { let h = 'FEFF'; for(let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase(); return '<' + h + '>'; };
    const obj = (n, kopf, strom) => { offs[n] = pos; raus(n + ' 0 obj\n' + kopf + '\n'); if(strom){ raus('stream\n'); raus(strom); raus('\nendstream\n'); } raus('endobj\n'); };
    const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const n = seiten.length, PW = 595.28, PH = 841.89;
    raus('%PDF-1.7\n'); raus(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const j = new Date(), p2 = v => String(v).padStart(2, '0');
    const datum = 'D:' + j.getUTCFullYear() + p2(j.getUTCMonth() + 1) + p2(j.getUTCDate()) + p2(j.getUTCHours()) + p2(j.getUTCMinutes()) + p2(j.getUTCSeconds()) + 'Z';
    const daten = enc.encode(json);
    const kids = []; for(let i = 0; i < n; i++) kids.push((6 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(tk-zertifikat.json) 5 0 R] >> >> /AF [5 0 R] >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
    obj(3, '<< /Title ' + hex(info.titel) + ' /Author ' + hex(info.autor) + ' /Subject ' + hex(info.betreff) + ' /Keywords ' + hex('tk-zertifikat; Prüfcode ' + info.code) +
      ' /Creator (Trainingskonsole ' + VERSION + ') /Producer (Trainingskonsole) /CreationDate (' + datum + ') >>');
    obj(4, '<< /Type /EmbeddedFile /Subtype /application#2Fjson /Length ' + daten.length + ' /Params << /Size ' + daten.length + ' /CreationDate (' + datum + ') >> >>', daten);
    obj(5, '<< /Type /Filespec /F (tk-zertifikat.json) /UF ' + hex('tk-zertifikat.json') + ' /EF << /F 4 0 R /UF 4 0 R >> /Desc ' + hex('Maschinenlesbare Daten des Zertifikats') + ' /AFRelationship /Data >>');
    seiten.forEach((cv, i) => {
      const s = 6 + i * 3, jpg = bytes(cv.toDataURL('image/jpeg', 0.9).split(',')[1]);
      const inhalt = enc.encode('q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q');
      obj(s, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 ' + (s + 2) + ' 0 R >> >> /Contents ' + (s + 1) + ' 0 R >>');
      obj(s + 1, '<< /Length ' + inhalt.length + ' >>', inhalt);
      obj(s + 2, '<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>', jpg);
    });
    const anzahl = 6 + n * 3, xref = pos;
    let xr = 'xref\n0 ' + anzahl + '\n0000000000 65535 f \n';
    for(let i = 1; i < anzahl; i++) xr += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    const id = this.pruefsumme(json + datum).replace(/-/g, '');
    raus(xr + 'trailer\n<< /Size ' + anzahl + ' /Root 1 0 R /Info 3 0 R /ID [<' + id + '> <' + id + '>] >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(teile, {type: 'application/pdf'});
  },

  /* ---------- Erstellen und Ausgabe ---------- */
  erstellen(){
    if($('zErstellen').disabled) return;
    SND.tap();
    const d = this.sammeln();
    if(!d){ this.oeffnen(); this.hinweis('Für die gewählte Auswahl ist nichts mehr im Verlauf (älter als 24 Stunden oder gelöscht).'); return; }
    const o = this.objekt(d);
    o.pruefcode = this.pruefsumme(this.kanon(o));     // berechnet mit pruefcode: ''
    d.code = o.pruefcode;
    this.daten = d;
    const seiten = this.zeichnen(d);
    this.pdf = this.pdfErzeugen(seiten, JSON.stringify(o, null, 1), {titel: 'Lernzertifikat · ' + d.name, autor: d.name, betreff: 'Trainingskonsole · ' + this.zeitraum(d.von, d.bis), code: d.code});
    const box = $('zBlatt'); box.innerHTML = '';
    seiten.forEach((cv, i) => { const img = new Image(); img.alt = 'Zertifikat Seite ' + (i + 1); img.src = cv.toDataURL('image/jpeg', 0.85); box.appendChild(img); });
    $('zForm').style.display = 'none'; $('zAnsicht').style.display = '';
    this.hinweis('Vorschau: ' + seiten.length + (seiten.length === 1 ? ' Seite' : ' Seiten') + ' · PDF ' + Math.round(this.pdf.size / 1024) + ' KB');
    window.scrollTo({top:0, behavior:'smooth'});
  },
  dateiname(){
    const n = this.daten.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'Name';
    const d = new Date(this.daten.erstellt), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return 'Zertifikat_' + n + '_' + t + '.pdf';
  },
  laden(){
    const a = document.createElement('a'); a.href = URL.createObjectURL(this.pdf); a.download = this.dateiname();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  herunterladen(){
    SND.tap(); this.laden();
    this.hinweis('Gespeichert als ' + this.dateiname() + ' im Download-Ordner.');
  },
  /* Per Mail: 1. Teilen-Menü des Systems mit dem PDF als Anhang (Tablet, Handy, Windows mit Chrome/Edge),
               2. sonst PDF herunterladen und Mailprogramm mit Zusammenfassung öffnen (mailto kann keine Anhänge). */
  async mail(){
    SND.tap();
    const d = this.daten;
    const betreff = 'Lernzertifikat – ' + d.name;
    const text = d.name + ' hat ' + this.zeitraum(d.von, d.bis) + ' in der Trainingskonsole gelernt.\n' +
      'Aktive Zeit: ' + this.dauer(d.gesamtMs) + ' (Lesen ' + this.dauer(d.lesenMs) + ', Üben ' + this.dauer(d.uebenMs) + ')\n' +
      d.sektoren.map(s => '- ' + s.titel + ': ' + this.dauer(s.gesamtMs) + (s.bearbeitet ? ', ' + s.richtig + ' von ' + s.bearbeitet + ' richtig (' + s.quote + ' %)' : '')).join('\n') +
      '\nPrüfcode: ' + d.code + '\n\nDas Zertifikat ist als PDF angehängt.';
    const f = new File([this.pdf], this.dateiname(), {type: 'application/pdf'});
    try{
      if(navigator.canShare && navigator.canShare({files: [f]})){
        await navigator.share({files: [f], title: betreff, text});
        this.hinweis('Zertifikat an das Teilen-Menü übergeben. Wähle dort deine Mail-App.');
        return;
      }
    }catch(e){ if(e && e.name === 'AbortError'){ this.hinweis('Teilen abgebrochen.'); return; } }
    this.laden();
    const an = (Konsole.zertifikat && Konsole.zertifikat.mail) || '';
    location.href = 'mailto:' + encodeURIComponent(an).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    this.hinweis('Dein Mailprogramm öffnet sich mit einer Zusammenfassung. Das PDF ' + this.dateiname() + ' liegt im Download-Ordner – bitte an die Mail anhängen. Öffnet sich kein Mailprogramm (z. B. bei Web-Mail), schicke die Datei über dein Schul-Postfach.');
  },
  hinweis(t){ $('zHinweis').textContent = t; },
  verlaufLoeschen(){
    SND.tap(); this.loeschen();
    this.hinweis('Der gesamte Lernverlauf dieses Browsers wurde gelöscht. Denk auch an den Download-Ordner, wenn du an einem geteilten Rechner sitzt.');
  },
  init(){
    this.aufraeumen(); this.seite();
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart'].forEach(ev =>
      window.addEventListener(ev, () => { this.letzteEingabe = Date.now(); }, {passive: true, capture: true}));
    setInterval(() => this.tick(), this.TICK);
    $('sZert').addEventListener('click', () => this.oeffnen());
    $('zName').addEventListener('input', () => this.pruefen());
    $('zName').addEventListener('keydown', e => { if(e.key === 'Enter') this.erstellen(); });
    $('zErstellen').addEventListener('click', () => this.erstellen());
    const zurueck = () => { SND.tap(); show(this.zurueck); };
    $('zAbbrechen').addEventListener('click', zurueck);
    $('zZurueck').addEventListener('click', zurueck);
    $('zNeu').addEventListener('click', () => { SND.tap(); $('zForm').style.display = ''; $('zAnsicht').style.display = 'none'; this.hinweis(''); });
    $('zLaden').addEventListener('click', () => this.herunterladen());
    $('zMail').addEventListener('click', () => this.mail());
    $('zVerlauf').addEventListener('click', () => this.verlaufLoeschen());
  }
};
document.addEventListener('DOMContentLoaded', () => ZERT.init());
