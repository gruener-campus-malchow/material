/* =====================================================================
   FEHLER MELDEN
   Knopf „Fehler melden“ bei jeder Aufgabe (Frage und Rückblick).
   Die Meldung wird
     1. als E-Mail vorbereitet (mailto:, Empfänger trägt der Trainee selbst ein),
        mit einem maschinenlesbaren JSON-Block am Ende,
     2. als JSON-Datei gespeichert: in einen gewählten Ordner (Chrome/Edge)
        oder als Download,
     3. im Browser gesammelt (localStorage tk_fehler), damit man alle
        Meldungen später auf einmal herunterladen kann.
   Auslesen: python3 werkzeuge/fehlermeldungen-auslesen.py ORDNER
   Benutzt aus konsole.js: $, esc, S, G, VERSION, store, Konsole.
   ===================================================================== */
'use strict';
const Fehler = {
  KEY: 'tk_fehler', AN: 'tk_fehler_an', START: '-----BEGIN LERNKONSOLE-FEHLER-----', ENDE: '-----END LERNKONSOLE-FEHLER-----',
  KATEGORIEN: ['Fachlicher Fehler', 'Lösung/Erwartungshorizont falsch', 'Tippfehler/Formulierung', 'Darstellung/Bild', 'Quelle falsch', 'Sonstiges'],
  q: null,

  /* von renderQ aufgerufen: aktuelle Aufgabe merken */
  knopf(q){ this.q = q; const b = $('btnMelden'); if(b) b.style.display = Konsole.fehlerMeldung && Konsole.fehlerMeldung.knopf === false ? 'none' : ''; },

  zuordnung(q, ort){
    const pk = S.paket && Konsole.pakete[S.paket];
    const id = (S.quadrant || '') + '/' + S.id + '/' + q.uid;
    return {
      schluessel: id,
      quadrant: S.quadrant || '',
      paket: pk ? { id: pk.id, version: pk.version } : null,
      sektor: { id: S.id, titel: S.titel, version: S.version || '', datei: S.datei || '' },
      aufgabe: { id: q.uid, index: q.id, rev: q.rev || 0, typ: q.t, thema: q.c, text: String(q.q || '').slice(0, 240), quelle: q.quelle || null },
      konsole: VERSION, ort
    };
  },

  oeffnen(q, ort){
    q = q || this.q; if(!q || !S) return;
    if(G && G.timer && !G.answered){ G.paused = true; this.pausiert = true; }
    const z = this.zuordnung(q, ort || 'aufgabe');
    this.aktuell = { q, z };
    const dlg = $('fehlerDlg');
    $('fdZuordnung').innerHTML = '<b>' + esc(z.schluessel) + '</b><br>' + esc(S.titel) + (S.version ? ' · Version ' + esc(S.version) : '') + (z.aufgabe.rev ? ' · rev ' + z.aufgabe.rev : '') +
      (q.quelle && window.ABI ? '<br>' + esc(ABI.quelleText(q.quelle)) : '') + '<br><i>' + esc(z.aufgabe.text.slice(0, 160)) + (z.aufgabe.text.length > 160 ? ' …' : '') + '</i>';
    $('fdKat').innerHTML = this.KATEGORIEN.map(k => '<option>' + esc(k) + '</option>').join('');
    $('fdText').value = '';
    $('fdAn').value = store(this.AN) || '';
    $('fdName').value = store('tk_fehler_name') || '';
    $('fdHinweis').textContent = '';
    $('fdOrdner').style.display = window.showDirectoryPicker ? '' : 'none';
    this.zeigeAnzahl();
    dlg.style.display = 'flex';
    $('fdText').focus();
  },
  schliessen(){
    $('fehlerDlg').style.display = 'none';
    if(this.pausiert && G){ G.paused = false; } this.pausiert = false;
  },
  zeigeAnzahl(){
    const n = (store(this.KEY) || []).length;
    $('fdAlle').style.display = n ? '' : 'none';
    $('fdAlle').textContent = 'Alle ' + n + ' Meldungen dieses Browsers herunterladen';
  },

  meldung(){
    const text = $('fdText').value.trim(), an = $('fdAn').value.trim();
    if(text.length < 10){ $('fdHinweis').textContent = 'Bitte beschreibe den Fehler kurz (mindestens 10 Zeichen).'; $('fdText').focus(); return null; }
    if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(an)){ $('fdHinweis').textContent = 'Bitte gib die E-Mail-Adresse ein, an die die Meldung gehen soll (z. B. deiner Lehrkraft).'; $('fdAn').focus(); return null; }
    store(this.AN, an);
    const name = $('fdName').value.trim().slice(0, 60); store('tk_fehler_name', name);
    const jetzt = new Date();
    const m = Object.assign({ format: 'lernkonsole-fehler', formatVersion: 1,
      meldungId: 'F' + jetzt.toISOString().replace(/\D/g, '').slice(0, 14) + '-' + Math.random().toString(36).slice(2, 6),
      zeit: jetzt.toISOString(), kategorie: $('fdKat').value, beschreibung: text.slice(0, 1500), name }, this.aktuell.z);
    return { m, an };
  },
  dateiname(m){ return 'fehler_' + m.sektor.id + '_' + m.aufgabe.id + '_' + m.zeit.replace(/[-:]/g, '').slice(0, 15) + '.json'; },
  merken(m){ const l = store(this.KEY) || []; l.push(m); store(this.KEY, l.slice(-300)); },

  mailText(m){
    return 'Fehlermeldung LernKonsole\n\n' +
      'Aufgabe: ' + m.schluessel + '\n' +
      'Sektor: ' + m.sektor.titel + (m.sektor.version ? ' (Version ' + m.sektor.version + ')' : '') + '\n' +
      (m.aufgabe.quelle && window.ABI ? 'Quelle: ' + ABI.quelleText(m.aufgabe.quelle) + '\n' : '') +
      'Aufgabentext: ' + m.aufgabe.text.slice(0, 160) + '\n' +
      'Art: ' + m.kategorie + '\n' + (m.name ? 'Von: ' + m.name + '\n' : '') +
      '\nBeschreibung:\n' + m.beschreibung + '\n\n' +
      '(Der folgende Block ist für die automatische Auswertung, bitte nicht ändern.)\n' + this.START + '\n' + JSON.stringify(m) + '\n' + this.ENDE + '\n';
  },

  async senden(){
    const r = this.meldung(); if(!r) return;
    const { m, an } = r;
    this.merken(m);
    const betreff = '[LernKonsole] Fehler in ' + m.schluessel;
    let body = this.mailText(m);
    if(body.length > 1800) body = body.replace(JSON.stringify(m), JSON.stringify(Object.assign({}, m, { aufgabe: Object.assign({}, m.aufgabe, { text: m.aufgabe.text.slice(0, 80) }) })));
    const url = 'mailto:' + encodeURIComponent(an).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(body);
    const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    $('fdHinweis').textContent = 'Dein Mailprogramm öffnet sich mit der fertigen Nachricht. Falls nicht: „Als Datei speichern“ und die Datei per Mail schicken.';
    this.zeigeAnzahl();
  },

  async speichern(inOrdner){
    const r = this.meldung(); if(!r) return;
    const { m } = r;
    this.merken(m);
    const json = JSON.stringify(m, null, 2), name = this.dateiname(m);
    if(inOrdner && window.showDirectoryPicker){
      try{
        let dir = this.ordner;
        if(!dir || (await dir.queryPermission({ mode: 'readwrite' })) !== 'granted'){
          dir = this.ordner = await window.showDirectoryPicker({ id: 'lernkonsole-fehler', mode: 'readwrite' });
        }
        const fh = await dir.getFileHandle(name, { create: true });
        const w = await fh.createWritable(); await w.write(json); await w.close();
        $('fdHinweis').textContent = 'Gespeichert im Ordner „' + dir.name + '“ als ' + name + '.';
        this.zeigeAnzahl();
        return;
      }catch(e){ if(e && e.name === 'AbortError'){ $('fdHinweis').textContent = 'Kein Ordner gewählt.'; return; } }
    }
    this.download(name, json);
    $('fdHinweis').textContent = 'Als ' + name + ' heruntergeladen (Download-Ordner).';
    this.zeigeAnzahl();
  },
  download(name, text){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  alleHerunterladen(){
    const l = store(this.KEY) || []; if(!l.length) return;
    this.download('fehlermeldungen_' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ format: 'lernkonsole-fehlerliste', formatVersion: 1, meldungen: l }, null, 2));
  },

  init(){
    if(!$('fehlerDlg')) return;
    $('btnMelden').addEventListener('click', () => this.oeffnen(this.q, 'aufgabe'));
    $('fdMail').addEventListener('click', () => this.senden());
    $('fdDatei').addEventListener('click', () => this.speichern(false));
    $('fdOrdner').addEventListener('click', () => this.speichern(true));
    $('fdAlle').addEventListener('click', () => this.alleHerunterladen());
    $('fdZu').addEventListener('click', () => this.schliessen());
    $('fehlerDlg').addEventListener('click', e => { if(e.target.id === 'fehlerDlg') this.schliessen(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && $('fehlerDlg').style.display === 'flex') this.schliessen(); });
    // Rückblick nach der Runde: Knopf je Aufgabe
    $('endReview').addEventListener('click', e => { const b = e.target.closest('[data-melde]'); if(b && G) this.oeffnen(G.log[+b.dataset.melde].q, 'rueckblick'); });
  }
};
window.Fehler = Fehler;
document.addEventListener('DOMContentLoaded', () => Fehler.init());
