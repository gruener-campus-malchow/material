/* =====================================================================
   TEST – Testbogen und Lösungsblatt zu einer Lektion als PDF
   Nutzt Hilfsfunktionen und Zustand aus konsole.js ($, esc, shuffle, show,
   SND, S, POOL, CATS, TYPES, VERSION, Konsole, curLesson, lessonById,
   catOf). Wird nach konsole.js geladen.

   - Aufgaben kommen aus dem Thema der geöffneten Lektion, Anzahl frei wählbar.
   - Jede Aufgabe zählt 3 BE (Bewertungseinheiten).
   - Zwei PDFs (A4): Testbogen und Lösungen. Beide tragen dieselbe Test-Nr.
   - PDF ohne Bibliothek: je Seite ein Graustufenbild mit 300 dpi,
     verlustfrei komprimiert (FlateDecode), sonst JPEG als Ersatz.
   - Knopf in den Lektionen ausblenden (z. B. auf Schülergeräten):
     in quadranten/verzeichnis.js  test: { knopf: false }
   ===================================================================== */
const TEST = {
  BE: 3, DPI: 300,
  PW: 595.28, PH: 841.89,          // A4 in pt
  RAND: 42, OBEN: 38, UNTEN: 34,   // Ränder in pt (42 pt ≈ 15 mm)
  RANG: {tf: 0, mc: 1, line: 2, order: 3, puzzle: 4, bug: 5, text: 6},
  NAMEN: {mc: 'Auswahl', tf: 'Wahr oder falsch', line: 'Zeile finden', order: 'Reihenfolge', puzzle: 'Zeilen ordnen', bug: 'Fehler finden', text: 'Erklären'},
  SANS: '"Helvetica Neue",Arial,"Liberation Sans",sans-serif',
  MONO: 'Consolas,"Liberation Mono","DejaVu Sans Mono",monospace',
  lek: null, auswahl: [], nr: 0, aus: {}, pdfT: null, pdfL: null,

  /* ---------- Auswahl der Aufgaben ---------- */
  alle(){ return POOL.filter(q => q.c === catOf(this.lek) && q.t !== 'abi'); },   // Abitur-Schnipsel (abitur.js) haben eigenes Material, nicht im Test-PDF
  pool(){ return this.alle().filter(q => this.aus[q.t] !== false); },
  mischen(q){
    // Reihenfolge der Antworten bzw. Schritte für das Blatt festlegen
    const n = q.t === 'mc' ? q.a.length : (q.t === 'order' || q.t === 'puzzle') ? q.a.length : 0;
    if(!n) return null;
    const id = [...Array(n).keys()];
    let p = shuffle(id);
    for(let i = 0; i < 6 && n > 1 && p.every((v, j) => v === j); i++) p = shuffle(id);
    return p;
  },
  eintrag(q){ return {q, perm: this.mischen(q)}; },
  sortieren(){ this.auswahl.sort((a, b) => (this.RANG[a.q.t] ?? 9) - (this.RANG[b.q.t] ?? 9)); },
  auslosen(){
    const n = this.anzahl(), gruppen = {};
    shuffle(this.pool()).forEach(q => (gruppen[q.t] = gruppen[q.t] || []).push(q));
    const arten = shuffle(Object.keys(gruppen)), wahl = [];
    // reihum aus den Formaten ziehen, damit der Test abwechslungsreich wird
    while(wahl.length < n && arten.some(t => gruppen[t].length)) arten.forEach(t => { if(wahl.length < n && gruppen[t].length) wahl.push(gruppen[t].shift()); });
    this.auswahl = wahl.map(q => this.eintrag(q));
    this.sortieren();
    this.nr = 1000 + Math.floor(Math.random() * 9000);
    this.liste();
  },
  tauschen(i){
    SND.tap();
    const drin = this.auswahl.map(e => e.q), frei = this.pool().filter(q => !drin.includes(q));
    if(!frei.length){ this.hinweis('Es gibt keine weiteren passenden Aufgaben zum Tauschen.'); return; }
    const gleich = frei.filter(q => q.t === this.auswahl[i].q.t);
    const neu = shuffle(gleich.length ? gleich : frei)[0];
    this.auswahl[i] = this.eintrag(neu);
    this.sortieren(); this.liste(); this.hinweis('');
  },
  anzahl(){ const max = this.pool().length; let n = parseInt($('tAnz').value, 10); if(!(n >= 1)) n = 1; return Math.min(n, max); },

  /* ---------- Bildschirm ---------- */
  oeffnen(){
    SND.tap();
    this.lek = lessonById(curLesson); if(!this.lek) return;
    this.aus = {};
    const alle = this.alle(), zahl = {};
    alle.forEach(q => zahl[q.t] = (zahl[q.t] || 0) + 1);
    $('tHead').textContent = 'Test · ' + this.lek.title;
    $('tTitel').value = 'Test: ' + this.lek.title;
    $('tFormate').innerHTML = Object.keys(zahl).sort((a, b) => this.RANG[a] - this.RANG[b]).map(t =>
      '<label class="ck"><input type="checkbox" data-t="' + esc(t) + '" checked><span>' + esc(this.NAMEN[t] || TYPES[t] || t) + ' · ' + zahl[t] + (zahl[t] === 1 ? ' Aufgabe' : ' Aufgaben') + '</span></label>').join('');
    $('tFormate').querySelectorAll('input').forEach(i => i.addEventListener('change', () => { this.aus[i.dataset.t] = i.checked; this.grenzen(); this.auslosen(); }));
    $('tAnz').value = Math.min(8, alle.length);
    this.grenzen(); this.auslosen();
    $('tForm').style.display = ''; $('tAnsicht').style.display = 'none'; this.hinweis('');
    show('scrTest');
  },
  grenzen(){
    const max = this.pool().length;
    $('tAnz').max = max;
    if(+$('tAnz').value > max) $('tAnz').value = max;
    $('tMax').textContent = 'von ' + max + ' passenden';
    $('tErstellen').disabled = !max;
  },
  liste(){
    const n = this.auswahl.length;
    $('tBE').textContent = n + (n === 1 ? ' Aufgabe' : ' Aufgaben') + ' · ' + n * this.BE + ' BE';
    $('tListe').innerHTML = this.auswahl.map((e, i) =>
      '<div class="tauf"><span class="tnr">' + (i + 1) + '</span><span class="ttx"><b>' + esc(this.NAMEN[e.q.t] || e.q.t) + '</b> ' + esc(this.frage(e.q)) + '</span><button class="mini" data-i="' + i + '">Tauschen</button></div>').join('') ||
      '<p class="muted">Keine Aufgaben ausgewählt.</p>';
    $('tListe').querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.tauschen(+b.dataset.i)));
  },
  hinweis(t){ $('tInfo').textContent = t; },

  /* ---------- Texte fürs Papier ---------- */
  frage(q){
    let s = String(q.q || '');
    if(q.t === 'puzzle'){ const p = (S.puzzleName || 'Puzzle') + ': '; if(s.startsWith(p)) s = s.slice(p.length); }
    if(q.t === 'bug') s = s.replace(/\s*Genau eine Zeile enthält einen Fehler\..*$/, '') + ' Genau eine Zeile enthält einen Fehler. Gib die fehlerhafte Zeile an und schreibe sie korrigiert auf.';
    s = s.replace(/^Klicke auf (die|eine) Zeile,/, 'Gib $1 Zeile an,').replace(/^Klicke auf (.*?)\.?$/, 'Markiere $1 und gib die Zeilennummer an.')
         .replace(/\bKlicke( auf)? /g, 'Markiere ').replace(/\bklicke( auf)? /g, 'markiere ');
    if(q.t === 'puzzle' && !/ordne|reihenfolge|baue/i.test(s)) s += ' Bringe die Zeilen in die richtige Reihenfolge.';
    return s;
  },
  istCode(s){
    if(S && S.material && S.material.art === 'text') return false;
    return /[();=<>]|getElement|style\.|^'|^\w+\(/.test(s) && s.length < 90 && !/ (wird|ist|der|die|das|ein|eine|und) /.test(s);
  },
  artMaterial(){ return (S.material && S.material.art) || 'code'; },
  buchstabe(i){ return String.fromCharCode(65 + i); },

  /* ---------- Zeichnen (Einheit: pt, Canvas mit 300 dpi skaliert) ---------- */
  seiteNeu(seiten){
    const k = this.DPI / 72, cv = document.createElement('canvas');
    cv.width = Math.round(this.PW * k); cv.height = Math.round(this.PH * k);
    const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.scale(k, k); x.textBaseline = 'alphabetic';
    seiten.push(cv);
    return x;
  },
  /* Zeichenkontext mit Hilfsfunktionen; trocken = nur messen */
  stift(x){
    const T = this;
    const f = (gr, art, dick) => (dick ? '600 ' : '') + gr + 'px ' + (art === 'mono' ? T.MONO : T.SANS);
    return {
      x, trocken: false,
      f,
      text(s, X, Y, font, farbe, al){ if(this.trocken) return; x.font = font; x.fillStyle = farbe || '#000'; x.textAlign = al || 'left'; x.fillText(s, X, Y); },
      breite(s, font){ x.font = font; return x.measureText(s).width; },
      umbruch(s, font, w){
        x.font = font; const aus = [];
        String(s).split('\n').forEach(abs => {
          let z = '';
          abs.split(/(\s+)/).forEach(teil => {
            if(!teil) return;
            const neu = z + teil;
            if(x.measureText(neu).width <= w || !z.trim()){
              if(x.measureText(neu).width > w && !/\s/.test(teil)){
                // sehr langes Wort: hart trennen
                let r = neu; while(x.measureText(r).width > w){ let i = r.length; while(i > 1 && x.measureText(r.slice(0, i)).width > w) i--; aus.push(r.slice(0, i)); r = r.slice(i); }
                z = r;
              } else z = neu;
            } else { aus.push(z.trimEnd()); z = /\s/.test(teil) ? '' : teil; }
          });
          aus.push(z.trimEnd());
        });
        return aus;
      },
      absatz(s, X, Y, w, font, lh, farbe){ const z = this.umbruch(s, font, w); z.forEach((t, i) => this.text(t, X, Y + i * lh, font, farbe)); return z.length * lh; },
      linie(x1, y1, x2, y2, farbe, dicke){ if(this.trocken) return; x.strokeStyle = farbe || '#000'; x.lineWidth = dicke || 0.6; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); },
      rahmen(X, Y, w, h, farbe, dicke, fuell){ if(this.trocken) return; if(fuell){ x.fillStyle = fuell; x.fillRect(X, Y, w, h); } if(farbe){ x.strokeStyle = farbe; x.lineWidth = dicke || 0.6; x.strokeRect(X, Y, w, h); } },
      kasten(X, Y, s){ this.rahmen(X, Y, s, s, '#000', 0.7); }
    };
  },

  /* Material (Rechnung, Text, Code) mit Zeilennummern; gibt Höhe zurück */
  material(P, code, X, Y, w, nummern){
    const art = this.artMaterial(), font = art === 'code' ? P.f(8.6, 'mono') : P.f(9.4), lh = 11.6, nb = nummern ? 16 : 0;
    const zeilen = String(code).split('\n');
    let y = Y + 4; const teile = [];
    zeilen.forEach((z, i) => {
      const ein = art === 'code' ? (z.match(/^ */)[0].length) : 0;
      const einr = Math.min(ein, 16) * P.breite(' ', font);
      const st = P.umbruch(z.slice(ein) || ' ', font, w - nb - 10 - einr);
      teile.push({i, st, einr});
    });
    const h = teile.reduce((s, t) => s + t.st.length * lh, 0) + 8;
    P.rahmen(X, Y, w, h, null, 0, '#f2f2f2');
    P.rahmen(X, Y, 2, h, null, 0, '#888');
    teile.forEach(t => {
      t.st.forEach((s, j) => {
        y += lh;
        if(j === 0 && nummern) P.text(String(t.i + 1), X + nb, y - 2.5, P.f(7.5), '#666', 'right');
        P.text(s, X + nb + 7 + t.einr + (j ? 10 : 0), y - 2.5, font, '#000');
      });
    });
    return h;
  },
  /* Schreiblinien */
  linien(P, X, Y, w, n, abst, lab){
    abst = abst || 19;
    const lw = lab ? P.breite(lab, P.f(8.6)) + 6 : 0;
    if(lab) P.text(lab, X, Y + abst - 3, P.f(8.6), '#444');
    for(let i = 1; i <= n; i++) P.linie(X + (i === 1 ? lw : 0), Y + i * abst, X + w, Y + i * abst, '#9a9a9a', 0.5);
    return n * abst + 3;
  },

  /* Eine Aufgabe auf dem Testbogen; gibt Höhe zurück */
  aufgabe(P, e, nr, Y, begr){
    const q = e.q, L = this.RAND, B = this.PW - 2 * this.RAND, NX = L, TX = L + 20, BEW = 46, TW = B - 20 - BEW - 6;
    const fn = P.f(10), lh = 13;
    let y = Y;
    // Nummer und BE-Kasten
    P.text(nr + '.', NX, y + 10, P.f(10.5, '', 1));
    P.rahmen(L + B - BEW, y, BEW, 15, '#000', 0.6);
    P.text('/ ' + this.BE + ' BE', L + B - 4, y + 10.6, P.f(7.6), '#333', 'right');
    y += P.absatz(this.frage(q), TX, y + 10, TW, fn, lh) + 2;
    if(q.t === 'puzzle' && q.out) y += P.absatz('Erwartete Ausgabe: ' + q.out, TX, y + 10, TW, P.f(9), 12, '#333');
    const MW = B - 20;
    const mat = (nummern) => { if(q.code){ y += 3; y += this.material(P, q.code, TX, y, MW, nummern) + 3; } };
    const begruendung = () => { if(!begr) return; y += this.linien(P, TX, y, MW, 2, 19, 'Begründung:'); };

    if(q.t === 'mc'){
      mat(false);
      const opt = e.perm.map(i => q.a[i]), code = opt.map(s => this.istCode(s));
      const of = i => code[i] ? P.f(8.8, 'mono') : P.f(9.6);
      const spalte = n => (MW - (n - 1) * 10) / n;
      const passt = n => opt.every((s, i) => P.breite(s, of(i)) <= spalte(n) - 24);
      const sp = opt.length % 2 === 0 && opt.length <= 4 && passt(4) && opt.length === 4 ? 4 : passt(2) ? 2 : 1;
      const sw = spalte(sp);
      y += 3;
      for(let r = 0; r < Math.ceil(opt.length / sp); r++){
        let hz = 0;
        for(let c = 0; c < sp; c++){
          const i = r * sp + c; if(i >= opt.length) break;
          const X = TX + c * (sw + 10);
          P.kasten(X, y + 3.5, 8);
          P.text(this.buchstabe(i), X + 12, y + 10.8, P.f(9.6, '', 1));
          const h = P.absatz(opt[i], X + 24, y + 10.8, sw - 24, of(i), 12);
          hz = Math.max(hz, h);
        }
        y += hz + 3;
      }
      begruendung();
    } else if(q.t === 'tf'){
      y += 3;
      P.kasten(TX, y + 3.5, 8); P.text('wahr', TX + 12, y + 10.8, P.f(9.6));
      P.kasten(TX + 70, y + 3.5, 8); P.text('falsch', TX + 82, y + 10.8, P.f(9.6));
      y += 15;
      begruendung();
    } else if(q.t === 'line'){
      mat(true);
      y += 2; P.text('Zeile:', TX, y + 11, P.f(9.6)); P.rahmen(TX + 32, y, 34, 15, '#000', 0.6); y += 18;
      begruendung();
    } else if(q.t === 'order' || q.t === 'puzzle'){
      mat(false);
      const code = q.t === 'puzzle' && this.artMaterial() === 'code';
      const font = code ? P.f(8.8, 'mono') : P.f(9.6);
      y += 2;
      e.perm.forEach((i, p) => {
        const s = q.t === 'puzzle' ? String(q.a[i]).trim() : q.a[i];
        P.text(this.buchstabe(p), TX + 2, y + 10.8, P.f(9.6, '', 1));
        y += P.absatz(s, TX + 16, y + 10.8, MW - 16, font, 12) + 1.5;
      });
      y += 4;
      P.text('Richtige Reihenfolge:', TX, y + 11, P.f(9.6));
      const bx = TX + P.breite('Richtige Reihenfolge:', P.f(9.6)) + 8;
      e.perm.forEach((_, p) => { const X = bx + p * 32; P.rahmen(X, y, 18, 15, '#000', 0.6); if(p < e.perm.length - 1) P.text('→', X + 25, y + 11, P.f(8.5), '#666', 'center'); });
      y += 18;
    } else if(q.t === 'bug'){
      mat(true);
      y += 2; P.text('Fehlerhafte Zeile:', TX, y + 11, P.f(9.6)); P.rahmen(TX + 88, y, 34, 15, '#000', 0.6); y += 17;
      y += this.linien(P, TX, y - 2, MW, 2, 19, 'Korrigierte Zeile:');
    } else if(q.t === 'text'){
      mat(false);
      const n = Math.max(3, Math.min(8, Math.round(String(q.model || '').length / 75) + 2));
      y += this.linien(P, TX, y, MW, n, 19);
    } else {
      mat(false);
      y += this.linien(P, TX, y, MW, 3, 19);
    }
    return y - Y;
  },

  /* Bewertungsblock am Ende des Testbogens */
  bewertung(P, Y, n){
    const L = this.RAND, B = this.PW - 2 * L;
    let y = Y;
    P.linie(L, y, L + B, y, '#000', 0.8); y += 13;
    P.text('Bewertung', L, y, P.f(10.5, '', 1)); y += 5;
    const kopf = 56, pro = Math.max(6, Math.min(n + 1, Math.floor((B - kopf) / 24))), zeilen = [];
    const zellen = [...Array(n).keys()].map(i => String(i + 1)).concat(['Σ']);
    for(let i = 0; i < zellen.length; i += pro) zeilen.push(zellen.slice(i, i + pro));
    const cw = (B - kopf) / pro, rh = 14;
    zeilen.forEach(z => {
      [['Aufgabe', c => c], ['max. BE', c => c === 'Σ' ? String(n * this.BE) : String(this.BE)], ['erreicht', () => '']].forEach((r, ri) => {
        P.rahmen(L, y, kopf, ri === 2 ? rh + 6 : rh, '#000', 0.5, ri === 0 ? '#eee' : null);
        P.text(r[0], L + 4, y + 10, P.f(8.2), '#222');
        z.forEach((c, ci) => {
          const X = L + kopf + ci * cw;
          P.rahmen(X, y, cw, ri === 2 ? rh + 6 : rh, '#000', 0.5, ri === 0 ? '#eee' : null);
          P.text(r[1](c), X + cw / 2, y + 10, P.f(8.2, '', ri === 0 || c === 'Σ'), '#222', 'center');
        });
        y += ri === 2 ? rh + 6 : rh;
      });
      y += 6;
    });
    y += 4;
    const feld = (X, w, lab, inhalt) => { P.rahmen(X, y, w, 27, '#000', 0.6); P.text(lab, X + 4, y + 8.5, P.f(7), '#555'); if(inhalt) P.text(inhalt, X + w - 6, y + 21, P.f(10), '#000', 'right'); };
    const w3 = (B - 16) / 3;
    feld(L, w3, 'GESAMT', 'von ' + n * this.BE + ' BE');
    feld(L + w3 + 8, w3, 'NOTE / NOTENPUNKTE');
    feld(L + 2 * (w3 + 8), w3, 'DATUM, KÜRZEL LEHRKRAFT');
    y += 27 + 22;
    const wU = B * 0.62;
    P.linie(L, y, L + wU, y, '#000', 0.6); P.linie(L + wU + 20, y, L + B, y, '#000', 0.6);
    P.text('Kenntnis genommen: Unterschrift einer/eines Erziehungsberechtigten', L, y + 10, P.f(7.6), '#444');
    P.text('Datum', L + wU + 20, y + 10, P.f(7.6), '#444');
    y += 14;
    return y - Y;
  },

  /* Seitenfuß und Kopf der Folgeseiten */
  rahmenSeiten(seiten, titel, loesung){
    seiten.forEach((cv, i) => {
      const x = cv.getContext('2d'), P = this.stift(x), L = this.RAND, R = this.PW - L, y = this.PH - 24;
      P.linie(L, y - 10, R, y - 10, '#bbb', 0.5);
      P.text(titel + ' · Test-Nr. ' + this.nr + (loesung ? ' · LÖSUNGEN' : ''), L, y, P.f(7.4), '#666');
      P.text('Seite ' + (i + 1) + ' von ' + seiten.length, R, y, P.f(7.4), '#666', 'right');
      if(i > 0 && !loesung){
        P.text('Name:', R - 190, this.OBEN + 2, P.f(8.4), '#444');
        P.linie(R - 165, this.OBEN + 4, R, this.OBEN + 4, '#000', 0.6);
      }
    });
  },
  kopfzeile(P, Y, rechts){
    const L = this.RAND, R = this.PW - L;
    const q = Konsole.quadranten.find(z => z.id === S.quadrant);
    const ober = [q && q.name, S.titel, S.stufe].filter(Boolean).join(' · ').toUpperCase();
    P.text(ober, L, Y, P.f(7.6, '', 1), '#555');
    P.text(rechts, R, Y, P.f(7.6, '', 1), '#555', 'right');
  },

  testbogen(){
    const seiten = [], L = this.RAND, B = this.PW - 2 * L, UNT = this.PH - this.UNTEN - 6;
    let x = this.seiteNeu(seiten), P = this.stift(x), y = this.OBEN;
    const titel = $('tTitel').value.trim() || 'Test', n = this.auswahl.length, begr = $('tBegr').checked;
    this.kopfzeile(P, y + 2, 'TEST-NR. ' + this.nr);
    y += 24; P.text(titel, L, y, P.f(16, '', 1));
    y += 10;
    const fx = [[L, B * 0.5, 'NAME'], [L + B * 0.5 + 6, B * 0.2, 'KLASSE / KURS'], [L + B * 0.7 + 12, B * 0.3 - 12, 'DATUM']];
    fx.forEach(f => { P.rahmen(f[0], y, f[1], 28, '#000', 0.7); P.text(f[2], f[0] + 4, y + 8.5, P.f(7), '#555'); });
    y += 28 + 14;
    const info = n + (n === 1 ? ' Aufgabe' : ' Aufgaben') + ' · je ' + this.BE + ' BE · insgesamt ' + n * this.BE + ' BE' + ($('tZeit').value.trim() ? ' · Bearbeitungszeit: ' + $('tZeit').value.trim() : '');
    P.text(info, L, y, P.f(9, '', 1), '#222');
    const hin = $('tHinweisText').value.trim();
    if(hin) y += P.absatz(hin, L, y + 12, B, P.f(9), 11.5, '#222');
    y += 8; P.linie(L, y, L + B, y, '#000', 0.8); y += 8;

    this.auswahl.forEach((e, i) => {
      P.trocken = true; const h = this.aufgabe(P, e, i + 1, 0, begr); P.trocken = false;
      if(y + h > UNT && y > this.OBEN + 40){ x = this.seiteNeu(seiten); P = this.stift(x); y = this.OBEN + 16; }
      this.aufgabe(P, e, i + 1, y, begr);
      y += h + 9;
    });
    P.trocken = true; const hb = this.bewertung(P, 0, n); P.trocken = false;
    if(y + hb > UNT){ x = this.seiteNeu(seiten); P = this.stift(x); y = this.OBEN + 16; }
    this.bewertung(P, y + 2, n);
    this.rahmenSeiten(seiten, titel, false);
    return seiten;
  },

  /* ---------- Lösungen ---------- */
  kurz(e){
    const q = e.q;
    if(q.t === 'mc') return this.buchstabe(e.perm.indexOf(q.k || 0));
    if(q.t === 'tf') return q.k === 0 ? 'wahr' : 'falsch';
    if(q.t === 'line') return 'Z. ' + q.k.map(k => k + 1).join(' / ');
    if(q.t === 'order' || q.t === 'puzzle') return q.a.map((_, i) => this.buchstabe(e.perm.indexOf(i))).join('');
    if(q.t === 'bug') return 'Z. ' + (q.k[0] + 1);
    return 'frei';
  },
  bewertungsHinweis(q, begr){
    if(q.t === 'mc' || q.t === 'tf' || q.t === 'line') return begr ? '1 BE richtige Antwort, 2 BE stimmige Begründung.' : '3 BE für die richtige Antwort.';
    if(q.t === 'order' || q.t === 'puzzle') return '3 BE bei vollständig richtiger Reihenfolge, 1 BE Abzug je falsch platziertem Schritt (mindestens 0 BE).';
    if(q.t === 'bug') return '1 BE fehlerhafte Zeile erkannt, 2 BE richtige Korrektur.';
    if(q.t === 'text'){ const c = (q.chk || []).length; return c === 3 ? 'Je erwarteter Punkt 1 BE.' : c ? '3 BE anteilig nach den ' + c + ' erwarteten Punkten.' : '3 BE nach Vollständigkeit und Richtigkeit.'; }
    return '';
  },
  loesung(P, e, nr, Y, begr){
    const q = e.q, L = this.RAND, B = this.PW - 2 * L, TX = L + 20, TW = B - 20;
    let y = Y;
    P.text(nr + '.', L, y + 10, P.f(10, '', 1));
    P.text((this.NAMEN[q.t] || q.t) + ' · ' + this.BE + ' BE', L + B, y + 10, P.f(7.6), '#666', 'right');
    y += P.absatz(this.frage(q), TX, y + 10, TW - 90, P.f(8.6), 11, '#555') + 2;
    const fett = P.f(9.6, '', 1), norm = P.f(9.4);
    const zeile = (s, font, farbe, ein) => { y += P.absatz(s, TX + (ein || 0), y + 10, TW - (ein || 0), font || norm, 12.2, farbe); };
    if(q.t === 'mc'){
      const p = e.perm.indexOf(q.k || 0);
      zeile(this.buchstabe(p) + ')  ' + q.a[q.k || 0], this.istCode(q.a[q.k || 0]) ? P.f(9, 'mono', 1) : fett);
    } else if(q.t === 'tf'){
      zeile('Die Aussage ist ' + (q.k === 0 ? 'wahr.' : 'falsch.'), fett);
    } else if(q.t === 'line'){
      const z = String(q.code).split('\n');
      zeile('Zeile ' + q.k.map(k => k + 1).join(' oder ') + ':  ' + q.k.map(k => (z[k] || '').trim()).join('  |  '), fett);
    } else if(q.t === 'order' || q.t === 'puzzle'){
      zeile('Reihenfolge: ' + q.a.map((_, i) => this.buchstabe(e.perm.indexOf(i))).join(' – '), fett);
      const code = q.t === 'puzzle' && this.artMaterial() === 'code';
      q.a.forEach((s, i) => zeile(this.buchstabe(e.perm.indexOf(i)) + '  ' + (q.t === 'puzzle' ? String(s).trim() : s), code ? P.f(8.4, 'mono') : P.f(8.8), '#222', 6));
      (q.alts || []).forEach(a => zeile('Ebenfalls richtig: ' + a.map(i => this.buchstabe(e.perm.indexOf(i))).join(' – '), P.f(9, '', 1)));
    } else if(q.t === 'bug'){
      const z = String(q.code).split('\n'), k = q.k[0];
      zeile('Fehler in Zeile ' + (k + 1) + ':  ' + (z[k] || '').trim(), fett);
      zeile('Richtig:  ' + q.a[q.kf || 0], this.istCode(q.a[q.kf || 0]) ? P.f(9, 'mono', 1) : fett);
    } else if(q.t === 'text'){
      zeile('Musterlösung: ' + (q.model || ''), P.f(9.4));
      if(q.chk && q.chk.length){ zeile('Erwartet:', P.f(9, '', 1)); q.chk.forEach(c => zeile('•  ' + c, P.f(9), '#222', 6)); }
    }
    if(q.e && q.t !== 'text') zeile(q.e, P.f(9), '#222');
    zeile('Bewertung: ' + this.bewertungsHinweis(q, begr), P.f(8, '', 0), '#555');
    return y - Y;
  },
  loesungen(){
    const seiten = [], L = this.RAND, B = this.PW - 2 * L, UNT = this.PH - this.UNTEN - 6;
    let x = this.seiteNeu(seiten), P = this.stift(x), y = this.OBEN;
    const titel = $('tTitel').value.trim() || 'Test', n = this.auswahl.length, begr = $('tBegr').checked;
    this.kopfzeile(P, y + 2, 'TEST-NR. ' + this.nr + ' · NUR FÜR LEHRKRÄFTE');
    y += 24; P.text('Lösungen · ' + titel, L, y, P.f(16, '', 1));
    y += 16; P.text(n + (n === 1 ? ' Aufgabe' : ' Aufgaben') + ' · ' + n * this.BE + ' BE · erstellt am ' + new Date().toLocaleDateString('de-DE') + ' mit der Trainingskonsole (' + VERSION + ')', L, y, P.f(8.6), '#444');
    y += 12;
    // Kurzübersicht für die schnelle Korrektur
    const sp = Math.min(n, 8), cw = B / sp, rh = 16;
    for(let i = 0; i < n; i++){
      const r = Math.floor(i / sp), c = i % sp, X = L + c * cw, Y = y + r * rh;
      P.rahmen(X, Y, cw, rh, '#000', 0.5);
      P.text((i + 1) + '.', X + 4, Y + 11.2, P.f(8, '', 1), '#555');
      const k = this.kurz(this.auswahl[i]); let gr = 9.4;
      while(gr > 6 && P.breite(k, P.f(gr, '', 1)) > cw - 24) gr -= 0.4;
      P.text(k, X + cw - 5, Y + 11.4, P.f(gr, '', 1), '#000', 'right');
    }
    y += Math.ceil(n / sp) * rh + 10;
    P.linie(L, y, L + B, y, '#000', 0.8); y += 6;
    this.auswahl.forEach((e, i) => {
      P.trocken = true; const h = this.loesung(P, e, i + 1, 0, begr); P.trocken = false;
      if(y + h > UNT && y > this.OBEN + 40){ x = this.seiteNeu(seiten); P = this.stift(x); y = this.OBEN; }
      this.loesung(P, e, i + 1, y, begr);
      y += h + 6;
      if(i < n - 1) P.linie(L + 20, y - 2, L + B, y - 2, '#ddd', 0.5);
      y += 4;
    });
    this.rahmenSeiten(seiten, titel, true);
    return seiten;
  },

  /* ---------- PDF ohne Bibliothek ---------- */
  async bild(cv){
    const w = cv.width, h = cv.height;
    if(typeof CompressionStream === 'function'){
      try{
        const d = cv.getContext('2d').getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
        for(let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        const z = new Uint8Array(await new Response(new Blob([g]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
        return {kopf: '/Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode', daten: z};
      }catch(e){}
    }
    const jpg = Uint8Array.from(atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]), c => c.charCodeAt(0));
    return {kopf: '/Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', daten: jpg};
  },
  async pdf(seiten, titel){
    const enc = new TextEncoder(), teile = [], offs = [];
    let pos = 0;
    const raus = b => { if(typeof b === 'string') b = enc.encode(b); teile.push(b); pos += b.length; };
    const hex = s => { let h = 'FEFF'; for(let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase(); return '<' + h + '>'; };
    const obj = (n, kopf, strom) => { offs[n] = pos; raus(n + ' 0 obj\n' + kopf + '\n'); if(strom){ raus('stream\n'); raus(strom); raus('\nendstream\n'); } raus('endobj\n'); };
    const n = seiten.length, PW = this.PW, PH = this.PH;
    raus('%PDF-1.4\n'); raus(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const kids = []; for(let i = 0; i < n; i++) kids.push((4 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
    obj(3, '<< /Title ' + hex(titel) + ' /Creator (Trainingskonsole ' + VERSION + ') /Producer (Trainingskonsole) >>');
    for(let i = 0; i < n; i++){
      const s = 4 + i * 3, b = await this.bild(seiten[i]);
      const inhalt = enc.encode('q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q');
      obj(s, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 ' + (s + 2) + ' 0 R >> >> /Contents ' + (s + 1) + ' 0 R >>');
      obj(s + 1, '<< /Length ' + inhalt.length + ' >>', inhalt);
      obj(s + 2, '<< /Type /XObject /Subtype /Image ' + b.kopf + ' /Length ' + b.daten.length + ' >>', b.daten);
    }
    const anzahl = 4 + n * 3, xref = pos;
    let xr = 'xref\n0 ' + anzahl + '\n0000000000 65535 f \n';
    for(let i = 1; i < anzahl; i++) xr += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    raus(xr + 'trailer\n<< /Size ' + anzahl + ' /Root 1 0 R /Info 3 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(teile, {type: 'application/pdf'});
  },

  /* ---------- Erstellen und Ausgabe ---------- */
  async erstellen(){
    if($('tErstellen').disabled || !this.auswahl.length) return;
    SND.tap();
    $('tErstellen').disabled = true; this.hinweis('PDFs werden erstellt …');
    await new Promise(r => setTimeout(r, 30));
    try{
      const titel = $('tTitel').value.trim() || 'Test';
      const sT = this.testbogen(), sL = this.loesungen();
      this.pdfT = await this.pdf(sT, titel);
      this.pdfL = await this.pdf(sL, 'Lösungen · ' + titel);
      const box = $('tBlatt'); box.innerHTML = '';
      const vorschau = (seiten, was) => seiten.forEach((cv, i) => {
        const k = document.createElement('canvas'); k.width = 900; k.height = Math.round(900 * cv.height / cv.width);
        k.getContext('2d').drawImage(cv, 0, 0, k.width, k.height);
        const f = document.createElement('figure'); f.innerHTML = '<figcaption>' + was + ' · Seite ' + (i + 1) + ' von ' + seiten.length + '</figcaption>';
        const img = new Image(); img.alt = was + ' Seite ' + (i + 1); img.src = k.toDataURL('image/jpeg', 0.85); f.prepend(img); box.appendChild(f);
      });
      vorschau(sT, 'Testbogen'); vorschau(sL, 'Lösungen');
      $('tForm').style.display = 'none'; $('tAnsicht').style.display = '';
      this.hinweis('Testbogen: ' + sT.length + (sT.length === 1 ? ' Seite' : ' Seiten') + ' (' + Math.round(this.pdfT.size / 1024) + ' KB) · Lösungen: ' + sL.length + (sL.length === 1 ? ' Seite' : ' Seiten') + ' (' + Math.round(this.pdfL.size / 1024) + ' KB) · Test-Nr. ' + this.nr);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }catch(err){ this.hinweis('Fehler beim Erstellen: ' + err.message); }
    $('tErstellen').disabled = false;
  },
  dateiname(loes){
    const t = ($('tTitel').value.trim() || 'Test').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'Test';
    return t + '_' + this.nr + (loes ? '_Loesungen' : '') + '.pdf';
  },
  laden(loes){
    SND.tap();
    const blob = loes ? this.pdfL : this.pdfT; if(!blob) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = this.dateiname(loes);
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.hinweis('Gespeichert als ' + a.download + ' im Download-Ordner.');
  },
  init(){
    // Sichtbarkeit des Knopfs regelt openLesson() in konsole.js (verzeichnis.js: test.knopf)
    $('lesTest').addEventListener('click', () => this.oeffnen());
    $('tAnz').addEventListener('change', () => { this.grenzen(); this.auslosen(); });
    $('tNeu').addEventListener('click', () => { SND.tap(); this.auslosen(); this.hinweis('Neu ausgelost · Test-Nr. ' + this.nr); });
    $('tErstellen').addEventListener('click', () => this.erstellen());
    $('tLadenT').addEventListener('click', () => this.laden(false));
    $('tLadenL').addEventListener('click', () => this.laden(true));
    $('tAendern').addEventListener('click', () => { SND.tap(); $('tForm').style.display = ''; $('tAnsicht').style.display = 'none'; this.hinweis(''); });
    const zurueck = () => { SND.tap(); show('scrLesson'); };
    $('tZurueck').addEventListener('click', zurueck);
    $('tZurueck2').addEventListener('click', zurueck);
  }
};
document.addEventListener('DOMContentLoaded', () => TEST.init());
