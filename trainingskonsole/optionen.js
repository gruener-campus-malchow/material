/* =====================================================================
   OPTIONEN (TK-1.2)
   Knopf „Optionen“ am linken Rand (#sOpt, unter „Zertifikat“) öffnet die
   Seite #scrOptionen. Dort ist gebündelt:
     - Quadranten-Pakete laden und verwalten (pakete.js zeichnet die Liste)
     - Vorinstallierte Pakete laden: Liste pakete/vorinstalliert.js
       (Konsole.vorinstalliert([...]), erzeugt mit werkzeuge/vorinstalliert.js).
       Die Liste und die Pakete (.lkq.js) werden erst geladen, wenn man sie
       braucht, und dann wie „Quadrant laden“ im Browser gespeichert.
     - Zertifikate auswerten: Link auf auswertung.html (neuer Tab)
     - Export für Moodle (export.js, Dialog #exportDlg)
     - Fehlermeldungen: Empfänger, Name, gesammelte Meldungen herunterladen
     - Knöpfe auf diesem Gerät ein-/ausblenden (Test-PDF, Fehler melden, Export)
       Was in quadranten/verzeichnis.js mit knopf:false abgeschaltet ist,
       lässt sich hier nicht wieder einschalten.
     - Lernstand sichern / wiederherstellen (JSON-Datei)
     - Trainingssession löschen: alle Daten der Konsole in diesem Browser
       (localStorage tk_* und alte js07_*, sessionStorage, optional die
       gespeicherten Pakete in IndexedDB) – mit Sicherheitsabfrage.
   Gespeichert in localStorage tk_optionen = {test, fehler, export, auswertung, ohneZeit} (true/false)
   Ohne Zeitdruck: tk_optionen.ohneZeit; verzeichnis.js „zeitdruck: false“ erzwingt es für alle..
   ===================================================================== */
