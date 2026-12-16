/* =====================================================================
   MATERIAL (TK-1.3)
   Knopf „Material“ am linken Rand (#sMat) öffnet die Seite #scrMaterial.
   Die Konsole liest Markdown-Archive direkt von GitHub (raw.githubusercontent.com
   erlaubt das Lesen aus jeder Seite, auch per Doppelklick unter file://),
   setzt sie selbst in HTML um und zeigt sie im LCARS-Stil.
   Kein Suchindex, keine Kopie: Es wird immer die aktuelle Datei geladen und
   nur den Links gefolgt. Neue Dateien in einem Archiv erscheinen von selbst.

   Archive in quadranten/verzeichnis.js:
     material: {
       knopf: true,                       // false blendet den Knopf aus
       archive: [{
         id: 'gcm', titel: 'Material GCM',
         repo: 'gruener-campus-malchow/material', zweig: 'main',
         start: 'index.md',               // Startdatei im Repository
         web: 'https://gcm.schule/material/'   // optional: dieselben Dateien im Netz
       }]
     }
   Weitere Archive lassen sich in den Optionen je Browser eintragen
   (localStorage tk_material_archive), z. B. mit einem GitHub-Link.

   Darstellung:
     - Markdown mit marked (lib/marked), Formeln mit KaTeX (lib/katex),
       beides lokal und erst bei Bedarf geladen.
     - Formeln: $$ … $$, \[ … \] abgesetzt; $ … $, \( … \) im Text.
     - *.slides.md sind Präsentationen: Folien getrennt durch ---, eine Folie
       nach der anderen (Pfeiltasten, Vollbild) oder alle untereinander.
     - [toc] wird zum Inhaltsverzeichnis.
     - Links auf .md-Dateien und Ordner des Archivs (relativ, über die web-Adresse
       oder github.com/…/blob/…) öffnen in der Konsole; Ordner → index.md, sonst README.md.
       Alles andere (PDF, fremde Seiten) öffnet in einem neuen Tab.
     - Bild-Hinweise im Alt-Text wie ![!white !round](…) werden zu Klassen.
     - HTML im Markdown wird bereinigt (keine Skripte, keine eigenen Stile).
   ===================================================================== */
