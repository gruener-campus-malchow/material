/* =====================================================================
   TRAININGSKONSOLE – Logik der Konsole (fachunabhängig)
   Inhalte liegen in quadranten/<fach>/<sektor>.js, das Verzeichnis in
   quadranten/verzeichnis.js. Diese Datei muss für neue Inhalte nicht geändert werden.
   ===================================================================== */
'use strict';
/* =====================================================================
   SPIEL-LOGIK
   ===================================================================== */
const VERSION = 'TK-1.3';                 // Version der Konsole (Sektoren haben eigene Versionen)
const BASE_TYPES = {mc:'Auswahl', tf:'Wahr oder falsch', order:'Reihenfolge', line:'Zeile finden', puzzle:'Puzzle', bug:'Fehler finden', text:'Erklären', abi:'Abituraufgabe'};
const PAL = {o:'var(--o)', p:'var(--p)', l:'var(--l)', b:'var(--b)', t:'var(--t)', r:'var(--r)', y:'var(--y)', g:'var(--g)'};
const PAL_KEYS = Object.keys(PAL);

/* Aktueller Sektor – wird von useSector() gesetzt */
let S = null, POOL = [], LESSONS = [], CATS = {}, CATCOL = {}, COMP = {}, COMP_T = {}, NEWTYPES = [], TYPES = Object.assign({}, BASE_TYPES);

/* =====================================================================
   REGISTRY: Quadranten (Fächer) und Sektoren (Inhaltspakete)
   ===================================================================== */
const Konsole = {
  quadranten: [], sektoren: {}, fehler: [], _letzter: null, pakete: {}, paketDateien: [], rundeHooks: [],
  verzeichnis(v){ (v.quadranten || []).forEach(q => this.quadrant(q)); if(v.zertifikat) this.zertifikat = v.zertifikat; if(v.test) this.test = v.test;
    if(v.pakete) v.pakete.forEach(p => { if(!this.paketDateien.includes(p)) this.paketDateien.push(p); }); if(v.fehler) this.fehlerMeldung = v.fehler; if(v.export) this.export = v.export; if(v.scorm) this.scorm = v.scorm; if(v.start) this.start = v.start; if(v.zeitdruck === false) this.zeitdruck = false; if(v.material) this.material = Object.assign(this.material || {}, v.material); },
  /* Quadranten-Paket (pakete.js prüft und bereinigt es vorher; Konsole.paket aus .lkq.js-Dateien geht über Pakete.registrieren) */
  paket(p){ if(window.Pakete) window.Pakete.registrieren(p, 'datei'); else this.fehler.push('Ein Paket konnte nicht geladen werden (pakete.js fehlt).'); },
  quadrant(q){
    let ex = this.quadranten.find(x => x.id === q.id);
    if(!ex){ ex = {id:q.id, name:q.name || q.id.charAt(0).toUpperCase() + q.id.slice(1), farbe:q.farbe, beschreibung:q.beschreibung || '', sektoren:[]}; this.quadranten.push(ex); }
    else { if(q.name) ex.name = q.name; if(q.farbe) ex.farbe = q.farbe; if(q.beschreibung) ex.beschreibung = q.beschreibung; }
    (q.sektoren || []).forEach(p => { if(!ex.sektoren.includes(p)) ex.sektoren.push(p); });
    return ex;
  },
  sektor(def){
    if(!def || !def.id){ this.fehler.push('Ein Sektor hat keine id.'); return; }
    const A = this.baukasten(def);
    try{ if(typeof def.aufgaben === 'function') def.aufgaben(A); else if(Array.isArray(def.aufgaben)) def.aufgaben.forEach(q => A.add(q)); }
    catch(e){ this.fehler.push('Sektor „' + def.id + '“: Fehler in den Aufgaben – ' + e.message); }
    def.pool = A.liste;
    // stabile Aufgaben-ID (uid) für Fehlermeldungen und Exporte: eigene id oder Prüfsumme aus dem Inhalt
    def.pool.forEach((q, i) => { q.uid = (typeof q.id === 'string' && q.id) ? q.id : 'h' + pruefsumme([q.t, q.c, q.q, q.code || ''].join('|')); q.id = i; if(q.t === 'abi') abiVorbereiten(q); });
    def.lektionen = def.lektionen || [];
    def.themen = def.themen || {};
    this.sektoren[def.id] = def;
    this._letzter = def.id;
  },
  /* Hilfsfunktionen zum Schreiben von Aufgaben (deutsche und kurze Namen) */
  baukasten(def){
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
      pz(c, task, code, e, out, alts){ return A.add({c, t:'puzzle', q:(def.puzzleName || 'Puzzle') + ': ' + task, a: code.split('\n'), e, out, alts}); },
      bg(c, goal, code, k, fixes, e, want){ return A.add({c, t:'bug', q:'Ziel: ' + goal + ' Genau eine Zeile enthält einen Fehler. Klicke zuerst auf die fehlerhafte Zeile und wähle dann die richtige Korrektur.', code, k:[k], a: fixes, kf:0, e, want}); },
      tx(c, q, code, model, chk){ return A.add({c, t:'text', q, code, model, chk, e: model}); },
      abi(c, o){ return A.add(Object.assign({c, t:'abi'}, o)); }
    };
    Object.assign(A, {auswahl:A.mc, wahrFalsch:A.tf, zeileFinden:A.ln, reihenfolge:A.od, puzzle:A.pz, fehlerFinden:A.bg, erklaeren:A.tx, abitur:A.abi});
    return A;
  }
};
window.Konsole = Konsole;
/* FNV-1a, 8 Hex-Zeichen – stabile Kurz-ID für Aufgaben ohne eigene id */
function pruefsumme(str){ let h = 0x811c9dc5; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }
/* Abitur-Schnipsel: Klartext für Auswertung, Zertifikat und Rückblick */
function abiVorbereiten(q){
  const txt = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  q.teilaufgaben = q.teilaufgaben || [];
  q.be = q.teilaufgaben.reduce((s, t) => s + (+t.be || 0), 0);
  q.q = (q.titel ? q.titel + ': ' : '') + q.teilaufgaben.map(t => (t.nr ? t.nr + ') ' : '') + txt(t.text)).join(' ');
  q.e = q.e || '';
}

function farbe(f, i){ if(!f) return PAL[PAL_KEYS[i % PAL_KEYS.length]]; return PAL[f] || f; }
function useSector(def){
  S = def;
  POOL = def.pool; LESSONS = def.lektionen;
  CATS = {}; CATCOL = {};
  Object.keys(def.themen).forEach((id, i) => { const t = def.themen[id]; CATS[id] = typeof t === 'string' ? t : t.name; CATCOL[id] = farbe(t.farbe, i); });
  POOL.forEach(q => { if(!CATS[q.c]){ CATS[q.c] = q.c; CATCOL[q.c] = farbe(null, Object.keys(CATS).length); } });
  const m = def.mission || {};
  COMP_T = Object.assign({}, m.formate || {});
  Object.keys(COMP_T).forEach(t => { if(!POOL.some(q => q.t === t)) delete COMP_T[t]; });
  NEWTYPES = Object.keys(COMP_T);
  COMP = Object.assign({}, m.themen || Object.fromEntries(Object.keys(CATS).map(c => [c, 1])));
  TYPES = Object.assign({}, BASE_TYPES, {puzzle: def.puzzleName || 'Puzzle'});
  store('tk_letzter', def.id);
}
function K(k){ return (S.speicher || ('tk_' + S.id)) + '_' + k; }   // Speicherschlüssel pro Sektor
function missionSize(){ return Object.values(COMP).reduce((a, b) => a + b, 0) + Object.values(COMP_T).reduce((a, b) => a + b, 0); }

const SHIELDS = 3;
const $ = id => document.getElementById(id);

function shuffle(arr){ const a = arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function store(k, v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); }catch(e){ return null; } }
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function codeBreaks(s){
  return esc(s).replace(/\.(?=[A-Za-z_])/g, '.<wbr>').replace(/\((?=\S)/g, '(<wbr>').replace(/,(?=\S)/g, ',<wbr>');
}
function fmtAnswer(s){
  if(S && S.material && S.material.art === 'text') return esc(s);
  const isCode = /[();=<>]|getElement|style\.|^'|^\w+\(/.test(s) && s.length < 90 && !/ (wird|ist|der|die|das|ein|eine|und) /.test(s);
  return isCode ? '<code>' + codeBreaks(s) + '</code>' : esc(s);
}
function fmtNum(n){ n = Math.floor(n); return n >= 1e6 ? (n/1e6).toFixed(2).replace('.', ',') + ' Mio.' : n.toLocaleString('de-DE'); }

/* Code mit Zeilennummern und sauberem Umbruch darstellen */
function renderCode(box, code, onPick, art){
  art = art || (S && S.material && S.material.art) || 'code';
  const pre = document.createElement('pre'); pre.className = 'code' + (onPick ? ' pick' : '') + (art === 'text' ? ' mat' : '');
  code.split('\n').forEach((ln, idx) => {
    const s = document.createElement('span'); s.className = 'ln';
    const ind = ln.match(/^ */)[0].length;
    let body = art === 'text' ? esc(ln.slice(ind)) : codeBreaks(ln.slice(ind)).replace(/(\/\/.*)$/, '<span class="cm">$1</span>');
    s.innerHTML = '<span class="nr">' + (idx+1) + '</span><span class="cx" style="padding-left:' + (ind+4) + 'ch;text-indent:-4ch">' + (body || '&nbsp;') + '</span>';
    if(onPick) s.addEventListener('click', () => onPick(idx, s));
    pre.appendChild(s);
  });
  box.appendChild(pre);
  return pre;
}

/* ---------- Ton ---------- */
let actx = null, soundOn = store('tk_sound') !== false;
function beep(seq, vol){
  if(!soundOn) return;
  try{
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    seq.forEach(([f, d, type]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t+d);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+d+0.02); t += d*0.85;
    });
  }catch(e){}
}
const SND = {
  tap:  () => beep([[1320,.06],[990,.06]]),
  ok:   () => beep([[880,.09],[1175,.09],[1568,.16]]),
  bad:  () => beep([[220,.22,'square'],[165,.3,'square']]),
  tick: () => beep([[1760,.03]]),
  end:  () => beep([[660,.12],[880,.12],[1100,.12],[1320,.3]]),
  joker:() => beep([[600,.06],[900,.06],[1200,.06],[1500,.1]]),
  turn: () => beep([[520,.08],[780,.12]]),
  scan: () => beep([[1600,.04],[2400,.07]], .07),
  gem:  () => beep([[1318,.06],[1760,.06],[2093,.06],[2637,.12]], .09),
  miss: () => beep([[140,.08,'triangle']], .1),
  empty:() => beep([[90,.05,'square']], .06),
  load: () => beep([[400,.05],[600,.05],[900,.08]], .07)
};

