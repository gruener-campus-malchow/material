/* =====================================================================
   AUFGABENTYP „abi“ – Abitur-Schnipsel
   Ein Schnipsel ist ein sinnvoller Ausschnitt einer Abiturklausur mit eigenem
   Material und einer oder mehreren Teilaufgaben (BE, AFB, Operator,
   Erwartungshorizont). Die Quelle ist immer sichtbar.
   Format: siehe ANLEITUNG.md, Abschnitt „Abitur-Schnipsel“.
   Benutzt aus konsole.js: $, esc, G, S, SND, finish, isDuel.
   ===================================================================== */
'use strict';
const ABI = {
  TERMIN: { HT: 'Haupttermin', NT: 'Nachschreibtermin', Pool: 'Aufgabenpool' },
  KURS: { GK: 'Grundkurs', LK: 'Leistungskurs' },

  quelleText(qu){
    if(!qu) return '';
    const t = [];
    t.push((qu.termin === 'Pool' ? 'Abiturpool' : 'Abitur') + (qu.land ? ' ' + qu.land : '') + (qu.jahr ? ' ' + qu.jahr : ''));
    if(qu.fach || qu.kurs) t.push([qu.fach || 'Physik', this.KURS[qu.kurs] || qu.kurs].filter(Boolean).join(' '));
    if(qu.niveau) t.push('Niveau ' + qu.niveau);
    if(qu.termin) t.push(this.TERMIN[qu.termin] || qu.termin);
    if(qu.herausgeber) t.push(qu.herausgeber);
    if(qu.dokument) t.push(qu.dokument);
    if(qu.aufgabe) t.push('Aufgabe ' + qu.aufgabe);
    if(qu.seite) t.push('S. ' + qu.seite);
    return t.join(' · ');
  },
  quelleHTML(qu){
    if(!qu) return '<div class="quelle fehlt">Quelle fehlt</div>';
    const url = qu.url && /^https?:\/\//.test(qu.url) ? ' · <a href="' + esc(qu.url) + '" target="_blank" rel="noopener">Original</a>' : '';
    return '<div class="quelle" title="Quelle der Aufgabe"><span>Quelle</span>' + esc(this.quelleText(qu)) + url + '</div>';
  },

  /* Material: text (HTML), bild (data:/medien:), tabelle {head, rows}, diagramm {x, y, reihen} */
  materialHTML(m){
    const titel = m.titel ? '<h4>' + esc(m.titel) + '</h4>' : '';
    const typ = m.typ || m.art;
    let inhalt = '';
    if(typ === 'bild') inhalt = '<figure class="abb"><img src="' + esc(m.inhalt || m.src || '') + '" alt="' + esc(m.alt || m.bildunterschrift || m.titel || 'Abbildung') + '" loading="lazy">' +
      (m.bildunterschrift ? '<figcaption>' + m.bildunterschrift + '</figcaption>' : '') + '</figure>';
    else if(typ === 'tabelle'){
      const t = m.inhalt || {};
      inhalt = '<div class="scroll"><table class="trace mtab">' + (t.head ? '<tr>' + t.head.map(h => '<th>' + h + '</th>').join('') + '</tr>' : '') +
        (t.rows || []).map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>' +
        (m.bildunterschrift ? '<p class="muted sm">' + m.bildunterschrift + '</p>' : '');
    }
    else if(typ === 'diagramm') inhalt = this.diagramm(m.inhalt || {}) + (m.bildunterschrift ? '<p class="muted sm">' + m.bildunterschrift + '</p>' : '');
    else inhalt = '<div class="mtext">' + (m.inhalt || '') + '</div>';
    return '<div class="mat">' + titel + inhalt + '</div>';
  },

  /* einfaches Diagramm als SVG: {x:'U in V', y:'I in mA', reihen:[{name, punkte:[[x,y],…], linie:true}]} */
  diagramm(d){
    const R = (d.reihen || []).filter(r => r.punkte && r.punkte.length);
    if(!R.length) return '';
    const all = R.flatMap(r => r.punkte);
    const nice = (lo, hi) => { if(lo === hi){ lo -= 1; hi += 1; } const st = Math.pow(10, Math.floor(Math.log10((hi - lo) / 5))); const f = [1, 2, 5, 10].find(f => (hi - lo) / (st * f) <= 6) * st;
      return { lo: Math.floor(lo / f) * f, hi: Math.ceil(hi / f) * f, st: f }; };
    const xs = nice(Math.min(0, ...all.map(p => p[0])), Math.max(...all.map(p => p[0])));
    const ys = nice(Math.min(0, ...all.map(p => p[1])), Math.max(...all.map(p => p[1])));
    const W = 520, H = 310, L = 58, B = 44, T = 30, Rr = 16;
    const px = x => L + (x - xs.lo) / (xs.hi - xs.lo) * (W - L - Rr), py = y => H - B - (y - ys.lo) / (ys.hi - ys.lo) * (H - B - T);
    const fmt = v => String(+v.toPrecision(6)).replace('.', ',');
    let s = '<svg class="diag" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc((d.y || '') + ' über ' + (d.x || '')) + '">';
    for(let x = xs.lo; x <= xs.hi + xs.st / 2; x += xs.st) s += '<line x1="' + px(x) + '" x2="' + px(x) + '" y1="' + T + '" y2="' + (H - B) + '" class="g"/><text x="' + px(x) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + fmt(x) + '</text>';
    for(let y = ys.lo; y <= ys.hi + ys.st / 2; y += ys.st) s += '<line y1="' + py(y) + '" y2="' + py(y) + '" x1="' + L + '" x2="' + (W - Rr) + '" class="g"/><text x="' + (L - 6) + '" y="' + (py(y) + 4) + '" text-anchor="end">' + fmt(y) + '</text>';
    s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" class="a"/><line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (H - B) + '" class="a"/>';
    s += '<text x="' + (W - Rr) + '" y="' + (H - 6) + '" text-anchor="end" class="l">' + esc(d.x || '') + '</text><text x="' + 4 + '" y="14" class="l">' + esc(d.y || '') + '</text>';
    const farben = ['var(--o)', 'var(--t)', 'var(--g)', 'var(--l)'];
    R.forEach((r, i) => {
      const f = r.farbe || farben[i % farben.length];
      if(r.linie) s += '<polyline fill="none" stroke="' + f + '" stroke-width="2" points="' + r.punkte.map(p => px(p[0]) + ',' + py(p[1])).join(' ') + '"/>';
      if(r.linie !== 'nur') r.punkte.forEach(p => s += '<circle cx="' + px(p[0]) + '" cy="' + py(p[1]) + '" r="3.5" fill="' + f + '"/>');
    });
    s += '</svg>';
    if(R.length > 1 || R[0].name) s += '<p class="muted sm">' + R.map((r, i) => '<span style="color:' + (r.farbe || farben[i % farben.length]) + '">●</span> ' + esc(r.name || 'Reihe ' + (i + 1))).join(' &nbsp; ') + '</p>';
    return '<div class="scroll">' + s + '</div>';
  },

  badge(t){
    return '<span class="tabadge">' + (t.be ? '<b>' + t.be + ' BE</b>' : '') + (t.afb ? '<i>AFB ' + esc(t.afb) + '</i>' : '') + '</span>';
  },

  render(body, q){
    G.abi = { offen: true };
    $('qText').textContent = q.titel || 'Abitur-Schnipsel';
    $('qType').textContent = 'Abituraufgabe · ' + q.be + ' BE';
    const extra = (S && S.operatoren) || null;
    let h = this.quelleHTML(q.quelle);
    if(q.kontext) h += '<div class="kontext">' + q.kontext + '</div>';
    if(q.material && q.material.length) h += '<div class="mats">' + q.material.map(m => this.materialHTML(m)).join('') + '</div>';
    h += '<ol class="teilauf">' + q.teilaufgaben.map((t, i) =>
      '<li><div class="tahead"><span class="tanr">' + esc(t.nr || String.fromCharCode(97 + i)) + '</span><div class="tatext">' + t.text + '</div>' + this.badge(t) + '</div>' +
      '<textarea class="abiAns" data-i="' + i + '" rows="3" placeholder="Deine Lösung (oder auf Papier rechnen und hier Stichpunkte notieren) …"></textarea>' +
      '<div class="taeval" id="taEval' + i + '"></div></li>').join('') + '</ol>';
    h += '<div class="row"><button class="pill b" id="btnAbiShow">Erwartungshorizont zeigen</button><button class="pill l" id="btnAbiDunno">Weiß ich nicht</button>' +
      '<span class="muted" id="abiHint">Bearbeite die Teilaufgaben, gern auf Papier. Dann vergleiche mit dem Erwartungshorizont.</span></div><div id="abiRate"></div>';
    body.innerHTML = h;
    if(window.Operatoren) Operatoren.markieren(body, extra);
    $('btnAbiShow').addEventListener('click', () => this.zeigen(false));
    $('btnAbiDunno').addEventListener('click', () => { this.zeigen(true); finish(false, '(keine Antwort)', '0 von ' + q.be + ' BE.', false, 0); });
  },

  zeitAbgelaufen(){
    this.zeigen(false);
    $('abiHint').textContent = 'Zeit abgelaufen – bewerte jetzt, was du bis hierher gelöst hast.';
  },

  zeigen(skip){
    if(G.revealed) return;
    G.revealed = true;
    const q = G.qs[G.i];
    SND.tap();
    document.querySelectorAll('.abiAns').forEach(t => t.readOnly = true);
    $('btnAbiShow').style.display = 'none'; $('btnAbiDunno').style.display = 'none'; $('abiHint').textContent = '';
    const wer = isDuel() ? 'Die Gegenseite vergibt' : 'Vergib dir ehrlich';
    q.teilaufgaben.forEach((t, i) => {
      const ev = $('taEval' + i);
      let h = '<div class="model"><h3>Erwartungshorizont' + (t.be ? ' · ' + t.be + ' BE' : '') + '</h3><div>' + (t.erwartung || '<i>nicht angegeben</i>') + '</div></div>';
      if(!skip){
        if(t.kriterien && t.kriterien.length) h += '<div class="chk"><h3>' + wer + ' die BE: Was enthält die Lösung?</h3>' + t.kriterien.map((k, j) =>
          '<label class="ck"><input type="checkbox" data-ta="' + i + '" data-be="' + (+k.be || 1) + '"><span>' + k.text + ' <b>(' + (+k.be || 1) + ' BE)</b></span></label>').join('') + '</div>';
        else h += '<div class="chk"><h3>' + wer + ' die BE für diese Teilaufgabe</h3><div class="besel" data-ta="' + i + '">' +
          Array.from({ length: (+t.be || 1) + 1 }, (_, n) => '<button class="mini" data-n="' + n + '">' + n + '</button>').join('') + '</div></div>';
      }
      ev.innerHTML = h;
      if(window.Operatoren) Operatoren.markieren(ev, (S && S.operatoren) || null);
    });
    if(skip) return;
    document.querySelectorAll('.besel').forEach(b => b.addEventListener('click', e => {
      const n = e.target.dataset.n; if(n == null) return;
      b.dataset.wert = n; b.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x.dataset.n === n));
    }));
    $('abiRate').innerHTML = '<button class="pill" id="btnAbiRate">Bewertung übernehmen</button>';
    $('btnAbiRate').addEventListener('click', () => {
      let got = 0;
      document.querySelectorAll('#qBody input[data-be]:checked').forEach(c => got += +c.dataset.be);
      document.querySelectorAll('.besel').forEach(b => got += +(b.dataset.wert || 0));
      const max = q.be || 1;
      got = Math.min(got, max);
      document.querySelectorAll('#qBody input[data-be], .besel button').forEach(x => x.disabled = true);
      $('btnAbiRate').style.display = 'none';
      const antw = [...document.querySelectorAll('.abiAns')].map((t, i) => t.value.trim() ? (q.teilaufgaben[i].nr || i + 1) + ') ' + t.value.trim() : '').filter(Boolean).join(' | ');
      finish(got >= Math.ceil(max * 2 / 3), antw.slice(0, 300) || '(auf Papier)', got + ' von ' + max + ' BE erreicht.', false, got / max);
    });
  }
};
window.ABI = ABI;