const MAT = {
  KEY: 'tk_material_archive',
  RAW: 'https://raw.githubusercontent.com/',
  STANDARD: [{ id: 'gcm', titel: 'Material GCM', repo: 'gruener-campus-malchow/material', zweig: 'main', start: 'index.md', web: 'https://gcm.schule/material/' }],
  verlauf: [],          // besuchte Orte {a, p} für „Zurück“
  ort: null,            // aktueller Ort: {a: Archiv-id, p: Pfad im Repository}
  liste: false,         // Archivliste wird gezeigt
  zurueck: 'scrHome',
  folie: 0, alleFolien: false,

  /* ---------- Einstellungen und Archive ---------- */
  einstellung(){ return Konsole.material || {}; },
  aus(){ return this.einstellung().knopf === false; },
  eigene(){ const l = store(this.KEY); return Array.isArray(l) ? l.filter(a => a && a.repo) : []; },
  archive(){
    const fest = Array.isArray(this.einstellung().archive) ? this.einstellung().archive : this.STANDARD;
    const alle = fest.map(a => Object.assign({ fest: true }, a)).concat(this.eigene());
    alle.forEach((a, i) => { a.id = a.id || 'a' + i; a.zweig = a.zweig || 'main'; a.start = (a.start || 'index.md').replace(/^\/+/, ''); a.titel = a.titel || a.repo; if(a.web && !a.web.endsWith('/')) a.web += '/'; });
    return alle;
  },
  archiv(id){ return this.archive().find(a => a.id === id); },
  rohAdresse(a, p){ return this.RAW + a.repo + '/' + encodeURI(a.zweig) + '/' + p.split('/').map(encodeURIComponent).join('/'); },
  originalAdresse(a, p){ return a.web ? a.web + p : 'https://github.com/' + a.repo + '/blob/' + a.zweig + '/' + p; },

  // GitHub-Link oder „besitzer/repo“ → Archiv
  ausLink(text){
    text = (text || '').trim();
    let m = text.match(/^https?:\/\/github\.com\/([^/\s]+)\/([^/\s#?]+)(?:\/(?:blob|tree)\/([^/\s]+)\/?(\S*))?/i);
    if(!m) m = text.match(/^https?:\/\/raw\.githubusercontent\.com\/([^/\s]+)\/([^/\s]+)\/([^/\s]+)\/?(\S*)/i);
    if(!m){ const k = text.match(/^([\w.-]+)\/([\w.-]+)$/); if(k) m = [text, k[1], k[2], '', '']; }
    if(!m) return null;
    const repo = m[1] + '/' + m[2].replace(/\.git$/, '');
    let start = decodeURIComponent((m[4] || '').split('#')[0]);
    if(!start || start.endsWith('/')) start += 'index.md';
    return { id: 'e' + pruefsumme(repo + start), titel: repo, repo, zweig: m[3] || 'main', start };
  },

  /* ---------- Bibliotheken bei Bedarf laden ---------- */
  geladen: {},
  bibliothek(name){
    if(window[name]) return Promise.resolve(true);
    if(!this.geladen[name]) this.geladen[name] = (async () => {
      if(name === 'katex' && !document.querySelector('link[data-katex]')){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lib/katex/katex.min.css'; l.dataset.katex = '1'; document.head.appendChild(l); }
      return (await ladeSkript('lib/' + name + '/' + name + '.min.js', true)) && !!window[name];
    })();
    return this.geladen[name];
  },

  /* ---------- Öffnen und Navigieren ---------- */
  oeffnen(){
    if($('sMat').classList.contains('off')) return;
    SND.tap();
    if(G && G.timer) clearInterval(G.timer);
    const an = document.querySelector('.screen.on');
    if(an && an.id !== 'scrMaterial') this.zurueck = an.id;
    show('scrMaterial');
    if(!this.ort && !this.liste){ const l = this.archive(); if(l.length === 1) this.gehe({ a: l[0].id, p: l[0].start }); else this.uebersicht(); }
  },
  status(t){ $('matStatus').textContent = t || ''; },
  knoepfe(){
    const a = this.ort && this.archiv(this.ort.a);
    $('matZurueck').disabled = !this.verlauf.length;
    $('matStart').disabled = !a || this.ort.p === a.start;
    $('matHoch').disabled = !a || this.hoch(this.ort.p) === null;
    $('matArchive').style.display = this.archive().length > 1 ? '' : 'none';
    $('matFenster').disabled = !a; $('matNeu').disabled = !a;
  },
  merken(){ if(this.ort) this.verlauf.push({ a: this.ort.a, p: this.ort.p }); else if(this.liste) this.verlauf.push({ liste: true }); },

  // Liste der Archive
  uebersicht(neu){
    if(neu) this.merken();
    this.ort = null; this.liste = true;
    $('matTitel').textContent = 'Materialarchive';
    $('matPfad').textContent = 'Kursmaterial';
    const l = this.archive();
    $('matInhalt').innerHTML = l.length ? '<ul class="matlinks">' + l.map(a => '<li><a href="#" data-archiv="' + esc(a.id) + '">' + esc(a.titel) + '</a></li>').join('') + '</ul>' +
      '<p class="muted sm">Weitere Archive lassen sich unter <b>Optionen → Kursmaterial</b> eintragen.</p>' : '<p class="muted">Kein Archiv eingetragen (Optionen → Kursmaterial).</p>';
    this.status(''); this.knoepfe();
  },

  async gehe(ort, neu){
    const a = this.archiv(ort.a);
    if(!a){ this.uebersicht(); return; }
    if(neu !== false && (this.ort || this.liste) && !(this.ort && this.ort.a === ort.a && this.ort.p === ort.p)) this.merken();
    this.liste = false;
    const ich = this.ort = { a: a.id, p: ort.p, anker: ort.anker };
    this.status('Lade …');
    let p = ort.p, text = null, fehler = '';
    const kandidaten = p === '' || p.endsWith('/') ? [p + 'index.md', p + 'README.md'] : /\.(md|markdown)$/i.test(p) ? [p] : [p + '/index.md', p + '/README.md', p];
    for(const k of kandidaten){
      try{
        const r = await fetch(this.rohAdresse(a, k), { cache: 'no-cache' });
        if(r.ok){ text = await r.text(); p = k; break; }
        fehler = 'GitHub meldet ' + r.status + (r.status === 404 ? ' (Datei nicht gefunden)' : '') + '.';
      }catch(e){ fehler = 'Keine Verbindung zu GitHub (raw.githubusercontent.com).'; }
    }
    if(this.ort !== ich) return;   // inzwischen woanders hin geklickt
    ich.p = p;
    const box = $('matInhalt');
    if(text == null){
      this.status('');
      box.innerHTML = '<div class="merke warn"><h3>Seite nicht erreichbar</h3><p>' + esc(a.repo + ' · ' + ort.p) + '</p><p>' + esc(fehler) + '</p></div>';
      this.kopf(a, ort.p, 'Kursmaterial'); this.knoepfe(); return;
    }
    let titel = '', knoten;
    try{ ({ titel, knoten } = await this.darstellen(text, a, p)); }
    catch(e){ box.innerHTML = '<div class="merke warn"><h3>Darstellung fehlgeschlagen</h3><p>' + esc(e.message) + '</p></div>'; this.status(''); this.knoepfe(); return; }
    if(this.ort !== ich) return;
    box.innerHTML = ''; box.appendChild(knoten);
    this.kopf(a, p, titel || p.split('/').pop().replace(/\.(slides\.)?md$/i, '').replace(/_/g, ' '));
    this.status(''); this.knoepfe();
    if(box.querySelector('.folien')){ this.folie = 0; this.folienZeigen(); }
    window.scrollTo({ top: 0 });
    if(ort.anker){ const z = this.ziel(ort.anker); if(z) z.scrollIntoView(); }
  },
  kopf(a, p, titel){
    $('matTitel').textContent = titel;
    $('matPfad').textContent = a.titel + ' · /' + p.replace(/(^|\/)(index|README)\.md$/i, '$1');
  },
  ziel(anker){
    const box = $('matInhalt'); anker = decodeURIComponent(anker);
    return box.querySelector('[id="' + CSS.escape(anker) + '"]') || box.querySelector('[id="' + CSS.escape(this.slug(anker)) + '"]');
  },
  hoch(p){
    const ordner = p.replace(/[^/]*$/, '');                    // Ordner der Datei
    if(!/(^|\/)(index|README)\.md$/i.test(p)) return ordner;    // Datei → Übersicht ihres Ordners
    if(!ordner) return null;
    return ordner.replace(/[^/]+\/$/, '');                     // Übersicht → übergeordneter Ordner
  },

  /* ---------- Präsentation (*.slides.md) ---------- */
  folienZeigen(){
    const box = $('matInhalt'), wrap = box.querySelector('.folien'); if(!wrap) return;
    const f = [...wrap.querySelectorAll('section.folie')], n = f.length;
    this.folie = Math.max(0, Math.min(n - 1, this.folie));
    wrap.classList.toggle('alle', this.alleFolien);
    f.forEach((s, i) => s.classList.toggle('on', i === this.folie));
    const nav = box.querySelector('.folnav');
    nav.querySelector('.folpos').textContent = this.alleFolien ? n + ' Folien' : 'Folie ' + (this.folie + 1) + ' / ' + n;
    nav.querySelector('[data-fol="-1"]').disabled = this.alleFolien || this.folie === 0;
    nav.querySelector('[data-fol="1"]').disabled = this.alleFolien || this.folie === n - 1;
    nav.querySelector('[data-fol="alle"]').textContent = this.alleFolien ? 'Präsentation' : 'Alle Folien';
    nav.querySelector('[data-fol="voll"]').style.display = this.alleFolien ? 'none' : '';
    const bar = nav.querySelector('.folbar i'); if(bar) bar.style.width = (n > 1 ? this.folie / (n - 1) * 100 : 100) + '%';
  },
  folieWeiter(d){ const wrap = $('matInhalt').querySelector('.folien'); if(!wrap || this.alleFolien) return; const alt = this.folie; this.folie += d; this.folienZeigen(); if(alt !== this.folie){ SND.tap(); if(!document.fullscreenElement) wrap.scrollIntoView({ block: 'nearest' }); } },

  /* ---------- Link im Archiv auflösen: {a, p, anker, seite, hier} oder null ---------- */
  aufloesen(href, a, p){
    if(!href) return null;
    if(href.startsWith('#')) return { a: a.id, p, anker: href.slice(1), hier: true };
    let u; try{ u = new URL(href, 'https://archiv.invalid/' + p); }catch(e){ return null; }
    const ohneAnker = u.href.split('#')[0];
    let pfad = null, ziel = a;
    if(u.host === 'archiv.invalid') pfad = decodeURIComponent(u.pathname.slice(1));
    else for(const b of this.archive()){
      if(b.web && (ohneAnker.startsWith(b.web) || ohneAnker === b.web.slice(0, -1))){ pfad = decodeURIComponent(ohneAnker.slice(b.web.length)); ziel = b; break; }
      const gh = ohneAnker.match(/^https?:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|tree)\/([^/]+)\/(.*)$/i);
      if(gh && gh[1].toLowerCase() === b.repo.toLowerCase()){ pfad = decodeURIComponent(gh[3]); ziel = b; break; }
    }
    if(pfad === null) return null;
    const anker = u.hash ? u.hash.slice(1) : '';
    const name = pfad.split('/').pop();
    const seite = pfad === '' || pfad.endsWith('/') || /\.(md|markdown)$/i.test(pfad) || !/\.[a-z0-9]{1,5}$/i.test(name);
    return { a: ziel.id, p: pfad, anker, seite, hier: ziel.id === a.id && pfad === p };
  },

  /* ---------- Markdown → HTML ---------- */
  slug(t){ return String(t).toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-'); },
  async darstellen(text, a, p){
    text = text.replace(/\r\n?/g, '\n');
    let fmTitel = '';
    const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
    if(fm && /^\w[\w-]*:/m.test(fm[1])){ const t = fm[1].match(/^title:\s*(.+)$/m); if(t) fmTitel = t[1].replace(/^["']|["']$/g, ''); text = text.slice(fm[0].length); }
    text = text.replace(/<!--[\s\S]*?-->/g, '');
    const mitFormeln = /\$|\\\(|\\\[/.test(text);
    const [okM, okK] = await Promise.all([this.bibliothek('marked'), mitFormeln ? this.bibliothek('katex') : Promise.resolve(false)]);
    if(!okM) throw new Error('lib/marked/marked.min.js fehlt.');
    const folien = /\.slides\.md$/i.test(p);
    let inhalt;
    if(folien){
      const teile = this.folienTeilen(text);
      inhalt = '<div class="folien">' + teile.map((t, i) => '<section class="folie"><span class="folnr">' + (i + 1) + '</span>' + this.markdown(t, okK) + '</section>').join('') + '</div>';
    } else inhalt = this.markdown(text, okK);
    const tpl = document.createElement('template');
    tpl.innerHTML = inhalt;
    const frag = tpl.content;
    // Titel: einzige Hauptüberschrift ganz oben (steht dann nur im Kopf), sonst Front-Matter-Titel
    let titel = fmTitel.replace(/\s+[–-]\s+[^–-]*$/, '');
    const erstes = frag.firstElementChild;
    if(!folien && erstes && erstes.tagName === 'H1'){ titel = erstes.textContent; erstes.remove(); }
    else if(folien && !titel){ const h = frag.querySelector('h1,h2'); if(h) titel = h.textContent; }
    // Überschriften-IDs und [toc]
    const ids = {};
    frag.querySelectorAll('h1,h2,h3,h4').forEach(h => { let s = this.slug(h.textContent) || 'abschnitt'; if(ids[s] != null){ ids[s]++; s += '-' + ids[s]; } else ids[s] = 0; h.id = s; });
    frag.querySelectorAll('p').forEach(el => { if(/^\s*\[toc\]\s*$/i.test(el.textContent)) el.replaceWith(this.inhaltsverzeichnis(frag)); });
    const knoten = this.bereinigen(frag, a, p);
    if(folien){
      const nav = document.createElement('div'); nav.className = 'folnav';
      nav.innerHTML = '<button class="pill l" data-fol="-1">◀ Zurück</button><span class="folpos"></span><button class="pill" data-fol="1">Weiter ▶</button>' +
        '<span class="sp"></span><button class="mini" data-fol="voll" title="Präsentation im Vollbild (Esc beendet)">Vollbild</button><button class="mini" data-fol="alle"></button>' +
        '<div class="folbar"><i></i></div>';
      knoten.querySelector('.folien').prepend(nav);
    }
    return { titel: titel.trim(), knoten };
  },
  folienTeilen(text){
    const teile = [], zeilen = text.split('\n'); let buf = [], zaun = null;
    for(const z of zeilen){
      const f = z.match(/^\s*(```|~~~)/);
      if(f) zaun = zaun === f[1] ? null : zaun || f[1];
      if(!zaun && /^\s*-{3,}\s*$/.test(z)){ if(buf.join('').trim()) teile.push(buf.join('\n')); buf = []; continue; }
      buf.push(z);
    }
    if(buf.join('').trim()) teile.push(buf.join('\n'));
    return teile.length ? teile : [text];
  },
  inhaltsverzeichnis(frag){
    const div = document.createElement('div'); div.id = 'toc';
    const wurzel = document.createElement('ul'); let h1li = null, h1ul = null;
    frag.querySelectorAll('h1,h2').forEach(h => {
      const li = document.createElement('li'); const a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a);
      if(h.tagName === 'H1'){ wurzel.appendChild(li); h1li = li; h1ul = null; }
      else if(h1li){ if(!h1ul){ h1ul = document.createElement('ul'); h1li.appendChild(h1ul); } h1ul.appendChild(li); }
      else wurzel.appendChild(li);
    });
    div.appendChild(wurzel); return div;
  },
  // marked mit Formel-Erweiterung: Formeln werden vor der Markdown-Umsetzung herausgenommen
  markdown(md, katexDa){
    this._katex = katexDa;
    if(!this.parser){
      const self = this;
      const setzen = (tex, block) => {
        tex = tex.trim();
        if(!self._katex) return '<span class="formel' + (block ? ' block' : '') + '">' + esc(tex) + '</span>';
        try{ return window.katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: 'ignore', trust: false }); }
        catch(e){ return '<span class="formel">' + esc(tex) + '</span>'; }
      };
      this.parser = new window.marked.Marked({ gfm: true, breaks: false });
      this.parser.use({ extensions: [
        { name: 'formelBlock', level: 'block',
          start(src){ const m = src.match(/^ {0,3}(\$\$|\\\[)/m); return m ? m.index : undefined; },
          tokenizer(src){ const m = src.match(/^ {0,3}\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/) || src.match(/^ {0,3}\\\[([\s\S]+?)\\\][ \t]*(?:\n|$)/); if(m) return { type: 'formelBlock', raw: m[0], tex: m[1] }; },
          renderer(t){ return setzen(t.tex, true) + '\n'; } },
        { name: 'formelText', level: 'inline',
          start(src){ const m = src.match(/\$|\\{1,2}\(|\\{1,2}\[/); return m ? m.index : undefined; },
          tokenizer(src){
            let m = src.match(/^\$\$([\s\S]+?)\$\$/) || src.match(/^\\\\\[([\s\S]+?)\\\\\]/) || src.match(/^\\\[([\s\S]+?)\\\]/);
            if(m) return { type: 'formelText', raw: m[0], tex: m[1], block: true };
            m = src.match(/^\\\\\(([\s\S]+?)\\\\\)/) || src.match(/^\\\(([\s\S]+?)\\\)/) || src.match(/^\$(?![\s$])((?:\\.|[^$\\\n])+?)(?<!\s)\$(?![\w$])/);
            if(m) return { type: 'formelText', raw: m[0], tex: m[1], block: false };
          },
          renderer(t){ return setzen(t.tex, t.block); } }
      ] });
    }
    return this.parser.parse(md);
  },

  /* ---------- Inhalt bereinigen, Bilder und Links anpassen ---------- */
  VERBOTEN: 'script,style,link,meta,base,iframe,frame,object,embed,form,input:not([type=checkbox]),button,select,textarea,noscript,template',
  bereinigen(frag, a, p){
    frag.querySelectorAll(this.VERBOTEN).forEach(e => e.remove());
    frag.querySelectorAll('*').forEach(e => {
      const inKatex = !!e.closest('.katex');
      [...e.attributes].forEach(at => {
        const n = at.name.toLowerCase();
        if(inKatex && (n === 'class' || n === 'style' || n.startsWith('aria-'))) return;
        if(n === 'class' && e.tagName === 'IMG'){ const k = at.value.split(/\s+/).filter(Boolean); e.removeAttribute('class'); k.forEach(c => e.classList.add('mat-' + c.toLowerCase())); }
        else if(n.startsWith('on') || n === 'style' || n === 'srcdoc' || n === 'srcset' || n === 'class' && !/^(katex|formel|folie|folnr|folien)/.test(at.value)) e.removeAttribute(at.name);
      });
      if(e.tagName === 'INPUT') e.setAttribute('disabled', '');
      if(e.tagName === 'IMG'){
        const s = e.getAttribute('src') || '';
        let abs = null;
        if(/^[a-z]+:/i.test(s)){ try{ abs = new URL(s); }catch(x){} }
        else {
          // Bilder aus dem Archiv: über die Webadresse, sonst über jsDelivr (GitHub liefert sie nicht als Bild aus)
          const z = this.aufloesen(s, a, p);
          if(z) abs = new URL(a.web ? a.web + z.p : 'https://cdn.jsdelivr.net/gh/' + a.repo + '@' + a.zweig + '/' + z.p);
        }
        if(!abs || !/^(https?|data):$/.test(abs.protocol) || abs.protocol === 'data:' && !/^data:image\//i.test(s)) e.removeAttribute('src');
        else e.setAttribute('src', abs.href);
        e.setAttribute('loading', 'lazy');
        const alt = e.getAttribute('alt') || '', flags = alt.match(/!([a-z-]+)/gi) || [];
        flags.forEach(f => e.classList.add('mat-' + f.slice(1).toLowerCase()));
        if(flags.length) e.setAttribute('alt', alt.replace(/!([a-z-]+)/gi, '').trim());
      }
      if(e.tagName === 'A'){
        const h = e.getAttribute('href');
        if(!h) return;
        const z = this.aufloesen(h, a, p);
        if(z && z.hier){ e.dataset.anker = z.anker || ''; e.setAttribute('href', '#' + (z.anker || '')); return; }
        if(z && z.seite){ e.dataset.ziel = JSON.stringify({ a: z.a, p: z.p, anker: z.anker }); e.setAttribute('href', this.originalAdresse(this.archiv(z.a), z.p)); e.classList.add('mat-intern'); return; }
        let abs = null;
        if(z){ const b = this.archiv(z.a); abs = new URL(b.web ? b.web + z.p : 'https://github.com/' + b.repo + '/blob/' + b.zweig + '/' + z.p); }
        else { try{ abs = new URL(h); }catch(x){} }
        if(!abs || !/^(https?|mailto):$/.test(abs.protocol)){ e.removeAttribute('href'); return; }
        e.setAttribute('href', abs.href); e.setAttribute('target', '_blank'); e.setAttribute('rel', 'noopener');
        e.classList.add('mat-extern'); if(/\.pdf$/i.test(abs.pathname)) e.classList.add('mat-pdf');
      }
    });
    // reine Linklisten (Übersichten) als LCARS-Knöpfe
    frag.querySelectorAll('ul').forEach(ul => {
      if(ul.closest('#toc')) return;
      const li = [...ul.children];
      if(li.length && li.every(l => l.tagName === 'LI' && l.children.length === 1 && l.firstElementChild.tagName === 'A' && l.textContent.trim() === l.firstElementChild.textContent.trim())) ul.classList.add('matlinks');
    });
    frag.querySelectorAll('table').forEach(t => { const w = document.createElement('div'); w.className = 'scroll'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    const div = document.createElement('div'); div.appendChild(frag); return div;
  },

  /* ---------- Optionen: Archive ---------- */
  optionenZeichnen(){
    const box = $('optMatListe'); if(!box) return;
    const l = this.archive();
    box.innerHTML = '<div class="pkliste">' + l.map(a => '<div class="pk"><b>' + esc(a.titel) + '</b> <span class="muted">' + esc(a.repo + ' · ' + a.zweig + ' · ' + a.start) + '</span>' +
      (a.fest ? ' <span class="vstand">fest eingetragen</span>' : ' <button class="mini" data-matweg="' + esc(a.id) + '">Entfernen</button>') + '</div>').join('') + '</div>';
    box.querySelectorAll('[data-matweg]').forEach(b => b.addEventListener('click', () => {
      store(this.KEY, this.eigene().filter(a => a.id !== b.dataset.matweg));
      this.ort = null; this.liste = false; this.verlauf = []; this.optionenZeichnen();
    }));
  },
  async archivHinzufuegen(){
    const feld = $('optMatNeu'), titel = $('optMatTitel');
    const melde = t => { if(window.OPT && OPT.hinweis) OPT.hinweis(esc(t)); };
    const a = this.ausLink(feld.value);
    if(!a){ melde('Bitte einen GitHub-Link eingeben, z. B. https://github.com/besitzer/repo/blob/main/index.md'); return; }
    if(titel.value.trim()) a.titel = titel.value.trim().slice(0, 60);
    if(this.archive().some(b => b.repo.toLowerCase() === a.repo.toLowerCase() && b.start === a.start)){ melde('Dieses Archiv ist schon eingetragen.'); return; }
    melde('Prüfe ' + a.repo + ' …');
    try{ const r = await fetch(this.rohAdresse(a, a.start), { cache: 'no-cache' }); if(!r.ok) throw new Error(r.status); }
    catch(e){ melde('Die Startdatei ' + a.start + ' wurde in ' + a.repo + ' (Zweig ' + a.zweig + ') nicht gefunden. Ist das Repository öffentlich?'); return; }
    store(this.KEY, this.eigene().concat([a]));
    feld.value = ''; titel.value = '';
    this.ort = null; this.liste = false; this.verlauf = []; this.optionenZeichnen();
    melde('Archiv „' + a.titel + '“ hinzugefügt.');
  },

  init(){
    if(!$('sMat')) return;
    $('sMat').addEventListener('click', () => this.oeffnen());
    $('matInhalt').addEventListener('click', e => {
      const fb = e.target.closest('[data-fol]');
      if(fb){
        const w = fb.dataset.fol, wrap = $('matInhalt').querySelector('.folien');
        if(w === 'alle'){ SND.tap(); this.alleFolien = !this.alleFolien; this.folienZeigen(); }
        else if(w === 'voll'){ if(document.fullscreenElement) document.exitFullscreen(); else if(wrap && wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {}); }
        else this.folieWeiter(+w);
        return;
      }
      const ar = e.target.closest('[data-archiv]');
      if(ar){ e.preventDefault(); SND.tap(); const a = this.archiv(ar.dataset.archiv); if(a) this.gehe({ a: a.id, p: a.start }); return; }
      const l = e.target.closest('a'); if(!l) return;
      if(l.dataset.ziel){ if(e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); SND.tap(); this.gehe(JSON.parse(l.dataset.ziel)); }
      else if(l.dataset.anker !== undefined){ e.preventDefault(); const z = this.ziel(l.dataset.anker); if(z) z.scrollIntoView({ behavior: 'smooth' }); }
    });
    document.addEventListener('keydown', e => {
      if(!$('scrMaterial').classList.contains('on') || this.alleFolien || !$('matInhalt').querySelector('.folien')) return;
      if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
      if(['ArrowRight', 'PageDown', ' '].includes(e.key)){ e.preventDefault(); this.folieWeiter(1); }
      else if(['ArrowLeft', 'PageUp'].includes(e.key)){ e.preventDefault(); this.folieWeiter(-1); }
      else if(e.key === 'Home'){ e.preventDefault(); this.folie = 0; this.folienZeigen(); }
      else if(e.key === 'End'){ e.preventDefault(); this.folie = 1e9; this.folienZeigen(); }
    });
    $('matZurueck').addEventListener('click', () => {
      if(!this.verlauf.length) return; SND.tap();
      const z = this.verlauf.pop();
      if(z.liste) this.uebersicht(); else this.gehe(z, false);
    });
    $('matHoch').addEventListener('click', () => { if(!this.ort) return; const h = this.hoch(this.ort.p); if(h !== null){ SND.tap(); this.gehe({ a: this.ort.a, p: h }); } });
    $('matStart').addEventListener('click', () => { const a = this.ort && this.archiv(this.ort.a); if(a){ SND.tap(); this.gehe({ a: a.id, p: a.start }); } });
    $('matArchive').addEventListener('click', () => { SND.tap(); this.uebersicht(true); });
    $('matNeu').addEventListener('click', () => { if(this.ort){ SND.tap(); this.gehe(this.ort, false); } });
    $('matFenster').addEventListener('click', () => { const a = this.ort && this.archiv(this.ort.a); if(a) window.open(this.originalAdresse(a, this.ort.p), '_blank', 'noopener'); });
    $('matKonsole').addEventListener('click', () => { SND.tap(); show(this.zurueck === 'scrMaterial' ? 'scrHome' : this.zurueck); });
    if($('optMatDazu')) $('optMatDazu').addEventListener('click', () => this.archivHinzufuegen());
    if($('sOpt')) $('sOpt').addEventListener('click', () => this.optionenZeichnen());
  }
};
window.MAT = MAT;
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => MAT.init()); else MAT.init();