/* =====================================================================
   SPIELZUSTAND
   ===================================================================== */
let mode = 'training';
let G = null;
let curLesson = null;
const P = () => G.players[G.turn];
const isDuel = () => G && G.mode === 'duell';

function pickFrom(list, n, seen){
  list = shuffle(list);
  list.sort((a,b) => (seen.includes(a.id)?1:0) - (seen.includes(b.id)?1:0));   // Ungesehene zuerst
  return list.slice(0, n);
}
function pickRound(opts){
  const seen = store(K('seen')) || [];
  let chosen = [];
  if(opts.cat) chosen = pickFrom(POOL.filter(q => q.c === opts.cat), opts.n, seen);
  else {
    Object.keys(COMP_T).forEach(t => chosen.push(...pickFrom(POOL.filter(q => q.t === t), COMP_T[t], seen)));
    Object.keys(COMP).forEach(c => chosen.push(...pickFrom(POOL.filter(q => q.c === c && !NEWTYPES.includes(q.t)), COMP[c], seen)));
    if(opts.n) chosen = shuffle(chosen).slice(0, opts.n);
  }
  const ids = chosen.map(q => q.id);
  store(K('seen'), seen.filter(id => !ids.includes(id)).concat(ids).slice(-Math.max(60, Math.floor(POOL.length * 0.65))));
  return shuffle(chosen);
}
function newPlayer(name, fifty){ return {name, score:0, streak:0, best:0, right:0, fifty, tstop:1, shields:SHIELDS}; }

/* opts: {cat, n, lesson, from}  – ohne opts: normale Mission bzw. Duell */
function startGame(opts){
  opts = opts || {};
  SND.tap();
  const m = opts.cat ? 'einsatz' : mode;   // Lektionstests laufen mit Zeitdruck wie ein Einsatz
  let players;
  if(m === 'duell'){
    const a = ($('nameA').value.trim() || 'Spieler A').slice(0, 18), b = ($('nameB').value.trim() || 'Spieler B').slice(0, 18);
    store('tk_names', [a, b]);
    players = [newPlayer(a, 1), newPlayer(b, 1)];
    opts = Object.assign({n: 12}, opts);
  } else players = [newPlayer('', 2)];
  G = { opts, mode: m, qs: pickRound(opts), i: 0, turn: 0, players, log: [], answered: false, timer: null, tLeft: 0, tMax: 0, paused: false, orderSel: [], start: Date.now(), ohneZeit: !!(window.OPT && OPT.ohneZeit()) };
  show('scrQ');
  renderQ();
}

function show(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  window.scrollTo({top:0, behavior:'smooth'});
  if(id === 'scrGame') AST.open(); else AST.close();
  renderSide();
}
function mult(){ const s = P().streak; return s >= 5 ? 2 : s >= 3 ? 1.5 : 1; }
function timed(){ return (G.mode === 'einsatz' || G.mode === 'duell') && !G.ohneZeit; }   // ohneZeit: Optionen → „Ohne Zeitdruck“

function renderSide(){
  const inQ = !!G && $('scrQ').classList.contains('on');
  const pl = G ? P() : null;
  $('sProg').textContent = inQ ? String(G.i+1).padStart(2,'0') + '/' + G.qs.length : (G && $('scrEnd').classList.contains('on') ? 'ENDE' : '--/--');
  $('sScoreLbl').textContent = G && isDuel() ? pl.name : 'Punkte';
  $('sScore').textContent = pl ? pl.score : 0;
  $('sStreak').textContent = pl ? pl.streak : 0;
  const sh = $('sShields'); sh.innerHTML = '';
  const einsatz = G ? G.mode === 'einsatz' : mode === 'einsatz';
  $('sShieldBlk').style.opacity = einsatz ? 1 : .35;
  for(let i=0;i<SHIELDS;i++){ const s = document.createElement('i'); if(G && einsatz && i >= pl.shields) s.className='lost'; sh.appendChild(s); }
  const q = inQ && G.qs[G.i];
  const fiftyOk = inQ && !G.answered && pl.fifty > 0 && q && ((q.t === 'mc' && q.a.length >= 4) || (q.t === 'bug' && G.bugLine != null));
  const timeOk = inQ && !G.answered && pl.tstop > 0 && timed() && !G.paused;
  $('jFifty').classList.toggle('off', !fiftyOk); $('jFiftyN').textContent = pl ? pl.fifty : 2;
  $('jTime').classList.toggle('off', !timeOk);  $('jTimeN').textContent = pl ? pl.tstop : 1;
  $('sSoundV').textContent = soundOn ? 'An' : 'Aus';
  $('sArchivV').textContent = S ? (store(K('done')) || []).length + '/' + LESSONS.length : '–';
  const busy = inQ && !G.answered;
  $('sSektor').classList.toggle('off', busy);
  $('sSektorV').textContent = S ? (S.kurz || S.titel) : '–';
  $('sArchiv').style.display = S && LESSONS.length ? '' : 'none';
  $('sArchiv').classList.toggle('off', busy);
  $('sScan').classList.toggle('off', busy);
  if($('sZert')) $('sZert').classList.toggle('off', busy);
  if($('sOpt')) $('sOpt').classList.toggle('off', busy);
  if($('sMat')){ $('sMat').classList.toggle('off', busy); $('sMat').style.display = window.MAT && MAT.aus() ? 'none' : ''; }
  $('sScanV').textContent = fmtNum(AST.s.energie);
}

function renderDuelBar(){
  const bar = $('duelBar');
  if(!isDuel()){ bar.style.display = 'none'; return; }
  bar.style.display = '';
  bar.innerHTML = G.players.map((p, i) => '<div class="dp' + (i === G.turn ? ' on' : '') + '"><span>' + (i === G.turn ? 'Am Zug · ' : '') + esc(p.name) + '</span><b>' + p.score + '</b></div>').join('<span class="vs">vs</span>');
}

/* ---------- Frage anzeigen ---------- */
function renderQ(){
  const q = G.qs[G.i];
  G.turn = isDuel() ? G.i % 2 : 0;
  G.answered = false; G.paused = false; G.orderSel = []; G.bugLine = null; G.revealed = false;
  renderDuelBar();
  $('qCat').textContent = 'Thema · ' + CATS[q.c];
  $('qCat').style.background = CATCOL[q.c];
  $('qType').textContent = TYPES[q.t];
  $('qMult').textContent = mult() > 1 ? 'Serie ×' + String(mult()).replace('.',',') : '';
  $('qText').textContent = q.q;
  $('fb').className = 'fb';
  ['btnNext','btnConfirm','btnReset'].forEach(id => $(id).style.display = 'none');

  const codeBox = $('qCode'); codeBox.innerHTML = '';
  if(q.code) renderCode(codeBox, q.code, q.t === 'line' ? answerLine : q.t === 'bug' ? answerBugLine : null, q.art);

  const body = $('qBody'); body.innerHTML = '';
  if(q.t === 'mc' || q.t === 'tf') renderOptions(body, q.a, q.t === 'tf' ? [0,1] : shuffle(q.a.map((_,i)=>i)), answerMC);
  else if(q.t === 'order' || q.t === 'puzzle') renderOrder(body, q);
  else if(q.t === 'bug') body.innerHTML = '<p class="step">Schritt 1: Klicke im Code auf die fehlerhafte Zeile.</p>';
  else if(q.t === 'text') renderText(body, q);
  else if(q.t === 'abi') ABI.render(body, q);
  if(window.Fehler) Fehler.knopf(q);

  clearInterval(G.timer);
  const tw = $('timerWrap');
  if(timed()){
    tw.style.display = '';
    G.tMax = q.t === 'abi' ? Math.max(180, (q.be || 3) * 90) : q.t === 'text' ? 150 : q.t === 'puzzle' ? 60 : (q.t === 'order' || q.t === 'line' || q.t === 'bug' || (q.code && q.code.split('\n').length > 5)) ? 45 : 30;
    G.tLeft = G.tMax;
    updTimer();
    G.timer = setInterval(() => {
      if(G.paused || G.answered || G.revealed) return;
      G.tLeft = Math.max(0, G.tLeft - 0.2);
      updTimer();
      if(G.tLeft <= 5 && Math.abs(G.tLeft - Math.round(G.tLeft)) < 0.1) SND.tick();
      if(G.tLeft <= 0) timeout();
    }, 200);
  } else tw.style.display = 'none';
  renderSide();
}
function renderOptions(box, texts, order, onPick, label){
  if(label) box.insertAdjacentHTML('beforeend', '<p class="step">' + label + '</p>');
  const wrap = document.createElement('div'); wrap.className = 'opts';
  order.forEach((ai, n) => {
    const b = document.createElement('button'); b.className = 'opt'; b.dataset.ai = ai;
    b.innerHTML = '<span class="k">' + (n+1) + '</span><span class="v">' + fmtAnswer(texts[ai]) + '</span>';
    b.addEventListener('click', () => onPick(ai, b));
    wrap.appendChild(b);
  });
  box.appendChild(wrap);
}
function renderOrder(box, q){
  const puz = q.t === 'puzzle';
  const slots = document.createElement('div'); slots.className = 'slots' + (puz ? ' puz' : ''); slots.id = 'slots';
  q.a.forEach((_, n) => slots.insertAdjacentHTML('beforeend', '<div class="slot"><span class="n">' + (n+1) + '</span><span class="s"></span></div>'));
  const wrap = document.createElement('div'); wrap.className = 'opts' + (puz ? ' puzopts' : ''); wrap.id = 'orderOpts';
  let order; do{ order = shuffle([...Array(q.a.length).keys()]); }while(order.every((v,i) => q.a[v] === q.a[i]));
  order.forEach(ai => {
    const b = document.createElement('button'); b.className = 'opt'; b.dataset.ai = ai;
    b.innerHTML = '<span class="k">+</span><span class="v">' + (puz ? '<code class="pz">' + esc(q.a[ai]) + '</code>' : esc(q.a[ai])) + '</span>';
    b.addEventListener('click', () => pickOrder(ai, b));
    wrap.appendChild(b);
  });
  if(puz) box.insertAdjacentHTML('beforeend', '<p class="step">Klicke die Zeilen in der richtigen Reihenfolge an. Die Einrückung hilft dir.</p>');
  box.appendChild(slots); box.appendChild(wrap);
  $('btnReset').style.display = ''; $('btnConfirm').style.display = ''; $('btnConfirm').disabled = true;
}
function renderText(box, q){
  const dl = isDuel();
  box.innerHTML = '<textarea id="txtAns" rows="5" placeholder="Schreibe deine Antwort in ganzen Sätzen …"></textarea>' +
    '<div class="row"><button class="pill b" id="btnReveal" disabled>Musterantwort zeigen</button><button class="pill l" id="btnDunno">Weiß ich nicht</button><span class="muted" id="txtHint">Noch mindestens 30 Zeichen.</span></div>' +
    '<div id="txtEval"></div>';
  const ta = $('txtAns');
  ta.addEventListener('input', () => {
    const rest = 30 - ta.value.trim().length;
    $('btnReveal').disabled = rest > 0;
    $('txtHint').textContent = rest > 0 ? 'Noch mindestens ' + rest + ' Zeichen.' : (dl ? 'Fertig? Dann lass die Gegenseite bewerten.' : 'Fertig? Dann vergleiche mit der Musterantwort.');
  });
  $('btnReveal').addEventListener('click', () => revealText(false));
  $('btnDunno').addEventListener('click', () => { revealText(true); finish(false, '(keine Antwort)', '', false, 0); });
}
function revealText(skip){
  if(G.revealed) return;
  G.revealed = true;
  const q = G.qs[G.i];
  SND.tap();
  $('txtAns').readOnly = true;
  $('btnReveal').style.display = 'none'; $('btnDunno').style.display = 'none'; $('txtHint').textContent = '';
  const ev = $('txtEval');
  ev.innerHTML = '<div class="model"><h3>Musterantwort</h3><p>' + esc(q.model) + '</p></div>';
  if(skip) return;
  ev.insertAdjacentHTML('beforeend', '<div class="chk"><h3>' + (isDuel() ? 'Die Gegenseite hakt ab, was die Antwort enthält' : 'Hake ehrlich ab, was deine Antwort enthält') + '</h3>' +
    q.chk.map((c, i) => '<label class="ck"><input type="checkbox" data-i="' + i + '"><span>' + esc(c) + '</span></label>').join('') +
    '</div><button class="pill" id="btnRate">Bewertung übernehmen</button>');
  $('btnRate').addEventListener('click', () => {
    const n = q.chk.length, got = [...ev.querySelectorAll('input:checked')].length;
    ev.querySelectorAll('input').forEach(i => i.disabled = true);
    $('btnRate').style.display = 'none';
    finish(got >= Math.ceil(n * 2 / 3), $('txtAns').value.trim().slice(0, 300), got + ' von ' + n + ' Punkten der Checkliste erfüllt.', false, got / n);
  });
}
function updTimer(){
  const bar = $('timerBar'), pct = G.tLeft / G.tMax * 100;
  bar.style.width = pct + '%';
  bar.style.background = G.paused ? 'var(--t)' : pct < 20 ? 'var(--r)' : pct < 50 ? 'var(--y)' : 'var(--o)';
  bar.classList.toggle('blink', G.paused);
}