const OPT = {
  KEY: 'tk_optionen',
  PRAEFIXE: ['tk_', 'js07_'],
  WORT: 'LÖSCHEN',
  zurueck: 'scrHome',

  /* ---------- Einstellungen ---------- */
  admin(k){ return ({ test: Konsole.test, fehler: Konsole.fehlerMeldung, export: Konsole.export })[k]; },
  gesperrt(k){ const a = this.admin(k); return !!(a && a.knopf === false); },
  an(k){ if(this.gesperrt(k)) return false; const o = store(this.KEY) || {}; return o[k] !== false; },
  setzen(k, v){ const o = store(this.KEY) || {}; o[k] = !!v; store(this.KEY, o); this.anwenden(); },
  anwenden(){ ['test', 'fehler', 'export', 'auswertung'].forEach(k => document.body.classList.toggle('ohne-' + k, !this.an(k))); document.body.classList.toggle('ohne-zeit', this.ohneZeit()); },
  // Ohne Zeitdruck: konsole.js übernimmt den Wert beim Rundenstart (G.ohneZeit) → timed() false: kein Limit, kein Zeitbonus, kein Zeitstopp
  ohneZeit(){ const a = Konsole.zeitdruck; if(a === false) return true; return (store(this.KEY) || {}).ohneZeit === true; },

  /* ---------- Vorinstallierte Pakete ---------- */
  vorinst: null,          // Liste aus pakete/vorinstalliert.js (null = noch nicht gelesen)
  laedt: {},
  async vorinstLesen(){
    if(this.vorinst) return;
    const alt = Konsole.vorinstalliert;
    Konsole.vorinstalliert = l => { this.vorinst = Array.isArray(l) ? l.filter(e => e && e.datei) : []; };
    const ok = await ladeSkript('pakete/vorinstalliert.js');
    Konsole.vorinstalliert = alt;
    if(!ok || !this.vorinst) this.vorinst = [];
  },
  mb(b){ return !b ? '' : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' MB'; },
  async vorinstZeichnen(){
    const box = $('optVorinstListe'); if(!box) return;
    await this.vorinstLesen();
    const l = this.vorinst;
    $('optVorinst').style.display = l.length ? '' : 'none';
    if(!l.length) return;
    box.innerHTML = '<div class="pkliste">' + l.map((e, i) => {
      const pk = e.id && Konsole.pakete[e.id];
      const stand = this.laedt[e.datei] ? 'wird geladen …' : !pk ? '' : (e.version && pk.version !== e.version ? 'geladen: ' + pk.version + ', neu: ' + e.version : 'geladen');
      const knopf = this.laedt[e.datei] ? '' : !pk ? 'Laden' : (e.version && pk.version !== e.version ? 'Aktualisieren' : pk.herkunft === 'datei' ? '' : 'Neu laden');
      return '<div class="pk vi"><b>' + esc(e.titel || e.datei) + '</b> <span class="muted">' + esc([e.version, e.aufgaben ? e.aufgaben + ' Aufgaben' : '', this.mb(e.groesse)].filter(Boolean).join(' · ')) + '</span>' +
        (e.beschreibung ? '<br><span class="muted sm">' + esc(e.beschreibung) + '</span>' : '') +
        (stand ? ' <span class="vstand' + (stand === 'geladen' ? ' ok' : '') + '">' + esc(stand) + '</span>' : '') +
        (knopf ? ' <button class="mini" data-vi="' + i + '">' + knopf + '</button>' : '') + '</div>';
    }).join('') + '</div>' +
      (l.some(e => !(e.id && Konsole.pakete[e.id])) ? '<div class="row"><button class="pill t" id="optVorinstAlle">Alle noch fehlenden laden</button></div>' : '');
    box.querySelectorAll('[data-vi]').forEach(b => b.addEventListener('click', () => this.vorinstLaden([l[+b.dataset.vi]])));
    const alle = $('optVorinstAlle'); if(alle) alle.addEventListener('click', () => this.vorinstLaden(l.filter(e => !(e.id && Konsole.pakete[e.id]))));
  },
  async vorinstLaden(eintraege){
    SND.tap();
    const meldungen = [];
    for(const e of eintraege){
      this.laedt[e.datei] = true; this.vorinstZeichnen();
      const fang = [], orig = Konsole.paket;
      Konsole.paket = p => fang.push(p);
      let ok;
      try{ ok = await ladeSkript('pakete/' + e.datei); } finally { Konsole.paket = orig; }
      if(!ok || !fang.length) meldungen.push(e.datei + ': konnte nicht gelesen werden (Datei fehlt im Ordner pakete/?).');
      for(const p of fang){ try{ meldungen.push((await Pakete.aufnehmen(p, e.datei)).meldung); }catch(err){ meldungen.push(e.datei + ': ' + err.message); } }
      delete this.laedt[e.datei];
    }
    Pakete.meldung = meldungen.map(esc).join('<br>');
    this.zeichnen();
  },

  /* ---------- Daten dieser Konsole im Browser ---------- */
  praefixe(){
    const p = this.PRAEFIXE.slice();
    Object.values(Konsole.sektoren).forEach(d => { if(d.speicher && !p.includes(d.speicher + '_')) p.push(d.speicher + '_'); });
    return p;
  },
  schluessel(sp){
    const p = this.praefixe(), l = [];
    try{ for(let i = 0; i < sp.length; i++){ const k = sp.key(i); if(p.some(x => k.startsWith(x))) l.push(k); } }catch(e){}
    return l;
  },
  groesse(keys){ let n = 0; keys.forEach(k => { n += k.length + (localStorage.getItem(k) || '').length; }); return n * 2; },
  kb(b){ return b < 1024 ? b + ' Byte' : (b / 1024).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' KB'; },
  browserPakete(){ return Object.values(Konsole.pakete).filter(p => p.herkunft !== 'datei'); },

  /* ---------- Seite ---------- */
  oeffnen(){
    if($('sOpt').classList.contains('off')) return;
    SND.tap();
    if(G && G.timer) clearInterval(G.timer);
    const an = document.querySelector('.screen.on');
    this.zurueck = an && an.id !== 'scrOptionen' ? an.id : 'scrHome';
    this.zeichnen();
    show('scrOptionen');
  },
  zeichnen(){
    if(window.Pakete) Pakete.startseite();
    this.vorinstZeichnen();
    // Export
    $('optExport').style.display = this.gesperrt('export') ? 'none' : '';
    // Fehlermeldungen
    $('optFehlerAn').value = store('tk_fehler_an') || '';
    $('optFehlerName').value = store('tk_fehler_name') || '';
    const nf = (store('tk_fehler') || []).length;
    $('optFehlerAlle').disabled = !nf;
    $('optFehlerAlle').textContent = nf ? 'Gesammelte Meldungen herunterladen (' + nf + ')' : 'Noch keine Meldungen gesammelt';
    // Spielweise
    $('optOhneZeit').checked = this.ohneZeit(); $('optOhneZeit').disabled = Konsole.zeitdruck === false;
    // Knöpfe
    const namen = { test: 'Knopf „Test erstellen (PDF)“ in den Lektionen', fehler: 'Knopf „Fehler melden“ bei jeder Aufgabe', export: 'Bereich „Export für Moodle“ hier in den Optionen', auswertung: 'Bereich „Zertifikate auswerten“ hier in den Optionen' };
    $('optKnoepfe').innerHTML = Object.keys(namen).map(k => '<label class="ck"><input type="checkbox" data-opt="' + k + '"' + (this.an(k) ? ' checked' : '') + (this.gesperrt(k) ? ' disabled' : '') + '><span>' + esc(namen[k]) +
      (this.gesperrt(k) ? ' <i class="muted">(in quadranten/verzeichnis.js ausgeschaltet)</i>' : '') + '</span></label>').join('');
    $('optKnoepfe').querySelectorAll('[data-opt]').forEach(c => c.addEventListener('change', () => { this.setzen(c.dataset.opt, c.checked); this.zeichnen(); }));
    // Speicher
    const keys = this.schluessel(localStorage), pk = this.browserPakete();
    $('optSpeicher').innerHTML = '<b>' + keys.length + '</b> Einträge (' + this.kb(this.groesse(keys)) + ') · <b>' + pk.length + '</b> im Browser gespeicherte Pakete · Zertifikatsdaten: <b>' + ZERT.dauer(ZERT.aktiv().reduce((s, e) => s + e.sek, 0) * 1000) + '</b> aktive Zeit in den letzten 24 h · Konsole ' + esc(VERSION);
    this.hinweis('');
  },
  hinweis(t){ $('optHinweis').innerHTML = t || ''; },

  /* ---------- Lernstand sichern / wiederherstellen ---------- */
  sichern(){
    const daten = {};
    this.schluessel(localStorage).forEach(k => { daten[k] = localStorage.getItem(k); });
    const j = { format: 'lernkonsole-lernstand', formatVersion: 1, erstellt: new Date().toISOString(), konsole: VERSION, daten };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' }));
    a.download = 'lernstand_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.hinweis('Lernstand gespeichert (' + Object.keys(daten).length + ' Einträge). Die geladenen Pakete sind nicht enthalten – die Paketdateien selbst aufbewahren.');
  },
  async wiederherstellen(f){
    if(!f) return;
    let j;
    try{ j = JSON.parse(await f.text()); }catch(e){ this.hinweis('Die Datei ist keine gültige Lernstand-Datei.'); return; }
    if(!j || j.format !== 'lernkonsole-lernstand' || !j.daten || typeof j.daten !== 'object'){ this.hinweis('Die Datei ist keine Lernstand-Datei der Konsole.'); return; }
    const p = this.PRAEFIXE.concat(Object.values(Konsole.sektoren).map(d => d.speicher).filter(Boolean).map(s => s + '_'));
    let n = 0;
    try{ Object.entries(j.daten).forEach(([k, v]) => { if(typeof v === 'string' && p.some(x => k.startsWith(x))){ localStorage.setItem(k, v); n++; } }); }
    catch(e){ this.hinweis('Der Lernstand konnte nicht vollständig geschrieben werden (Speicher voll?).'); return; }
    this.hinweis(n + ' Einträge übernommen. Die Konsole wird neu geladen …');
    setTimeout(() => location.reload(), 900);
  },

  /* ---------- Trainingssession löschen ---------- */
  loeschenDialog(){
    SND.tap();
    const keys = this.schluessel(localStorage), pk = this.browserPakete();
    $('ldUmfang').innerHTML = '<li><b>' + keys.length + '</b> gespeicherte Einträge: Fortschritt und Bestwerte aller Sektoren, gelesene Lektionen, Asteroiden-Spiel, Lernverlauf für das Zertifikat, gesammelte Fehlermeldungen, Namen, Einstellungen und Ton.</li>' +
      '<li>Die Daten dieser Sitzung im Tab (sessionStorage).</li>' +
      (pk.length ? '<li>Wenn angehakt: <b>' + pk.length + '</b> im Browser gespeicherte Quadranten-Pakete (' + pk.map(p => '„' + esc(p.titel) + '“').join(', ') + ').</li>' : '');
    $('ldPakete').checked = true;
    $('ldPaketeZeile').style.display = pk.length ? '' : 'none';
    $('ldWort').value = '';
    $('ldLos').disabled = true;
    $('ldHinweis').textContent = '';
    $('loeschDlg').style.display = 'flex';
    $('ldWort').focus();
  },
  loeschenZu(){ $('loeschDlg').style.display = 'none'; },
  async loeschen(){
    if($('ldWort').value.trim().toUpperCase() !== this.WORT) return;
    $('ldLos').disabled = true; $('ldHinweis').textContent = 'Lösche …';
    [localStorage, sessionStorage].forEach(sp => this.schluessel(sp).forEach(k => { try{ sp.removeItem(k); }catch(e){} }));
    if($('ldPakete').checked && window.Pakete && Pakete.speicherLeeren){
      try{ await Pakete.speicherLeeren(); }catch(e){ $('ldHinweis').textContent = 'Die Pakete konnten nicht entfernt werden: ' + e.message; return; }
    }
    if(G && G.timer) clearInterval(G.timer);
    $('ldHinweis').textContent = 'Alle Daten gelöscht. Die Konsole startet neu …';
    setTimeout(() => { location.replace(location.pathname + location.search); }, 900);
  },

  init(){
    if(!$('scrOptionen')) return;
    this.anwenden();
    $('sOpt').addEventListener('click', () => this.oeffnen());
    $('optOhneZeit').addEventListener('change', () => { const o = store(this.KEY) || {}; o.ohneZeit = $('optOhneZeit').checked; store(this.KEY, o); this.anwenden();
      this.hinweis(o.ohneZeit ? 'Ab der nächsten Runde ohne Zeitdruck.' : 'Ab der nächsten Runde wieder mit Zeitdruck.'); });
    $('optZurueck').addEventListener('click', () => { SND.tap(); show(this.zurueck); });
    $('optFehlerAn').addEventListener('change', () => { store('tk_fehler_an', $('optFehlerAn').value.trim()); this.hinweis('Empfänger gespeichert.'); });
    $('optFehlerName').addEventListener('change', () => { store('tk_fehler_name', $('optFehlerName').value.trim().slice(0, 60)); this.hinweis('Name gespeichert.'); });
    $('optFehlerAlle').addEventListener('click', () => { if(window.Fehler) Fehler.alleHerunterladen(); });
    $('optFehlerLeer').addEventListener('click', e => {
      const b = e.currentTarget;
      if(b.dataset.sicher !== '1'){ b.dataset.sicher = '1'; b.textContent = 'Wirklich leeren?'; return; }
      b.dataset.sicher = ''; b.textContent = 'Liste leeren'; store('tk_fehler', []); this.zeichnen(); this.hinweis('Gesammelte Fehlermeldungen gelöscht.');
    });
    $('optSichern').addEventListener('click', () => this.sichern());
    const inp = $('optLernstandDatei');
    $('optLaden').addEventListener('click', () => inp.click());
    inp.addEventListener('change', () => { this.wiederherstellen(inp.files[0]); inp.value = ''; });
    $('optLoeschen').addEventListener('click', () => this.loeschenDialog());
    $('ldWort').addEventListener('input', () => { $('ldLos').disabled = $('ldWort').value.trim().toUpperCase() !== this.WORT; });
    $('ldWort').addEventListener('keydown', e => { if(e.key === 'Enter') this.loeschen(); });
    $('ldLos').addEventListener('click', () => this.loeschen());
    $('ldZu').addEventListener('click', () => this.loeschenZu());
    $('loeschDlg').addEventListener('click', e => { if(e.target.id === 'loeschDlg') this.loeschenZu(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && $('loeschDlg').style.display === 'flex') this.loeschenZu(); });
  }
};
window.OPT = OPT;
document.addEventListener('DOMContentLoaded', () => OPT.init());
