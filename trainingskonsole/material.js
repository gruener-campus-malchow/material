/* =====================================================================
   MATERIAL (TK-1.3)
   Knopf „Material“ am linken Rand (#sMat) öffnet die Seite #scrMaterial.
   Dort wird das Kursmaterial vom Server gelesen und im LCARS-Stil der
   Konsole gezeigt. Es gibt keinen Suchindex und keine Kopie: Die Konsole
   lädt immer die aktuelle Seite und folgt nur ihren Links. Neue Dateien
   in der Sammlung erscheinen dadurch von selbst.

   Voraussetzung: Die Konsole liegt auf demselben Server wie das Material
   (Browser erlauben das Lesen fremder Seiten sonst nicht). Unter file://
   (Doppelklick) zeigt die Ansicht nur einen Hinweis.

   Einstellung in quadranten/verzeichnis.js:
     material: { start: '../', titel: 'Kursmaterial' }
       start  – Startseite des Materials, relativ zur Konsole oder absolut
                (z. B. '/material/2027/physik/lk12/'). Standard: '../'
                (die Konsole liegt in einem Unterordner des Materials).
       knopf  – false blendet den Knopf aus.
   Die Startadresse lässt sich in den Optionen je Browser ändern
   (localStorage tk_material_start).

   Darstellung:
     - Liefert der Server HTML (aus Markdown erzeugt), wird der Inhalt
       übernommen, Skripte und eigene Stile werden entfernt, das LCARS-CSS
       (#matInhalt in index.html) gestaltet ihn neu.
     - Liefert er rohes Markdown, wird es hier einfach in HTML umgesetzt.
     - Links auf .md-Dateien und Ordner im Materialbereich öffnen in der
       Konsole, alles andere (PDF, fremde Seiten) in einem neuen Tab.
     - Bild-Hinweise im Alt-Text wie ![!white !round](…) werden zu Klassen.
   ===================================================================== */