/* ---------- Antworten ---------- */
function markOptions(correct){
  document.querySelectorAll('#qBody .opt').forEach(b => { b.disabled = true; if(+b.dataset.ai === correct) b.classList.add('ok'); });
}
function answerMC(ai, btn){
  if(G.answered) return;
  const q = G.qs[G.i], ok = ai === q.k;
  markOptions(q.k);
  if(!ok) btn.classList.add('bad');
  finish(ok, q.a[ai]);
}
function answerLine(idx, el){
  if(!G || G.answered) return;
  const q = G.qs[G.i], ok = q.k.includes(idx);
  const lines = document.querySelectorAll('#qCode .ln');
  q.k.forEach(k => lines[k].classList.add('ok'));
  if(!ok) el.classList.add('bad');
  document.querySelector('#qCode pre').classList.remove('pick');
  finish(ok, 'Zeile ' + (idx+1));
}
function answerBugLine(idx, el){
  if(!G || G.answered || G.bugLine != null) return;
  const q = G.qs[G.i];
  G.bugLine = idx;
  const lines = document.querySelectorAll('#qCode .ln');
  lines[q.k[0]].classList.add('ok');
  if(idx !== q.k[0]){ el.classList.add('bad'); SND.miss(); } else SND.tap();
  document.querySelector('#qCode pre').classList.remove('pick');
  const body = $('qBody'); body.innerHTML = '';
  renderOptions(body, q.a, shuffle(q.a.map((_,i)=>i)), answerFix,
    (idx === q.k[0] ? 'Richtig erkannt! ' : 'Nicht ganz – der Fehler steckt in Zeile ' + (q.k[0]+1) + ' (grün markiert). ') + 'Schritt 2: Wähle die richtige Korrektur für diese Zeile.');
  renderSide();
}
function answerFix(ai, btn){
  if(G.answered) return;
  const q = G.qs[G.i], lineOk = G.bugLine === q.k[0], fixOk = ai === q.kf;
  markOptions(q.kf);
  if(!fixOk) btn.classList.add('bad');
  const frac = (lineOk + fixOk) / 2;
  finish(frac === 1, 'Zeile ' + (G.bugLine+1) + ' · ' + q.a[ai], frac === .5 ? 'Halb richtig: ' + (lineOk ? 'Zeile gefunden, Korrektur falsch.' : 'Korrektur richtig, Zeile nicht gefunden.') + ' Richtige Korrektur: ' + q.a[q.kf] : (fixOk ? '' : 'Richtige Korrektur: ' + q.a[q.kf]), false, frac);
}
function pickOrder(ai, btn){
  if(G.answered) return;
  SND.tap();
  G.orderSel.push(ai);
  btn.classList.add('gone');
  const q = G.qs[G.i], slot = document.querySelectorAll('#slots .slot .s')[G.orderSel.length-1];
  if(q.t === 'puzzle') slot.innerHTML = '<code class="pz">' + esc(q.a[ai]) + '</code>'; else slot.textContent = q.a[ai];
  slot.classList.add('f');
  $('btnConfirm').disabled = G.orderSel.length !== q.a.length;
}
function resetOrder(){
  if(G.answered) return;
  G.orderSel = [];
  document.querySelectorAll('#slots .s').forEach(s => { s.textContent=''; s.classList.remove('f'); });
  document.querySelectorAll('#orderOpts .opt').forEach(b => b.classList.remove('gone'));
  $('btnConfirm').disabled = true;
}
function seqOk(q, sel){
  const orders = [q.a.map((_, i) => i)].concat(q.alts || []);
  return orders.some(o => o.every((ix, p) => q.a[ix] === q.a[sel[p]]));
}
function orderSolution(q){
  return q.t === 'puzzle' ? 'Lösung:\n' + q.a.join('\n') : 'Richtig: ' + q.a.map((t,i)=>(i+1)+'. '+t).join('  ');
}
function confirmOrder(){
  const q = G && G.qs[G.i];
  if(!q || G.answered || G.orderSel.length !== q.a.length) return;
  const ok = seqOk(q, G.orderSel);
  const slots = document.querySelectorAll('#slots .slot');
  G.orderSel.forEach((ai, pos) => slots[pos].classList.add(ok || q.a[ai] === q.a[pos] ? 'ok' : 'bad'));
  $('btnReset').style.display = 'none'; $('btnConfirm').style.display = 'none';
  finish(ok, ok ? 'richtige Reihenfolge' : 'falsche Reihenfolge', ok ? '' : orderSolution(q));
}
function timeout(){
  if(G.answered) return;
  const q = G.qs[G.i];
  SND.bad();
  if(q.t === 'abi'){ ABI.zeitAbgelaufen(); return; }
  if(q.t === 'text'){ revealText(false); $('txtHint').textContent = 'Zeit abgelaufen – bewerte jetzt die bisherige Antwort.'; return; }
  if(q.t === 'mc' || q.t === 'tf') markOptions(q.k);
  if(q.t === 'line' || q.t === 'bug'){ const lines = document.querySelectorAll('#qCode .ln'); q.k.forEach(k => lines[k].classList.add('ok')); }
  if(q.t === 'bug' && G.bugLine != null) markOptions(q.kf);
  if(q.t === 'order' || q.t === 'puzzle'){ $('btnReset').style.display='none'; $('btnConfirm').style.display='none'; }
  const extra = q.t === 'order' || q.t === 'puzzle' ? orderSolution(q) : q.t === 'bug' ? 'Richtige Korrektur: ' + q.a[q.kf] : '';
  finish(false, 'Zeit abgelaufen', extra, true);
}

/* frac: Anteil der Punkte bei Teilwertung (Fehler finden, Erklären) */
function finish(ok, given, extra, isTimeout, frac){
  G.answered = true;
  clearInterval(G.timer);
  const q = G.qs[G.i], pl = P();
  if(frac == null) frac = ok ? 1 : 0;
  let pts = 0;
  if(ok){ pl.streak++; pl.best = Math.max(pl.best, pl.streak); pl.right++; }
  if(frac > 0){
    const bonus = ok && timed() && q.t !== 'text' && q.t !== 'abi' ? Math.round(50 * G.tLeft / G.tMax) : 0;
    pts = Math.round((100 * frac + bonus) * mult());
    pl.score += pts;
  }
  let en = 0;                                   // Scan-Energie gibt es nur im Einsatz
  if(G.mode === 'einsatz'){ en = ok ? EN_RIGHT : frac > 0 ? EN_PART : 0; if(en){ AST.addEnergy(en); G.energy = (G.energy || 0) + en; } }
  if(ok){ SND.ok(); flash('good'); popup('+' + pts); }
  else {
    pl.streak = 0;
    if(G.mode === 'einsatz') pl.shields--;
    if(frac > 0) popup('+' + pts); else { SND.bad(); flash('hit'); const f = $('frame'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
  }
  G.log.push({q, ok, given, pts, frac, who: isDuel() ? pl.name : ''});
  $('fb').className = 'fb on' + (ok ? '' : ' bad');
  const who = isDuel() ? pl.name + ': ' : '';
  $('fbH').textContent = who + (ok ? 'Korrekt · +' + pts + ' Punkte' : frac > 0 ? 'Teilweise · +' + pts + ' Punkte' : (isTimeout ? 'Zeit abgelaufen' : 'Fehler') + (G.mode === 'einsatz' ? ' · Schild beschädigt' : '')) + (en ? ' · +' + en + ' Scan-Energie' : '');
  const offen = q.t === 'text' || q.t === 'abi';
  $('fbP').textContent = (offen ? '' : q.e) + (extra ? (offen ? '' : '  ') + extra : '');
  const last = G.i >= G.qs.length - 1 || (G.mode === 'einsatz' && pl.shields <= 0);
  $('btnNext').textContent = last ? 'Auswertung' : isDuel() ? 'Weiter – ' + G.players[(G.i + 1) % 2].name + ' ist dran' : 'Weiter';
  $('btnNext').style.display = '';
  $('btnNext').focus({preventScroll:true});
  renderDuelBar();
  renderSide();
}
/* Runde vorzeitig beenden: erster Klick fragt nach, zweiter bricht ab */
function abortGame(){
  if(!G || $('scrEnd').classList.contains('on')) return;
  const b = $('btnAbort');
  if(!b.dataset.sure){
    b.dataset.sure = '1'; b.textContent = 'Wirklich abbrechen?';
    clearTimeout(b._t); b._t = setTimeout(() => { delete b.dataset.sure; b.textContent = 'Abbrechen'; }, 3000);
    return;
  }
  clearTimeout(b._t); delete b.dataset.sure; b.textContent = 'Abbrechen';
  clearInterval(G.timer);
  if(!G.log.length){                       // noch nichts beantwortet: einfach zurück
    SND.tap(); const o = G.opts; G = null;
    if(o && (o.lesson || o.from)) openLesson(o.lesson || o.from); else goBriefing();
    return;
  }
  G.abgebrochen = true;
  endGame();
}
function next(){
  if(!G || !G.answered) return;
  SND.tap();
  if(G.i >= G.qs.length - 1 || (G.mode === 'einsatz' && P().shields <= 0)) return endGame();
  G.i++;
  renderQ();
  if(isDuel()){ SND.turn(); flash('turn'); }
  window.scrollTo({top:0, behavior:'smooth'});
}

/* ---------- Joker ---------- */
function useFifty(){
  if($('jFifty').classList.contains('off')) return;
  const q = G.qs[G.i], correct = q.t === 'bug' ? q.kf : q.k;
  const wrong = shuffle([...document.querySelectorAll('#qBody .opt')].filter(b => +b.dataset.ai !== correct));
  wrong.slice(0, Math.min(2, wrong.length - 1)).forEach(b => { b.classList.add('gone'); b.disabled = true; });
  P().fifty--; SND.joker(); renderSide();
}
function useTime(){
  if($('jTime').classList.contains('off')) return;
  G.paused = true; P().tstop--; updTimer(); SND.joker(); renderSide();
}

/* ---------- Effekte ---------- */
function flash(kind){ const f = $('flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + kind; }
function popup(txt){
  const r = $('qText').getBoundingClientRect();
  const p = document.createElement('div'); p.className = 'pop'; p.textContent = txt;
  p.style.left = (r.left + Math.min(r.width - 120, 260)) + 'px'; p.style.top = (r.top + 10) + 'px';
  document.body.appendChild(p); setTimeout(() => p.remove(), 1000);
}

/* ---------- Auswertung ---------- */
const RANKS = [
  [90, 'Kommandoebene',      'Hervorragend! Du beherrschst den Stoff sicher.'],
  [75, 'Führungsoffizier/in','Sehr gut! Nur noch kleine Lücken – schau dir die Fehler im Logbuch an.'],
  [55, 'Leutnant',           'Gut! Die Grundlagen sitzen. Wiederhole die Sektoren mit kurzen Balken in den Lektionen.'],
  [35, 'Fähnrich',           'Ein Anfang ist gemacht. Lies die passenden Lektionen und starte neu.'],
  [0,  'Kadett/in',          'Noch viel Training nötig. Beginne mit den Lektionen.']
];
function endGame(){
  clearInterval(G.timer);
  SND.end();
  const o = G.opts, pl = G.players[0];
  const right = G.log.filter(l => l.ok).length;
  const pct = Math.round(right / G.qs.length * 100);
  const rk = RANKS.find(r => pct >= r[0]);
  let head, msg, statsHtml = '';
  const el = $('endScore');
  $('endRank').style.display = '';

  if(isDuel()){
    const [a, b] = G.players;
    head = 'Duell beendet';
    $('endRank').textContent = a.score === b.score ? 'Unentschieden' : 'Sieg · ' + (a.score > b.score ? a.name : b.name);
    msg = a.name + ' hat ' + a.right + ' von ' + G.qs.length / 2 + ' Aufgaben gelöst, ' + b.name + ' ' + b.right + ' von ' + G.qs.length / 2 + '.';
    el.textContent = a.score + ' : ' + b.score;
    statsHtml = G.players.map(p => stat(esc(p.name), p.score + ' Punkte') + stat('Beste Serie · ' + esc(p.name), p.best)).join('');
  } else {
    const aborted = G.abgebrochen || (G.mode === 'einsatz' && pl.shields <= 0 && G.log.length < G.qs.length);
    head = G.abgebrochen ? 'Mission abgebrochen' : aborted ? 'Schilde ausgefallen – Mission abgebrochen' : 'Mission abgeschlossen';
    msg = rk[2];
    $('endRank').textContent = 'Rang · ' + rk[1];
    if(o.lesson){
      const need = Math.ceil(G.qs.length * 2 / 3), passed = right >= need;
      head = 'Mini-Check · ' + lessonById(o.lesson).title;
      $('endRank').style.display = 'none';
      if(passed){
        const done = store(K('done')) || [];
        if(!done.includes(o.lesson)) store(K('done'), done.concat(o.lesson));
        msg = 'Bestanden! Die Lektion ist in der Übersicht als abgeschlossen markiert.';
      } else msg = 'Noch nicht bestanden – mindestens ' + need + ' von ' + G.qs.length + ' müssen richtig sein (und die Schilde dürfen nicht ausfallen). Lies die Lektion noch einmal und versuche es erneut.';
    } else if(o.cat) head = (G.abgebrochen ? 'Abgebrochen · ' : aborted ? 'Schilde ausgefallen · ' : '') + 'Themen-Training · ' + CATS[o.cat];
    let cur = 0; const step = Math.max(1, Math.round(pl.score / 40));
    const iv = setInterval(() => { cur = Math.min(pl.score, cur + step); el.textContent = cur; if(cur >= pl.score) clearInterval(iv); }, 25);
    statsHtml = stat('Richtig', right + ' / ' + G.qs.length) + stat('Quote', pct + ' %') + stat('Beste Serie', pl.best);
    if(!o.cat){
      const hsKey = K('hs_' + G.mode), hs = store(hsKey) || 0, isNew = pl.score > hs;
      if(isNew) store(hsKey, pl.score);
      statsHtml += stat(isNew ? 'Neuer Rekord!' : 'Rekord (' + (G.mode === 'einsatz' ? 'Einsatz' : 'Training') + ')', isNew ? pl.score : hs);
    }
  }
  if(G.mode === 'einsatz') statsHtml += stat('Scan-Energie', '+' + (G.energy || 0) + ' Scans');
  $('endHead').textContent = head;
  $('endMsg').textContent = msg;
  $('endStats').innerHTML = statsHtml;

  const cb = $('endCats'); cb.innerHTML = '';
  Object.keys(CATS).filter(c => G.log.some(l => l.q.c === c)).forEach(c => {
    const all = G.log.filter(l => l.q.c === c).length;
    const r = G.log.filter(l => l.q.c === c && l.ok).length;
    const w = Math.round(r / all * 100);
    const les = LESSONS.find(l => catOf(l) === c);
    cb.insertAdjacentHTML('beforeend', '<div class="cb"><span style="color:' + CATCOL[c] + '">' + CATS[c] + '</span><span class="tr"><i style="width:' + w + '%;background:' + CATCOL[c] + '"></i></span><span>' + r + '/' + all + '</span>' +
      (les && w < 100 ? '<button class="mini" data-lesson="' + les.id + '">Lektion</button>' : '<span></span>') + '</div>');
  });
  cb.querySelectorAll('[data-lesson]').forEach(b => b.addEventListener('click', () => openLesson(b.dataset.lesson)));

  $('btnAgain').textContent = o.lesson ? 'Mini-Check wiederholen' : o.cat ? 'Nochmal trainieren' : isDuel() ? 'Revanche' : 'Neue Mission';
  $('btnMenu').textContent = o.lesson || o.from ? 'Zur Lektion' : 'Zum Briefing';

  const rv = $('endReview'); rv.innerHTML = '';
  G.log.forEach((l, n) => {
    const q = l.q, wrongInfo = l.ok ? '' :
      '<p>' + (q.t === 'text' || q.t === 'abi' ? 'Antwort: ' : 'Deine Antwort: ') + esc(l.given) +
      (q.t === 'mc' || q.t === 'tf' ? ' · Richtig: ' + esc(q.a[q.k]) : q.t === 'bug' ? ' · Richtig: Zeile ' + (q.k[0]+1) + ' · ' + esc(q.a[q.kf]) : '') + '</p>' +
      (q.t === 'puzzle' ? '<pre class="sol">' + esc(q.a.join('\n')) + '</pre>' : '');
    rv.insertAdjacentHTML('beforeend',
      '<div class="rv' + (l.ok ? '' : ' bad') + '"><button class="mini melde" data-melde="' + n + '" title="Fehler in dieser Aufgabe melden">Fehler melden</button><div class="h">' + String(n+1).padStart(2,'0') + (l.who ? ' · ' + esc(l.who) : '') + ' · ' + CATS[q.c] + ' · ' + TYPES[q.t] + ' · ' + (l.ok ? 'korrekt +' + l.pts : l.pts ? 'teilweise +' + l.pts : 'fehler') + '</div>' +
      (q.quelle && window.ABI ? '<p class="muted sm">' + esc(ABI.quelleText(q.quelle)) + '</p>' : '') +
      '<p><b>' + esc(q.q) + '</b></p>' + wrongInfo + '<p class="muted">' + esc(q.e) + '</p></div>');
  });
  if(typeof ZERT !== 'undefined') ZERT.runde(G);   // Runde für das Zertifikat merken (zertifikat.js)
  Konsole.rundeHooks.forEach(f => { try{ f(G, S); }catch(e){ console.warn(e); } });   // z. B. SCORM-Rückmeldung (scorm.js)
  show('scrEnd');
}
function stat(l, v){ return '<div class="stat">' + l + '<b>' + v + '</b></div>'; }

/* =====================================================================
   ARCHIV & LEKTIONEN
   ===================================================================== */
function lessonById(id){ return LESSONS.find(l => l.id === id); }
function catOf(l){ return l.cat || l.id; }
function openArchiv(){
  if($('sArchiv').classList.contains('off')) return;
  SND.tap();
  if(G) clearInterval(G.timer);
  const done = store(K('done')) || [];
  // Einleitung pro Sektor: eigener Text (lektionenText) oder aus den Themen der Lektionen gebildet
  const themenL = [...new Set(LESSONS.map(l => (S.themen[catOf(l)] || {}).name).filter(Boolean))];
  $('archivIntro').textContent = S.lektionenText || ('Kurze Lektionen zum Sektor „' + S.titel + '“' + (themenL.length ? ': ' + themenL.join(', ') : '') + ' – jeweils mit Beispielen, Merksätzen und typischen Fehlern.');
  const wrap = $('archivList'); wrap.innerHTML = '';
  let box = null, grp = null;
  LESSONS.forEach((l, n) => {
    if(l.group !== grp){
      grp = l.group;
      wrap.insertAdjacentHTML('beforeend', '<h2 class="agrp">' + esc(grp) + '</h2>');
      box = document.createElement('div'); box.className = 'alist'; wrap.appendChild(box);
    }
    const b = document.createElement('button'); b.className = 'lcard';
    b.style.borderColor = CATCOL[catOf(l)];
    const isDone = done.includes(l.id);
    b.innerHTML = '<span class="no" style="background:' + CATCOL[catOf(l)] + '">' + String(n+1).padStart(2,'0') + '</span>' +
      '<span class="tx"><b>' + l.title + '</b><span>' + l.kurz + '</span></span>' +
      '<span class="st' + (isDone ? ' ok' : '') + '">' + (isDone ? 'Abgeschlossen' : 'Offen') + '</span>';
    b.addEventListener('click', () => openLesson(l.id));
    box.appendChild(b);
  });
  $('archivInfo').textContent = done.length + ' von ' + LESSONS.length + ' Lektionen abgeschlossen. Jede Lektion endet mit einem Mini-Check aus 3 Aufgaben – mit 2 richtigen ist sie bestanden. Mini-Check und Themen-Training laufen ' + (window.OPT && OPT.ohneZeit() ? 'ohne Zeitdruck (Optionen)' : 'mit Zeitdruck wie ein Einsatz') + ' und bringen Scan-Energie.';
  show('scrArchiv');
}
function openLesson(id){
  SND.tap();
  const l = lessonById(id); curLesson = id;
  const n = LESSONS.indexOf(l);
  const done = (store(K('done')) || []).includes(id);
  $('lesHead').textContent = 'Lektion ' + String(n+1).padStart(2,'0') + ' · ' + l.title;
  $('lesHead').style.color = CATCOL[catOf(l)];
  $('lesState').textContent = done ? 'Abgeschlossen' : 'Offen';
  $('lesState').className = 'lstate' + (done ? ' ok' : '');
  const box = $('lesBody'); box.innerHTML = '';
  box.insertAdjacentHTML('beforeend', '<p class="lintro">' + l.intro + '</p>');
  l.parts.forEach(pt => {
    const sec = document.createElement('div'); sec.className = 'part';
    if(pt.h) sec.insertAdjacentHTML('beforeend', '<h3>' + pt.h + '</h3>');
    if(pt.p) sec.insertAdjacentHTML('beforeend', '<p>' + pt.p + '</p>');
    if(pt.operatoren && window.Operatoren) sec.insertAdjacentHTML('beforeend', Operatoren.tabelle(pt.operatoren));
    if(pt.bild) sec.insertAdjacentHTML('beforeend', '<figure class="abb"><img src="' + esc(pt.bild.src || pt.bild) + '" alt="' + esc(pt.bild.alt || '') + '">' + (pt.bild.unterschrift ? '<figcaption>' + esc(pt.bild.unterschrift) + '</figcaption>' : '') + '</figure>');
    if(pt.html) sec.insertAdjacentHTML('beforeend', '<div class="scroll">' + pt.html + '</div>');
    if(pt.code) renderCode(sec, pt.code, null, pt.art);
    if(pt.out) sec.insertAdjacentHTML('beforeend', '<div class="outbox"><span>' + esc(pt.outLabel || (S.material && S.material.ausgabe) || 'Ausgabe') + '</span>' + esc(pt.out) + '</div>');
    if(pt.preview) sec.insertAdjacentHTML('beforeend', '<div class="preview"><span class="pl">Im Browser</span><div class="pv">' + pt.preview + '</div></div>');
    if(pt.tabelle && !pt.trace) pt.trace = pt.tabelle;
    if(pt.trace){
      let t = '<div class="scroll"><table class="trace"><tr>' + pt.trace.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr>';
      pt.trace.rows.forEach(r => { t += '<tr' + (/falsch/.test(r[2] || '') ? ' class="end"' : '') + '>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>'; });
      sec.insertAdjacentHTML('beforeend', '<h3 class="sm">' + esc(pt.trace.titel || 'Schritt für Schritt') + '</h3>' + t + '</table></div>');
    }
    box.appendChild(sec);
  });
  if(l.opMarkieren && window.Operatoren) Operatoren.markieren(box);
  if(l.merke && l.merke.length) box.insertAdjacentHTML('beforeend', '<div class="merke"><h3>Merke</h3><ul>' + l.merke.map(m => '<li>' + m + '</li>').join('') + '</ul></div>');
  if(l.fehler && l.fehler.length) box.insertAdjacentHTML('beforeend', '<div class="merke warn"><h3>Typische Fehler</h3><ul>' + l.fehler.map(m => '<li>' + m + '</li>').join('') + '</ul></div>');
  $('lesPrev').disabled = n === 0;
  $('lesNext').disabled = n === LESSONS.length - 1;
  $('lesTrainN').textContent = POOL.filter(q => q.c === catOf(l)).length;
  if($('lesTest')) $('lesTest').style.display = Konsole.test && Konsole.test.knopf === false ? 'none' : '';   // Test als PDF (test.js)
  show('scrLesson');
}

/* =====================================================================
   ASTEROIDEN-SCAN  (Klicker-Spiel)
   ===================================================================== */
const UPG = [
  {id:'verst',    name:'Scan-Verstärker', desc:'+1 Daten pro Scan',                              base:15, f:1.6,  max:60},
  {id:'zellen',   name:'Energiezellen',   desc:'+2 Ladungen im Scanner',                         base:25, f:1.8,  max:10},
  {id:'ladung',   name:'Schnellladung',   desc:'Ladungen füllen sich schneller nach',            base:30, f:1.9,  max:8},
  {id:'drohne',   name:'Sensordrohne',    desc:'+0,5 Daten pro Sekunde ohne Klicken, verbraucht 1 Energie pro 10 s. Startet sofort, Schalter unter dem Feld.', base:40, f:1.45, max:99},
  {id:'ziel',     name:'Zielerfassung',   desc:'Asteroiden fliegen langsamer und sind größer',   base:60, f:2,    max:5},
  {id:'kristall', name:'Kristalldetektor',desc:'Seltene Kristalle tauchen häufiger auf',         base:80, f:2.2,  max:5}
];
const EN_RIGHT = 10, EN_PART = 5, EN_START = 20;   // Scans pro richtiger / teilweise richtiger Antwort, Startguthaben
const DRONE_USE = 0.1;                                // Energie pro Drohne und Sekunde
const KINDS = {
  gross:   {r:40, v:75,  val:1,  w:40},
  mittel:  {r:28, v:110, val:2,  w:35},
  klein:   {r:18, v:165, val:3,  w:25},
  kristall:{r:20, v:210, val:15, w:0}
};
const AST = {
  s: Object.assign({daten:0, total:0, scans:0, best:0, lv:{}, energie:EN_START, droneOn:true}, store('tk_ast') || store('js07_ast') || {}),
  drones: [],
  asts: [], active: false, running: false, runEnd: 0, runData: 0, runHits: 0, combo: 0, lastHit: 0,
  charges: 0, lastCharge: 0, nextSpawn: 0, raf: 0, last: 0, reloadUntil: 0, saveT: 0,

  lv(id){ return this.s.lv[id] || 0; },
  cost(u){ return Math.round(u.base * Math.pow(u.f, this.lv(u.id))); },
  perScan(){ return 1 + this.lv('verst'); },
  maxCharges(){ return 6 + 2 * this.lv('zellen'); },
  rechargeMs(){ return 650 * Math.pow(0.88, this.lv('ladung')); },
  perSec(){ return 0.5 * this.lv('drohne'); },
  save(){ store('tk_ast', this.s); },
  add(n){ this.s.daten += n; this.s.total += n; this.save(); this.ui(); },
  addEnergy(n){ this.s.energie = (this.s.energie || 0) + n; this.save(); this.ui(); },
  hasEnergy(){ return this.s.energie >= 1; },
  dronesWork(){ const n = this.lv('drohne'); return this.active && n > 0 && this.s.droneOn !== false && this.s.energie >= DRONE_USE * n; },

  /* ---------- sichtbare Drohnen ---------- */
  syncDrones(){
    const want = Math.min(8, this.lv('drohne'));            // höchstens 8 sichtbar, auch wenn mehr gekauft sind
    while(this.drones.length < want){
      const el = document.createElement('div'); el.className = 'drone';
      el.innerHTML = '<svg viewBox="0 0 40 28"><rect x="1" y="11" width="11" height="6" rx="3" fill="#9999ff"/><rect x="28" y="11" width="11" height="6" rx="3" fill="#9999ff"/><ellipse cx="20" cy="14" rx="10" ry="8" fill="#cc99cc" stroke="#ffcc99" stroke-width="1.5"/><circle class="eye" cx="20" cy="14" r="3.4" fill="#99ccff"/></svg>';
      const W = this.W(), H = this.H();
      const d = {el, x: Math.random() * W, y: 50 + Math.random() * (H - 80), tx: 0, ty: 0, ph: Math.random() * 6};
      this.newTarget(d);
      this.field.appendChild(el); this.drones.push(d);
    }
    while(this.drones.length > want) this.drones.pop().el.remove();
    this.uiDrone();
  },
  newTarget(d){ d.tx = 30 + Math.random() * (this.W() - 60); d.ty = 50 + Math.random() * (this.H() - 90); },
  moveDrones(t, dt){
    const work = this.dronesWork(), W = this.W(), H = this.H();
    this.drones.forEach((d, i) => {
      let tx = d.tx, ty = d.ty;
      if(!work){ tx = W - 30 - i * 34; ty = H - 22; }          // geparkt am unteren Rand
      d.x += (tx - d.x) * Math.min(1, dt * (work ? 0.9 : 2.5));
      d.y += (ty - d.y) * Math.min(1, dt * (work ? 0.9 : 2.5));
      if(work && Math.hypot(tx - d.x, ty - d.y) < 12) this.newTarget(d);
      const bob = work ? Math.sin(t / 300 + d.ph) * 4 : 0;
      d.el.style.transform = 'translate(' + (d.x - 17) + 'px,' + (d.y - 12 + bob) + 'px)';
      d.el.classList.toggle('idle', !work);
    });
  },
  droneBeams(){
    const live = this.asts.filter(a => !a.dead);
    this.drones.forEach((d, i) => {
      if(!live.length) return;
      const a = live[Math.floor(Math.random() * live.length)];
      setTimeout(() => {   // leicht versetzt, damit nicht alle gleichzeitig feuern
        if(a.dead || !this.active) return;
        const dx = a.x - d.x, dy = a.y - d.y, len = Math.hypot(dx, dy);
        const b = document.createElement('div'); b.className = 'beam';
        b.style.left = d.x + 'px'; b.style.top = d.y + 'px'; b.style.width = len + 'px';
        b.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
        this.field.appendChild(b); setTimeout(() => b.remove(), 450);
        d.el.classList.remove('ping'); void d.el.offsetWidth; d.el.classList.add('ping');
      }, i * 110);
    });
  },
  toggleDrones(){
    if(!this.lv('drohne')) return;
    this.s.droneOn = this.s.droneOn === false;
    SND.tap(); this.save(); this.ui();
    this.msg(this.s.droneOn ? 'Drohnen gestartet' : 'Drohnen gestoppt – Energie wird gespart');
  },
  uiDrone(){
    const n = this.lv('drohne'), b = $('gDrone'); if(!b) return;
    b.disabled = n === 0;
    b.textContent = n === 0 ? 'Drohnen: noch keine gekauft' : 'Drohnen (' + n + '): ' + (this.s.droneOn === false ? 'aus' : 'an');
    b.classList.toggle('off', this.s.droneOn === false);
    const st = $('fDrone');
    st.textContent = n === 0 ? '' : this.dronesWork() ? 'Drohnen aktiv' : this.s.droneOn === false ? 'Drohnen aus' : 'Drohnen: zu wenig Energie';
    st.className = this.dronesWork() ? 'on' : '';
  },
  comboMul(){ return Math.min(3, 1 + Math.floor(this.combo / 5) * 0.5); },

  init(){
    this.field = $('field');
    this.charges = this.maxCharges();
    this.field.addEventListener('pointerdown', e => { if(e.target.closest('.ast') || e.target.closest('.fres') || e.target.closest('.flock')) return; this.miss(e); });
    $('gEinsatz').addEventListener('click', () => {
      mode = 'einsatz';
      document.querySelectorAll('.mode').forEach(x => x.classList.toggle('sel', x.dataset.mode === 'einsatz'));
      $('duelSetup').style.display = 'none'; $('btnStart').textContent = 'Mission starten';
      startGame();
    });
    this.field.addEventListener('contextmenu', e => { e.preventDefault(); this.reload(); });
    $('gRun').addEventListener('click', () => this.startRun());
    $('gDrone').addEventListener('click', () => this.toggleDrones());
    $('gReload').addEventListener('click', () => this.reload());
    $('gBack').addEventListener('click', () => { SND.tap(); G = null; goBriefing(); });
    setInterval(() => {   // Drohnen arbeiten nur bei geöffnetem Scan-Feld und verbrauchen Energie
      const ps = this.perSec(), use = DRONE_USE * this.lv('drohne');
      if(this.dronesWork()){ this.s.daten += ps; this.s.total += ps; this.s.energie -= use; this.droneBeams(); }
      if(++this.saveT % 5 === 0) this.save();
      this.ui();
    }, 1000);
    this.renderShop();
    this.ui();
  },
  open(){
    if(this.active) return;
    this.active = true; this.last = performance.now(); this.lastCharge = this.last;
    this.raf = requestAnimationFrame(t => this.loop(t));
    this.renderShop(); this.syncDrones(); this.ui();
  },
  close(){
    if(!this.active) return;
    this.active = false; cancelAnimationFrame(this.raf);
    if(this.running) this.endRun();
    this.save();
  },
  W(){ return this.field.clientWidth; }, H(){ return this.field.clientHeight; },

  spawn(){
    const W = this.W(), H = this.H(), sc = Math.max(0.7, Math.min(1.15, W / 750));
    const gem = Math.random() < 0.03 + 0.02 * this.lv('kristall');
    let kind = 'kristall';
    if(!gem){ let r = Math.random() * 100; kind = r < 40 ? 'gross' : r < 75 ? 'mittel' : 'klein'; }
    const K = KINDS[kind];
    const r = K.r * sc * (1 + 0.08 * this.lv('ziel'));
    const popIn = Math.random() < 0.5;   // Hälfte taucht irgendwo auf, Hälfte fliegt quer durch
    const side = Math.floor(Math.random() * 4);
    let x, y, tx, ty;
    if(side === 0){ x = -r; y = Math.random() * H; tx = W + r; ty = Math.random() * H; }
    else if(side === 1){ x = W + r; y = Math.random() * H; tx = -r; ty = Math.random() * H; }
    else if(side === 2){ x = Math.random() * W; y = -r; tx = Math.random() * W; ty = H + r; }
    else { x = Math.random() * W; y = H + r; tx = Math.random() * W; ty = -r; }
    if(popIn){
      x = r + 10 + Math.random() * (W - 2 * r - 20); y = r + 44 + Math.random() * Math.max(10, H - 2 * r - 60);
      const ang = Math.random() * Math.PI * 2; tx = x + Math.cos(ang) * 100; ty = y + Math.sin(ang) * 100;
    }
    const d = Math.hypot(tx - x, ty - y);
    const v = K.v * sc * Math.pow(0.9, this.lv('ziel')) * (this.running ? 1.25 : 1) * (0.85 + Math.random() * 0.3) * (popIn ? 0.25 : 1);
    const el = document.createElement('div');
    el.className = 'ast ' + kind + (popIn ? ' popin' : '');
    el.style.width = el.style.height = (2 * r) + 'px';
    el.innerHTML = this.shape(kind);
    const a = {el, x, y, vx: (tx - x) / d * v, vy: (ty - y) / d * v, r, rot: Math.random() * 360, vr: (Math.random() - 0.5) * 90, kind,
               die: 0, born: performance.now(), grow: 0};
    if(popIn){   // taucht in der Ferne auf und kommt langsam auf den Betrachter zu
      const life = (3200 + Math.random() * 1600) * (this.running ? 0.8 : 1) * (kind === 'kristall' ? 0.75 : 1) * (1 + 0.1 * this.lv('ziel'));
      a.die = a.born + life; a.grow = life * 0.9;
      el.style.transform = 'translate(' + (x - r) + 'px,' + (y - r) + 'px) scale(.12)';
    }
    el.addEventListener('pointerdown', e => { e.stopPropagation(); this.hit(a, e); });
    this.field.appendChild(el);
    this.asts.push(a);
  },
  shape(kind){
    const n = kind === 'kristall' ? 6 : 11, pts = [];
    for(let i = 0; i < n; i++){
      const ang = i / n * Math.PI * 2, rr = kind === 'kristall' ? (i % 2 ? 26 : 48) : 38 + Math.random() * 11;
      pts.push((50 + Math.cos(ang) * rr).toFixed(1) + ',' + (50 + Math.sin(ang) * rr).toFixed(1));
    }
    if(kind === 'kristall') return '<svg viewBox="0 0 100 100"><polygon points="' + pts.join(' ') + '" fill="url(#gGem)" stroke="#e8ffff" stroke-width="3"/><polygon points="50,22 62,50 50,78 38,50" fill="#ffffff" opacity=".55"/></svg>';
    let craters = '';
    for(let i = 0; i < 3; i++) craters += '<circle cx="' + (34 + Math.random() * 32).toFixed(0) + '" cy="' + (34 + Math.random() * 32).toFixed(0) + '" r="' + (4 + Math.random() * 6).toFixed(0) + '" fill="#000" opacity=".22"/>';
    return '<svg viewBox="0 0 100 100"><polygon points="' + pts.join(' ') + '" fill="url(#gRock)" stroke="#2b2420" stroke-width="2"/>' + craters + '</svg>';
  },
  pos(e){ const r = this.field.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; },
  useCharge(){
    if(!this.hasEnergy()){ SND.empty(); this.ui(); return false; }
    if(performance.now() < this.reloadUntil) return false;
    if(this.charges <= 0){ SND.empty(); this.msg('Leer! Nachladen (Leertaste / Rechtsklick)'); return false; }
    this.charges--; this.s.energie -= 1; return true;
  },
  hit(a, e){
    if(!this.useCharge()) return;
    const now = performance.now();
    this.combo = now - this.lastHit < 1500 ? this.combo + 1 : 1;
    this.lastHit = now;
    const far = a.grow && a.sc < 0.5;                     // Fernscan: früh erwischt, noch klein
    const gain = Math.round(KINDS[a.kind].val * this.perScan() * this.comboMul() * (far ? 1.5 : 1));
    this.s.daten += gain; this.s.total += gain; this.s.scans++;
    if(this.running){ this.runData += gain; this.runHits++; }
    a.el.classList.add('scanned'); a.dead = true;
    setTimeout(() => a.el.remove(), 450);
    const p = this.pos(e);
    this.fx(p.x, p.y, 'ring' + (a.kind === 'kristall' ? ' gem' : ''));
    this.pop(p.x, p.y, (far ? 'Fernscan +' : '+') + gain, a.kind === 'kristall' || far);
    a.kind === 'kristall' ? SND.gem() : SND.scan();
    this.ui();
  },
  miss(e){
    if(!this.useCharge()) return;
    this.combo = 0;
    const p = this.pos(e);
    this.fx(p.x, p.y, 'puff');
    SND.miss();
    this.ui();
  },
  reload(){
    if(this.charges >= this.maxCharges() || performance.now() < this.reloadUntil) return;
    this.reloadUntil = performance.now() + 700;
    this.msg('Lade nach …');
    SND.load();
    setTimeout(() => { this.charges = this.maxCharges(); this.ui(); }, 700);
  },
  fx(x, y, cls){ const d = document.createElement('div'); d.className = 'gfx ' + cls; d.style.left = x + 'px'; d.style.top = y + 'px'; this.field.appendChild(d); setTimeout(() => d.remove(), 600); },
  pop(x, y, txt, big){ const d = document.createElement('div'); d.className = 'gpop' + (big ? ' big' : ''); d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; this.field.appendChild(d); setTimeout(() => d.remove(), 900); },
  msg(t){ const m = $('fMsg'); m.textContent = t; m.classList.remove('show'); void m.offsetWidth; m.classList.add('show'); },

  startRun(){
    if(this.running || !this.hasEnergy()) return;
    SND.joker();
    const old = this.field.querySelector('.fres'); if(old) old.remove();
    this.running = true; this.runEnd = performance.now() + 60000; this.runData = 0; this.runHits = 0; this.combo = 0;
    this.charges = this.maxCharges();
    this.ui();
    this.msg('Scan-Lauf gestartet!');
  },
  endRun(){
    this.running = false;
    const rec = this.runData > this.s.best;
    if(rec) this.s.best = this.runData;
    this.save();
    if(!this.active) return;
    SND.end();
    this.field.insertAdjacentHTML('beforeend', '<div class="fres"><h3>Scan-Lauf beendet</h3><p><b>+' + fmtNum(this.runData) + '</b> Daten · ' + this.runHits + ' Treffer</p><p>' + (rec ? 'Neuer Rekord!' : 'Rekord: ' + fmtNum(this.s.best)) + '</p><div class="row" style="justify-content:center"><button class="pill" id="fAgain">Noch ein Lauf</button><button class="pill l" id="fFree">Freies Scannen</button></div></div>');
    $('fAgain').addEventListener('click', () => this.startRun());
    $('fFree').addEventListener('click', () => { SND.tap(); const r = this.field.querySelector('.fres'); if(r) r.remove(); this.ui(); });
    this.ui();
  },
  loop(t){
    if(!this.active) return;
    const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t;
    if(this.charges < this.maxCharges() && t - this.lastCharge > this.rechargeMs()){ this.charges++; this.lastCharge = t; this.uiCharges(); }
    if(this.charges >= this.maxCharges()) this.lastCharge = t;
    const live = this.asts.filter(a => !a.dead).length;
    if(t > this.nextSpawn && live < (this.running ? 12 : 4)){
      this.spawn();
      this.nextSpawn = t + (this.running ? 260 + Math.random() * 340 : 1000 + Math.random() * 900);
    }
    const W = this.W(), H = this.H();
    this.asts = this.asts.filter(a => {
      if(a.dead) return false;
      if(a.die && t > a.die){ a.dead = true; a.el.classList.add('fade'); setTimeout(() => a.el.remove(), 300); return false; }
      a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
      if(a.x < -a.r * 2 - 10 || a.x > W + a.r * 2 + 10 || a.y < -a.r * 2 - 10 || a.y > H + a.r * 2 + 10){ a.el.remove(); return false; }
      let sc = 1;
      if(a.grow){   // Annäherung: Größe wächst beschleunigt, wie bei echter Perspektive
        const k = Math.min(1, (t - a.born) / a.grow);
        sc = 0.12 + 1.23 * k * k;   // endet etwas größer als normal: fliegt nah vorbei
        a.el.style.opacity = (0.35 + 0.65 * Math.min(1, k * 1.6)).toFixed(2);
      }
      a.sc = sc;
      a.el.style.transform = 'translate(' + (a.x - a.r) + 'px,' + (a.y - a.r) + 'px) scale(' + sc.toFixed(3) + ') rotate(' + a.rot + 'deg)';
      return true;
    });
    this.moveDrones(t, dt);
    if(this.combo && t - this.lastHit > 1500){ this.combo = 0; this.uiHud(); }
    if(this.running){
      const left = Math.max(0, this.runEnd - t);
      $('fTime').textContent = Math.ceil(left / 1000) + ' s';
      if(left <= 0 || !this.hasEnergy()) this.endRun();
    }
    this.raf = requestAnimationFrame(tt => this.loop(tt));
  },

  renderShop(){
    const box = $('shop'); if(!box) return;
    box.innerHTML = UPG.map(u => {
      const lv = this.lv(u.id), maxed = lv >= u.max, c = this.cost(u);
      return '<button class="upg" data-u="' + u.id + '"' + (maxed || this.s.daten < c ? ' disabled' : '') + '><span class="un">' + u.name + ' <i>Stufe ' + lv + '</i></span><span class="ud">' + u.desc + '</span><span class="uc">' + (maxed ? 'Maximum' : fmtNum(c) + ' Daten') + '</span></button>';
    }).join('');
    box.querySelectorAll('.upg').forEach(b => b.addEventListener('click', () => this.buy(b.dataset.u)));
  },
  buy(id){
    const u = UPG.find(x => x.id === id), c = this.cost(u);
    if(this.s.daten < c || this.lv(id) >= u.max) return;
    this.s.daten -= c; this.s.lv[id] = this.lv(id) + 1;
    if(id === 'zellen') this.charges += 2;
    if(id === 'drohne') this.syncDrones();
    SND.joker(); this.save(); this.renderShop(); this.ui();
  },
  uiCharges(){
    const box = $('fCharges'); if(!box) return;
    const m = this.maxCharges();
    if(box.children.length !== m) box.innerHTML = '<i></i>'.repeat(m);
    [...box.children].forEach((c, i) => c.classList.toggle('on', i < this.charges));
  },
  uiHud(){
    $('fCombo').textContent = this.combo >= 5 ? 'Combo ' + this.combo + ' · ×' + String(this.comboMul()).replace('.', ',') : this.combo > 1 ? 'Combo ' + this.combo : '';
    $('fRun').textContent = this.running ? '+' + fmtNum(this.runData) : '';
    if(!this.running) $('fTime').textContent = 'Freies Scannen';
  },
  ui(){
    const sv = $('sScanV'); if(sv) sv.textContent = fmtNum(this.s.energie);
    if(!this.active) return;
    const e = Math.floor(this.s.energie);
    $('gEnergie').textContent = fmtNum(e);
    $('fEnergie').textContent = 'Energie ' + fmtNum(e);
    $('fEnergie').classList.toggle('low', e < 15);
    $('flock').style.display = this.hasEnergy() ? 'none' : '';
    $('gRun').disabled = this.running || !this.hasEnergy();
    $('gSecUse').textContent = this.lv('drohne') ? '−' + String(+(DRONE_USE * this.lv('drohne')).toFixed(1)).replace('.', ',') + ' Energie/s' : '';
    $('gDaten').textContent = fmtNum(this.s.daten);
    $('gPer').textContent = fmtNum(this.perScan());
    $('gSec').textContent = String(this.perSec()).replace('.', ',');
    $('gScans').textContent = fmtNum(this.s.scans);
    $('gBest').textContent = fmtNum(this.s.best);
    this.uiCharges(); this.uiHud(); this.uiDrone();
    $('shop').querySelectorAll('.upg').forEach(b => {
      const u = UPG.find(x => x.id === b.dataset.u);
      b.disabled = this.lv(u.id) >= u.max || this.s.daten < this.cost(u);
    });
  }
};

/* =====================================================================
   EREIGNISSE
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const names = store('tk_names') || store('js07_names');
  if(names){ $('nameA').value = names[0]; $('nameB').value = names[1]; }
  document.querySelectorAll('.mode').forEach(m => m.addEventListener('click', () => {
    mode = m.dataset.mode; SND.tap();
    document.querySelectorAll('.mode').forEach(x => x.classList.toggle('sel', x === m));
    $('duelSetup').style.display = mode === 'duell' ? '' : 'none';
    $('btnStart').textContent = mode === 'duell' ? 'Duell starten' : 'Mission starten';
    renderSide(); showHS();
  }));
  $('btnStart').addEventListener('click', () => startGame());
  $('btnArchiv').addEventListener('click', openArchiv);
  $('btnGame').addEventListener('click', () => { SND.tap(); show('scrGame'); });
  $('btnAgain').addEventListener('click', () => startGame(G && (G.opts.cat ? G.opts : null)));
  $('btnMenu').addEventListener('click', () => {
    const o = G && G.opts;
    if(o && (o.lesson || o.from)) openLesson(o.lesson || o.from);
    else { SND.tap(); G = null; goBriefing(); }
  });
  $('btnNext').addEventListener('click', next);
  $('btnAbort').addEventListener('click', abortGame);
  $('btnConfirm').addEventListener('click', confirmOrder);
  $('btnReset').addEventListener('click', () => { SND.tap(); resetOrder(); });
  $('jFifty').addEventListener('click', useFifty);
  $('jTime').addEventListener('click', useTime);
  $('sArchiv').addEventListener('click', openArchiv);
  $('sScan').addEventListener('click', () => { if($('sScan').classList.contains('off')) return; SND.tap(); if(G) clearInterval(G.timer); show('scrGame'); });
  $('gEinsatz2').addEventListener('click', () => $('gEinsatz').click());
  $('sSound').addEventListener('click', () => { soundOn = !soundOn; store('tk_sound', soundOn); renderSide(); SND.tap(); });
  $('lesCheck').addEventListener('click', () => startGame({cat: catOf(lessonById(curLesson)), n: 3, lesson: curLesson}));
  $('lesTrain').addEventListener('click', () => startGame({cat: catOf(lessonById(curLesson)), n: 8, from: curLesson}));
  $('lesBack').addEventListener('click', openArchiv);
  $('lesPrev').addEventListener('click', () => openLesson(LESSONS[LESSONS.indexOf(lessonById(curLesson)) - 1].id));
  $('lesNext').addEventListener('click', () => openLesson(LESSONS[LESSONS.indexOf(lessonById(curLesson)) + 1].id));
  $('arBack').addEventListener('click', () => { SND.tap(); G = null; goBriefing(); });

  document.addEventListener('keydown', e => {
    const tag = e.target.tagName;
    if(tag === 'TEXTAREA' || tag === 'INPUT') return;
    if($('scrGame').classList.contains('on') && (e.key === ' ' || e.key === 'r' || e.key === 'R')){ e.preventDefault(); AST.reload(); return; }
    if(!G || !$('scrQ').classList.contains('on')) return;
    if(e.key === 'Enter' && G.answered){ e.preventDefault(); next(); return; }
    const n = parseInt(e.key, 10);
    if(n >= 1 && n <= 5 && !G.answered){
      const b = document.querySelectorAll('#qBody .opts:not(.puzopts) .opt')[n-1];
      if(b && !b.classList.contains('gone') && !b.disabled) b.click();
    }
  });

  $('verElbow').textContent = VERSION;
  AST.init();
  $('sSektor').addEventListener('click', () => { if($('sSektor').classList.contains('off')) return; SND.tap(); if(G) clearInterval(G.timer); G = null; showHome(); });
  $('btnHome').addEventListener('click', () => { SND.tap(); G = null; showHome(); });
  window.addEventListener('hashchange', () => routeHash());
  boot();
  $('sysno').textContent = String(Math.floor(Math.random()*90)+10) + '-' + String(Math.floor(Math.random()*9000)+1000);
  setInterval(() => { $('clock').textContent = new Date().toTimeString().slice(0,8); }, 1000);
  renderSide();
});

/* ---------- Laden: Verzeichnis (+ optional PHP) und alle Sektor-Dateien ---------- */
function ladeSkript(src, ohneZusatz){
  // Der Zusatz ?v=… verhindert, dass der Browser eine veraltete Sektor-Datei aus dem Zwischenspeicher nimmt.
  // Falls ein Server das nicht mag, wird ohne Zusatz erneut geladen.
  return new Promise(res => {
    const el = document.createElement('script');
    el.src = ohneZusatz ? src : src + '?v=' + Date.now();
    el.onload = () => res(true);
    el.onerror = () => { el.remove(); if(ohneZusatz) res(false); else ladeSkript(src, true).then(res); };
    document.head.appendChild(el);
  });
}
async function boot(){
  $('homeInfo').textContent = 'Lade Quadranten …';
  const okV = await ladeSkript('quadranten/verzeichnis.js');
  if(!okV) Konsole.fehler.push('quadranten/verzeichnis.js wurde nicht gefunden.');
  if(location.protocol.startsWith('http')){
    try{
      const r = await fetch('quadranten/verzeichnis.php', {cache:'no-store'});
      if(r.ok && (r.headers.get('content-type') || '').includes('json')) Konsole.verzeichnis(await r.json());
    }catch(e){}
  }
  for(const p of Konsole.paketDateien){   // fest eingetragene Pakete (.lkq.js) aus verzeichnis.js
    const ok = await ladeSkript('quadranten/' + p);
    if(!ok) Konsole.fehler.push('Paket quadranten/' + p + ' wurde nicht gefunden.');
  }
  for(const q of Konsole.quadranten){
    q.geladen = q.geladen || [];
    for(const p of q.sektoren){
      Konsole._letzter = null;
      const ok = await ladeSkript('quadranten/' + p);
      if(!ok) Konsole.fehler.push('quadranten/' + p + ' wurde nicht gefunden.');
      else if(!Konsole._letzter) Konsole.fehler.push('quadranten/' + p + ' enthält keinen gültigen Sektor (Schreibfehler in der Datei?).');
      else { const d = Konsole.sektoren[Konsole._letzter]; d.quadrant = q.id; d.datei = p; if(!q.geladen.includes(d.id)) q.geladen.push(d.id); }
    }
  }
  if(window.Pakete) await Pakete.ausSpeicher();   // im Browser gespeicherte Pakete (IndexedDB)
  if(!routeHash()){
    if(Konsole.start && Konsole.sektoren[Konsole.start]) openSector(Konsole.start, true);   // z. B. SCORM-Paket mit genau einem Sektor
    else showHome();
  }
}
function routeHash(){
  const h = decodeURIComponent(location.hash.slice(1));
  if(!h) return false;
  if(Konsole.sektoren[h]){ openSector(h, true); return true; }
  const q = Konsole.quadranten.find(x => x.id === h);
  if(q){ showHome(q.id); return true; }
  return false;
}

/* ---------- Startseite: Quadranten und Sektoren ---------- */
function showHome(openQ){
  const box = $('quadList'); box.innerHTML = '';
  Konsole.quadranten.forEach((q, i) => {
    const col = farbe(q.farbe, i);
    const b = document.createElement('button'); b.className = 'lcard qcard' + (openQ === q.id ? ' sel' : ''); b.style.borderColor = col;
    b.innerHTML = '<span class="no" style="background:' + col + '">Q' + (i+1) + '</span><span class="tx"><b>' + esc(q.name) + '</b><span>' + (q.beschreibung ? esc(q.beschreibung) + ' · ' : '') + q.geladen.length + (q.geladen.length === 1 ? ' Sektor' : ' Sektoren') + '</span></span>';
    b.addEventListener('click', () => { SND.tap(); showHome(q.id); });
    box.appendChild(b);
  });
  const sk = $('sekList'); sk.innerHTML = '';
  const q = Konsole.quadranten.find(x => x.id === openQ);
  if(q){
    const qi = Konsole.quadranten.indexOf(q);
    sk.insertAdjacentHTML('beforeend', '<h2 class="agrp">Sektoren im Quadranten ' + esc(q.name) + '</h2>');
    const list = document.createElement('div'); list.className = 'alist'; sk.appendChild(list);
    if(!q.geladen.length) list.insertAdjacentHTML('beforeend', '<p class="muted">Noch keine Sektoren in diesem Quadranten.</p>');
    // Sortierung: Gruppe (z. B. Q1…Q4) in Reihenfolge des ersten Auftretens, dann „reihenfolge“; Überschrift je Gruppe
    const gruppen = [];
    q.geladen.forEach(id => { const g = Konsole.sektoren[id].gruppe || ''; if(!gruppen.includes(g)) gruppen.push(g); });
    if(gruppen.some(g => /^Q\d/.test(g))) gruppen.sort((a, b) => (a || '~').localeCompare(b || '~', 'de', {numeric:true}));
    const sortiert = q.geladen.slice().sort((a, b) => { const A = Konsole.sektoren[a], B = Konsole.sektoren[b];
      return gruppen.indexOf(A.gruppe || '') - gruppen.indexOf(B.gruppe || '') || (A.reihenfolge ?? 999) - (B.reihenfolge ?? 999); });
    let gAkt = null, ziel = list;
    sortiert.forEach((id, n) => {
      const d = Konsole.sektoren[id], col = farbe(d.farbe || q.farbe, qi);
      if(gruppen.length > 1 || gruppen[0]){
        if((d.gruppe || '') !== gAkt){ gAkt = d.gruppe || ''; sk.insertAdjacentHTML('beforeend', '<h3 class="agrp sm">' + esc(gAkt || 'Weitere Sektoren') + '</h3>'); ziel = document.createElement('div'); ziel.className = 'alist'; sk.appendChild(ziel); }
      }
      const b = document.createElement('button'); b.className = 'lcard'; b.style.borderColor = col;
      b.innerHTML = '<span class="no" style="background:' + col + '">' + String(n+1).padStart(2,'0') + '</span><span class="tx"><b>' + esc(d.titel) + '</b><span>' +
        [d.stufe, d.version, d.pool.length + ' Aufgaben', d.lektionen.length + ' Lektionen'].filter(Boolean).map(esc).join(' · ') + '</span></span>';
      if(d.paket) b.title = 'Aus Paket „' + (Konsole.pakete[d.paket] ? Konsole.pakete[d.paket].titel : d.paket) + '“';
      b.addEventListener('click', () => openSector(id));
      ziel.appendChild(b);
    });
  }
  const last = store('tk_letzter');
  const lb = $('homeLast');
  if(last && Konsole.sektoren[last]){ lb.style.display = ''; lb.textContent = 'Weiter mit: ' + Konsole.sektoren[last].titel; lb.onclick = () => openSector(last); }
  else lb.style.display = 'none';
  const n = Object.keys(Konsole.sektoren).length;
  $('homeInfo').textContent = Konsole.quadranten.length + ' Quadranten · ' + n + ' Sektoren geladen. Wähle einen Quadranten (Fach) und dann einen Sektor.';
  if(window.Pakete) Pakete.startseite();
  $('homeWarn').textContent = Konsole.fehler.length ? 'Hinweis: ' + Konsole.fehler.join(' · ') : '';
  $('titleTxt').textContent = 'Trainingskonsole';
  $('verTop').textContent = VERSION;
  $('poolInfo').textContent = 'QUADRANTEN ' + Konsole.quadranten.length;
  if(location.hash && !openQ) history.replaceState(null, '', location.pathname + location.search);
  show('scrHome');
}
function openSector(id, fromHash){
  SND.tap();
  G = null;
  useSector(Konsole.sektoren[id]);
  if(!fromHash) history.replaceState(null, '', '#' + id);
  goBriefing();
}
function goBriefing(){
  if(!S){ showHome(); return; }
  const q = Konsole.quadranten.find(x => x.id === S.quadrant);
  $('briefHead').textContent = S.titel;
  $('briefQuad').textContent = 'Quadrant ' + (q ? q.name : '') + (S.stufe ? ' · ' + S.stufe : '');
  const formate = Object.keys(COMP_T).map(t => (COMP_T[t] > 1 ? COMP_T[t] + '× ' : '') + TYPES[t]).join(', ');
  $('briefText').innerHTML = (S.beschreibung ? '<p>' + esc(S.beschreibung) + '</p>' : '') +
    '<p>Jede Mission besteht aus <b>' + missionSize() + ' Aufgaben</b> aus ' + Object.keys(COMP).length + ' Themen.' + (formate ? ' Immer dabei: ' + esc(formate) + '.' : '') +
    ' Der Sektor umfasst <b>' + POOL.length + '</b> Aufgaben – bei jedem Start werden bevorzugt Aufgaben gezogen, die du noch nicht gesehen hast.</p>';
  $('verLine').textContent = 'Sektor ' + S.id + (S.version ? ' · Version ' + S.version : '') + ' · Konsole ' + VERSION + ' · ' + POOL.length + ' Aufgaben · ' + LESSONS.length + ' Lektionen';
  $('btnArchiv').style.display = LESSONS.length ? '' : 'none';
  $('titleTxt').textContent = 'Trainingskonsole · ' + S.titel;
  $('verTop').textContent = S.version || VERSION;
  $('poolInfo').textContent = 'POOL ' + POOL.length;
  showHS();
  show('scrStart');
}

function showHS(){
  if(!S) return;
  const t = store(K('hs_training')) || 0, e = store(K('hs_einsatz')) || 0;
  $('hsLine').textContent = (t || e) ? 'Rekorde auf diesem Gerät – Training: ' + t + ' · Einsatz: ' + e : '';
}