const MAT = {
  KEY: 'tk_material_start',
  verlauf: [],          // besuchte Adressen (für „Zurück“)
  aktuell: null,
  zurueck: 'scrHome',

  einstellung(){ return Konsole.material || {}; },
  aus(){ return this.einstellung().knopf === false; },
  startAdresse(){
    const eigen = (store(this.KEY) || '').trim();
    const s = eigen || this.einstellung().start || '../';
    try{ return new URL(s, location.href).href; }catch(e){ return null; }
  },
  // Bereich, in dem Links in der Konsole geöffnet werden: der Ordner der Startseite
  bereich(){ const s = this.startAdresse(); return s ? s.replace(/[^/]*$/, '') : ''; },
  imBereich(url){ return url.origin === location.origin && url.href.startsWith(this.bereich()); },
  istSeite(url){ const p = url.pathname; return /\/$/.test(p) || /\.(md|markdown|html?)$/i.test(p) || !/\.[a-z0-9]{1,5}$/i.test(p); },

  oeffnen(){
    if($('sMat').classList.contains('off')) return;
    SND.tap();
    if(G && G.timer) clearInterval(G.timer);
    const an = document.querySelector('.screen.on');
    if(an && an.id !== 'scrMaterial') this.zurueck = an.id;
    show('scrMaterial');
    if(!this.aktuell) this.laden(this.startAdresse(), true);
  },

  status(t){ $('matStatus').textContent = t || ''; },

  async laden(adresse, neu){
    const box = $('matInhalt');
    if(!adresse){ box.innerHTML = '<p class="muted">Keine gültige Startadresse eingestellt (Optionen → Kursmaterial).</p>'; return; }
    if(!location.protocol.startsWith('http')){
      box.innerHTML = '<div class="merke warn"><h3>Nur auf dem Server</h3><p>Das Kursmaterial kann nur angezeigt werden, wenn die Konsole über den Webserver aufgerufen wird, auf dem auch das Material liegt (z. B. <code>https://gcm.schule/material/…/konsole/</code>). Per Doppelklick geöffnet darf der Browser fremde Seiten nicht lesen.</p>' +
        '<p><a href="' + esc(this.einstellung().start && /^https?:/.test(this.einstellung().start) ? this.einstellung().start : 'https://gcm.schule/material/') + '" target="_blank" rel="noopener">Material im normalen Browserfenster öffnen</a></p></div>';
      this.kopf('Kursmaterial', '');
      return;
    }
    if(neu && this.aktuell && this.aktuell !== adresse) this.verlauf.push(this.aktuell);
    this.aktuell = adresse;
    this.status('Lade …');
    let text, typ;
    try{
      const r = await fetch(adresse, { cache: 'no-cache', credentials: 'same-origin' });
      if(!r.ok) throw new Error('Der Server meldet ' + r.status + '.');
      typ = (r.headers.get('content-type') || '').toLowerCase();
      text = await r.text();
    }catch(e){
      this.status('');
      box.innerHTML = '<div class="merke warn"><h3>Seite nicht erreichbar</h3><p>' + esc(adresse) + '</p><p>' + esc(e.message || 'Netzwerkfehler') +
        ' Liegt die Konsole auf einem anderen Server als das Material, lässt der Browser das Lesen nicht zu.</p></div>';
      this.kopf('Kursmaterial', adresse);
      $('matZurueck').disabled = !this.verlauf.length;
      return;
    }
    const url = new URL(adresse);
    const html = typ.includes('html') || /^\s*<(!doctype|html|head|body)/i.test(text);
    const { titel, knoten } = html ? this.ausHtml(text, url) : this.ausMarkdown(text, url);
    box.innerHTML = '';
    box.appendChild(knoten);
    await this.formeln(box);
    this.kopf(titel, adresse);
    this.status('');
    $('matZurueck').disabled = !this.verlauf.length;
    $('matStart').disabled = adresse === this.startAdresse();
    const hoch = this.hoch(url); $('matHoch').disabled = !hoch;
    window.scrollTo({ top: 0 });
    if(url.hash){ const z = box.querySelector('[id="' + CSS.escape(decodeURIComponent(url.hash.slice(1))) + '"]'); if(z) z.scrollIntoView(); }
  },

  kopf(titel, adresse){
    $('matTitel').textContent = titel || 'Kursmaterial';
    let pfad = '';
    if(adresse){ try{ const u = new URL(adresse); pfad = decodeURIComponent(u.pathname); }catch(e){ pfad = adresse; } }
    $('matPfad').textContent = pfad ? 'Kursmaterial · ' + pfad : 'Kursmaterial';
  },

  // übergeordneter Ordner, solange er im Materialbereich liegt
  hoch(url){
    const p = url.pathname.endsWith('/') ? url.pathname.replace(/[^/]+\/$/, '') : url.pathname.replace(/[^/]*$/, '');
    const u = new URL(p, url.origin);
    return u.href !== url.href && this.imBereich(u) ? u.href : null;
  },

  /* ---------- HTML vom Server übernehmen ---------- */
  ausHtml(text, url){
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const wurzel = doc.querySelector('main, article, .markdown-body, #content, .content') || doc.body;
    const tpl = document.createElement('template');
    tpl.innerHTML = wurzel ? wurzel.innerHTML : '';
    // gcm.schule: <md-title> ist die Seitenüberschrift, .breadcrumbs der Pfad – beides zeigt die Konsole im eigenen Kopf
    const mt = tpl.content.querySelector('md-title');
    tpl.content.querySelectorAll('.breadcrumbs, a.anchor').forEach(e => e.remove());
    // Titel: <md-title>, sonst die erste Hauptüberschrift (sie steht dann nur im Kopf), sonst der Dateiname
    let titel = mt ? mt.textContent : '';
    const h1 = !titel && tpl.content.querySelector('h1');
    if(h1 && tpl.content.querySelectorAll('h1').length === 1){ titel = h1.textContent; h1.remove(); }
    if(!titel) titel = (doc.title || '').replace(/\s+[–-]\s+[^–-]*$/, '').replace(/\.(slides\.)?md$/i, '').replace(/_/g, ' ');
    if(mt) mt.remove();
    return { titel: titel.trim(), knoten: this.bereinigen(tpl.content, url, true) };
  },

  /* ---------- rohes Markdown ---------- */
  ausMarkdown(text, url){
    let titel = '';
    text = text.replace(/\r\n?/g, '\n');
    const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
    if(fm){ const t = fm[1].match(/^title:\s*(.+)$/m); if(t) titel = t[1].replace(/^["']|["']$/g, '').replace(/\s+[–-]\s+.*$/, ''); text = text.slice(fm[0].length); }
    const html = this.md(text);
    const tpl = document.createElement('template'); tpl.innerHTML = html;
    const h1s = tpl.content.querySelectorAll('h1');
    if(h1s.length === 1){ titel = h1s[0].textContent; h1s[0].remove(); }
    return { titel: (titel || decodeURIComponent(url.pathname.split('/').pop()).replace(/\.(slides\.)?md$/i, '').replace(/_/g, ' ')).trim(), knoten: this.bereinigen(tpl.content, url, true) };
  },

  // kleiner Markdown-Umsetzer: Überschriften, Absätze, Listen, Zitate, Code, Tabellen, Bilder, Links, Formeln bleiben als Text
  md(src){
    const zeilen = src.split('\n'), aus = [];
    const inl = s => {
      const code = [];
      s = s.replace(/`([^`]+)`/g, (m, c) => { code.push(c); return '\u0000' + (code.length - 1) + '\u0000'; });
      const mathe = [];   // Formeln vor *, _ usw. schützen
      s = s.replace(/\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|\$(?!\s)[^$\n]+?(?<!\s)\$/g, m => { mathe.push(m); return '\u0001' + (mathe.length - 1) + '\u0001'; });
      s = esc(s);
      s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (m, alt, src, t) => '<img alt="' + alt + '" src="' + src + '"' + (t ? ' title="' + t + '"' : '') + '>');
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, '<a href="$2">$1</a>');
      s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1">$1</a>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>');
      s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>');
      s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
      s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => esc(mathe[+i]));
      return s.replace(/\u0000(\d+)\u0000/g, (m, i) => '<code>' + esc(code[+i]) + '</code>');
    };
    let i = 0;
    while(i < zeilen.length){
      let z = zeilen[i];
      if(/^\s*$/.test(z)){ i++; continue; }
      let m;
      if((m = z.match(/^(```|~~~)\s*(\S*)/))){
        const zaun = m[1], buf = []; i++;
        while(i < zeilen.length && !zeilen[i].startsWith(zaun)) buf.push(zeilen[i++]);
        i++; aus.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      if(/^\s*\$\$/.test(z)){
        const buf = [z]; if(!/\$\$.*\$\$/.test(z)){ i++; while(i < zeilen.length && !/\$\$/.test(zeilen[i])) buf.push(zeilen[i++]); if(i < zeilen.length) buf.push(zeilen[i]); }
        i++; aus.push('<p>$$' + esc(buf.join('\n').replace(/\$\$/g, '').trim()) + '$$</p>'); continue;
      }
      if((m = z.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))){ const n = m[1].length; aus.push('<h' + n + '>' + inl(m[2]) + '</h' + n + '>'); i++; continue; }
      if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(z)){ aus.push('<hr>'); i++; continue; }
      if(/^\s*>/.test(z)){
        const buf = []; while(i < zeilen.length && /^\s*>/.test(zeilen[i])) buf.push(zeilen[i++].replace(/^\s*>\s?/, ''));
        aus.push('<blockquote>' + this.md(buf.join('\n')) + '</blockquote>'); continue;
      }
      if(/^\s*\|.*\|\s*$/.test(z) && i + 1 < zeilen.length && /^\s*\|?\s*:?-{2,}/.test(zeilen[i + 1])){
        const zelle = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        const kopf = zelle(z); i += 2; const reihen = [];
        while(i < zeilen.length && /^\s*\|/.test(zeilen[i])) reihen.push(zelle(zeilen[i++]));
        aus.push('<table><thead><tr>' + kopf.map(c => '<th>' + inl(c) + '</th>').join('') + '</tr></thead><tbody>' +
          reihen.map(r => '<tr>' + r.map(c => '<td>' + inl(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>'); continue;
      }
      if((m = z.match(/^(\s*)([-*+]|\d+[.)])\s+/))){
        const geordnet = /\d/.test(m[2]), basis = m[1].length, punkte = [];
        while(i < zeilen.length){
          const l = zeilen[i], mm = l.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          if(mm && mm[1].length <= basis + 1){ punkte.push([mm[3]]); i++; }
          else if(punkte.length && /^\s+\S/.test(l)){ punkte[punkte.length - 1].push(l.replace(/^\s{1,4}/, '')); i++; }
          else if(/^\s*$/.test(l) && i + 1 < zeilen.length && /^(\s*)([-*+]|\d+[.)])\s+|^\s{2,}\S/.test(zeilen[i + 1])){ i++; }
          else break;
        }
        const tag = geordnet ? 'ol' : 'ul';
        aus.push('<' + tag + '>' + punkte.map(p => {
          const erste = p[0].replace(/^\[([ xX])\]\s+/, (mm, x) => (x === ' ' ? '☐ ' : '☑ '));
          return '<li>' + inl(erste) + (p.length > 1 ? this.md(p.slice(1).join('\n')) : '') + '</li>';
        }).join('') + '</' + tag + '>');
        continue;
      }
      const buf = [];
      while(i < zeilen.length && !/^\s*$/.test(zeilen[i]) && !/^(#{1,6}\s|```|~~~|\s*>|\s*([-*+]|\d+[.)])\s+|\s*\$\$)/.test(zeilen[i])) buf.push(zeilen[i++]);
      if(!buf.length){ buf.push(zeilen[i++]); }
      aus.push('<p>' + buf.map(inl).join('<br>') + '</p>');
    }
    return aus.join('\n');
  },

  /* ---------- Inhalt bereinigen und Links umbiegen ---------- */
  VERBOTEN: 'script,style,link,meta,base,iframe,frame,object,embed,form,input,button,select,textarea,noscript,template',
  bereinigen(frag, url, kopie){
    frag.querySelectorAll(this.VERBOTEN).forEach(e => e.remove());
    frag.querySelectorAll('*').forEach(e => {
      [...e.attributes].forEach(a => {
        const n = a.name.toLowerCase();
        if((n === 'class' || n === 'style' || n.startsWith('aria-')) && e.closest('.katex, mjx-container, .MathJax')) return;   // vom Server gesetzte Formeln unverändert lassen
        if(n === 'class' && e.tagName === 'IMG'){ const k = a.value.split(/\s+/).filter(Boolean); e.removeAttribute('class'); k.forEach(c => e.classList.add('mat-' + c.toLowerCase())); }
        else if(n.startsWith('on') || n === 'style' || n === 'srcdoc' || n === 'srcset' || n === 'class' && !/^(math|katex|formel)/.test(a.value)) e.removeAttribute(a.name);
      });
      if(e.tagName === 'IMG'){
        const s = e.getAttribute('src') || '';
        let abs = null; try{ abs = new URL(s, url); }catch(x){}
        if(!abs || !/^(https?|data):$/.test(abs.protocol) || abs.protocol === 'data:' && !/^data:image\//i.test(s)) e.removeAttribute('src');
        else e.setAttribute('src', abs.href);
        e.setAttribute('loading', 'lazy');
        // Hinweise im Alt-Text: ![!white !round Beschriftung](…)
        const alt = e.getAttribute('alt') || '';
        const flags = alt.match(/!([a-z-]+)/gi) || [];
        flags.forEach(f => e.classList.add('mat-' + f.slice(1).toLowerCase()));
        if(flags.length) e.setAttribute('alt', alt.replace(/!([a-z-]+)/gi, '').trim());
      }
      if(e.tagName === 'A'){
        const h = e.getAttribute('href');
        if(!h) return;
        if(h.startsWith('#')){ e.dataset.anker = h.slice(1); return; }
        let abs = null; try{ abs = new URL(h, url); }catch(x){}
        if(!abs || !/^https?:$/.test(abs.protocol) && abs.protocol !== 'mailto:'){ e.removeAttribute('href'); return; }
        // Sprungmarke auf derselben Seite (gcm.schule schreibt sie als volle Adresse)
        if(abs.hash && abs.href.split('#')[0] === url.href.split('#')[0]){ e.dataset.anker = decodeURIComponent(abs.hash.slice(1)); e.setAttribute('href', abs.hash); return; }
        e.setAttribute('href', abs.href);
        if(abs.protocol.startsWith('http') && this.imBereich(abs) && this.istSeite(abs)){ e.dataset.mat = abs.href; e.classList.add('mat-intern'); }
        else { e.setAttribute('target', '_blank'); e.setAttribute('rel', 'noopener'); e.classList.add('mat-extern'); if(/\.pdf$/i.test(abs.pathname)) e.classList.add('mat-pdf'); }
      }
    });
    // reine Linklisten (Übersichten wie „Leistungskurs Klasse 12“) als LCARS-Knöpfe zeigen
    frag.querySelectorAll('ul').forEach(ul => {
      if(ul.closest('#toc')) return;
      const li = [...ul.children];
      if(li.length && li.every(l => l.tagName === 'LI' && l.children.length === 1 && l.firstElementChild.tagName === 'A' && l.textContent.trim() === l.firstElementChild.textContent.trim())) ul.classList.add('matlinks');
    });
    // Tabellen scrollbar machen
    frag.querySelectorAll('table').forEach(t => { const w = document.createElement('div'); w.className = 'scroll'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    const div = document.createElement('div');
    div.appendChild(kopie ? frag : frag.cloneNode(true));
    return div;
  },

  /* ---------- Formeln mit KaTeX setzen (lib/katex, lokal, wird erst bei Bedarf geladen) ----------
     Erkannt werden $$ … $$ und \[ … \] (abgesetzt) sowie \( … \) und $ … $ (im Text).
     Markdown-Umsetzer machen aus _ in Formeln oft <em>; das wird vor dem Setzen zurückgebaut. */
  MATHE: /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\$\w])\$(?![\s$])([^$\n]+?)(?<![\s\\])\$(?![\w$])/g,
  katex: null,
  async katexLaden(){
    if(window.katex) return true;
    if(this.katex) return this.katex;
    this.katex = (async () => {
      if(!document.querySelector('link[data-katex]')){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'lib/katex/katex.min.css'; l.dataset.katex = '1'; document.head.appendChild(l); }
      return (await ladeSkript('lib/katex/katex.min.js', true)) && !!window.katex;
    })();
    return this.katex;
  },
  texAusHtml(html){
    const t = document.createElement('template');
    t.innerHTML = html.replace(/<\/?(em|i)>/gi, '_').replace(/<\/?(strong|b)>/gi, '__').replace(/<br\s*\/?>/gi, '\n');
    return t.content.textContent;
  },
  async formeln(box){
    if(box.querySelector('.katex')) this.katexLaden();   // vom Server schon gesetzte Formeln brauchen nur das CSS
    const BLOCK = 'p,li,td,th,h1,h2,h3,h4,h5,dt,dd,figcaption,blockquote,div';
    const kandidaten = [...box.querySelectorAll(BLOCK)].filter(e => !e.closest('pre,code,.katex') && /\$|\\\(|\\\[/.test(e.textContent) && !e.querySelector(BLOCK + ',ul,ol,table,pre'));
    // Elemente mit Unterlisten: nur ihre eigenen Textknoten
    const textknoten = [];
    box.querySelectorAll('li,blockquote,div,td').forEach(e => { if(!kandidaten.includes(e) && !e.closest('pre,code,.katex')) e.childNodes.forEach(n => { if(n.nodeType === 3 && /\$|\\\(|\\\[/.test(n.nodeValue)) textknoten.push(n); }); });
    if(!kandidaten.length && !textknoten.length) return;
    this.MATHE.lastIndex = 0;
    if(!kandidaten.some(e => { this.MATHE.lastIndex = 0; return this.MATHE.test(this.texAusHtml(e.innerHTML)); }) && !textknoten.some(n => { this.MATHE.lastIndex = 0; return this.MATHE.test(n.nodeValue); })) return;
    const ok = await this.katexLaden();
    const setzen = (tex, block) => {
      if(!ok) return '<span class="formel' + (block ? '' : ' inl') + '">' + esc(tex.trim()) + '</span>';
      try{ return window.katex.renderToString(tex.trim(), { displayMode: block, throwOnError: false, strict: 'ignore', trust: false, output: 'htmlAndMathml' }); }
      catch(e){ return '<span class="formel">' + esc(tex.trim()) + '</span>'; }
    };
    // Formeln im HTML-Text finden; Tags innerhalb einer Formel werden entfernt
    const ersetzen = html => {
      const roh = html.replace(/<br\s*\/?>/gi, '\u0002');
      let aus = '', pos = 0, m;
      const re = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\$\w])\$(?![\s$])([^$\u0002]+?)(?<![\s\\])\$(?![\w$])/g;
      while((m = re.exec(roh))){
        const vorher = roh.slice(pos, m.index);
        if((vorher.match(/</g) || []).length !== (vorher.match(/>/g) || []).length){ continue; }   // nicht mitten in einem Tag
        aus += vorher;
        const block = m[1] != null || m[2] != null;
        const tex = this.texAusHtml((m[1] || m[2] || m[3] || m[4]).replace(/\u0002/g, '\n'));
        aus += setzen(tex, block);
        pos = re.lastIndex;
      }
      return (aus + roh.slice(pos)).replace(/\u0002/g, '<br>');
    };
    kandidaten.forEach(e => { const neu = ersetzen(e.innerHTML); if(neu !== e.innerHTML) e.innerHTML = neu; });
    textknoten.forEach(n => {
      if(!n.parentNode) return;
      const neu = ersetzen(esc(n.nodeValue));
      if(neu === esc(n.nodeValue)) return;
      const t = document.createElement('template'); t.innerHTML = neu; n.parentNode.replaceChild(t.content, n);
    });
  },

  init(){
    if(!$('sMat')) return;
    if(this.aus()) $('sMat').style.display = 'none';
    $('sMat').addEventListener('click', () => this.oeffnen());
    $('matInhalt').addEventListener('click', e => {
      const a = e.target.closest('a'); if(!a) return;
      if(a.dataset.mat){ e.preventDefault(); SND.tap(); this.laden(a.dataset.mat, true); }
      else if(a.dataset.anker !== undefined){ e.preventDefault(); const z = $('matInhalt').querySelector('[id="' + CSS.escape(a.dataset.anker) + '"],[name="' + CSS.escape(a.dataset.anker) + '"]'); if(z) z.scrollIntoView({ behavior: 'smooth' }); }
    });
    $('matZurueck').addEventListener('click', () => { if(!this.verlauf.length) return; SND.tap(); const z = this.verlauf.pop(); this.laden(z, false); });
    $('matHoch').addEventListener('click', () => { if(!this.aktuell) return; const h = this.hoch(new URL(this.aktuell)); if(h){ SND.tap(); this.laden(h, true); } });
    $('matStart').addEventListener('click', () => { SND.tap(); this.laden(this.startAdresse(), true); });
    $('matNeu').addEventListener('click', () => { SND.tap(); this.laden(this.aktuell || this.startAdresse(), false); });
    $('matFenster').addEventListener('click', () => { const a = this.aktuell || this.startAdresse(); if(a) window.open(a, '_blank', 'noopener'); });
    $('matKonsole').addEventListener('click', () => { SND.tap(); show(this.zurueck === 'scrMaterial' ? 'scrHome' : this.zurueck); });
    // Optionen: eigene Startadresse
    const f = $('optMatStart');
    if(f){
      f.value = store(this.KEY) || '';
      f.placeholder = this.einstellung().start || '../';
      f.addEventListener('change', () => {
        const v = f.value.trim(); store(this.KEY, v);
        this.aktuell = null; this.verlauf = [];
        if(window.OPT && OPT.hinweis) OPT.hinweis(v ? 'Startadresse für das Kursmaterial gespeichert.' : 'Startadresse zurückgesetzt.');
      });
    }
    if($('optMaterial') && this.aus()) $('optMaterial').style.display = 'none';
  }
};
window.MAT = MAT;
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => MAT.init()); else MAT.init();
