/* =====================================================================
   OPERATOREN – zentrale Liste für alle Sektoren und Pakete
   Grundlage: „Gemeinsame Abituraufgabenpools der Länder – Aufgaben für die
   Fächer Biologie, Chemie und Physik: Grundstock von Operatoren“ (IQB/KMK,
   Stand 31.03.2022). Die Erklärungen sind für Schülerinnen und Schüler
   formuliert. Operatoren mit quelle:'ergänzt' stehen nicht im Grundstock,
   kommen aber in Berliner Abiturklausuren häufig vor; laut Grundstock
   dürfen sie verwendet werden, wenn ihre Bedeutung im Kontext klar ist.

   afb: typischer Anforderungsbereich (I Reproduktion, II Reorganisation
   und Transfer, III Reflexion und Problemlösung). Der tatsächliche AFB
   hängt immer von der konkreten Aufgabe ab.

   formen: Wie der Operator im Aufgabentext vorkommt. [Stamm] oder
   [Stamm, Partikel] für trennbare Verben („Leiten Sie … her“).
   Erkannt werden Sie-Form („Berechnen Sie“) und Du-Form („Berechne“).
   ===================================================================== */
(function () {
'use strict';

const LISTE = [
  { op:'angeben', auch:['nennen'], afb:'I', formen:[['Geben','an'],['Gib','an'],['Nennen'],['Nenne']],
    text:'Formeln, Regeln, Begriffe, Größen oder Daten ohne Erklärung aufzählen.',
    tipp:'Kurz und knapp, keine Begründung nötig.',
    beispiel:'Nennen Sie zwei Größen, von denen die Kapazität eines Plattenkondensators abhängt.' },
  { op:'beschreiben', afb:'I–II', formen:[['Beschreiben'],['Beschreibe']],
    text:'Einen Sachverhalt, Versuch oder Verlauf strukturiert und in Fachsprache wiedergeben.',
    tipp:'Was passiert? Keine Ursachen erklären, das wäre „erklären“.',
    beispiel:'Beschreiben Sie den Verlauf der Stromstärke beim Entladen des Kondensators.' },
  { op:'skizzieren', afb:'I–II', formen:[['Skizzieren'],['Skizziere']],
    text:'Das Wesentliche eines Sachverhalts, Aufbaus oder Verlaufs übersichtlich grafisch darstellen.',
    tipp:'Freihand genügt; Achsen beschriften, typische Form muss erkennbar sein.',
    beispiel:'Skizzieren Sie das Feldlinienbild zweier ungleichnamiger Punktladungen.' },
  { op:'zeichnen', afb:'I–II', formen:[['Zeichnen'],['Zeichne']],
    text:'Einen Sachverhalt oder ein Diagramm grafisch exakt darstellen.',
    tipp:'Mit Lineal, Maßstab und beschrifteten Achsen samt Einheiten.',
    beispiel:'Zeichnen Sie das U(t)-Diagramm aus den Messwerten der Tabelle.' },
  { op:'darstellen', afb:'I–II', formen:[['Stellen','dar'],['Stelle','dar']],
    text:'Strukturen oder Zusammenhänge fachsprachlich darlegen, auch mit Zeichnung, Diagramm oder Tabelle.',
    tipp:'Die Form ist oft frei: Text, Skizze oder Tabelle.',
    beispiel:'Stellen Sie die Energieumwandlungen im Schwingkreis dar.' },
  { op:'berechnen', afb:'I–II', formen:[['Berechnen'],['Berechne']],
    text:'Ein Ergebnis von einem Ansatz aus durch Rechnung gewinnen; der Rechenweg wird dargestellt.',
    tipp:'Ansatz, Umformung, Einsetzen mit Einheiten, Ergebnis mit sinnvoller Genauigkeit.',
    beispiel:'Berechnen Sie die Geschwindigkeit der Elektronen nach der Beschleunigungsspannung U = 2,0 kV.' },
  { op:'bestimmen', auch:['ermitteln'], afb:'II', formen:[['Bestimmen'],['Bestimme'],['Ermitteln'],['Ermittle']],
    text:'Ein Ergebnis rechnerisch, grafisch oder experimentell gewinnen; der Weg wird nachvollziehbar dargestellt.',
    tipp:'Der Weg ist frei, z. B. Steigung im Diagramm ablesen oder rechnen.',
    beispiel:'Bestimmen Sie aus dem Diagramm die Halbwertszeit.' },
  { op:'abschätzen', afb:'II', formen:[['Schätzen','ab'],['Schätze','ab']],
    text:'Durch begründete Überlegungen Größenordnungen angeben.',
    tipp:'Gerundete Werte und Annahmen nennen; das Ergebnis ist eine Zehnerpotenz oder grobe Zahl.',
    beispiel:'Schätzen Sie die Energie ab, die ein Blitz freisetzt.' },
  { op:'ableiten', afb:'II', formen:[['Leiten','ab'],['Leite','ab']],
    text:'Auf der Grundlage von Daten oder Erkenntnissen sachgerechte Schlüsse ziehen.',
    tipp:'Nicht mit „herleiten“ verwechseln: Hier geht es um Schlussfolgerungen.',
    beispiel:'Leiten Sie aus den Messwerten ab, wie die Kraft vom Abstand abhängt.' },
  { op:'herleiten', afb:'II', formen:[['Leiten','her'],['Leite','her']],
    text:'Aus bekannten Gesetzen einen Zusammenhang zwischen Größen schrittweise gewinnen.',
    tipp:'Von bekannten Gleichungen ausgehen, jeden Schritt begründen, Ziel-Formel am Ende.',
    beispiel:'Leiten Sie die Gleichung für die Schwingungsdauer T = 2π√(LC) her.' },
  { op:'zeigen', auch:['nachweisen'], afb:'II', quelle:'ergänzt', formen:[['Zeigen'],['Zeige'],['Weisen','nach'],['Weise','nach']],
    text:'Eine Aussage oder ein Ergebnis mit gültigen Regeln, Rechnungen oder logischen Schlüssen bestätigen.',
    tipp:'Das Ziel ist vorgegeben – der Weg dorthin muss lückenlos sein.',
    beispiel:'Zeigen Sie, dass die Einheit von √(LC) die Sekunde ist.' },
  { op:'erklären', afb:'II', formen:[['Erklären'],['Erkläre']],
    text:'Einen Sachverhalt auf Regeln, Gesetze und Modelle zurückführen.',
    tipp:'Frage „Warum?“ mit einem physikalischen Gesetz beantworten.',
    beispiel:'Erklären Sie, warum sich die Spule beim Einschalten gegen den Stromanstieg wehrt.' },
  { op:'erläutern', afb:'II', formen:[['Erläutern'],['Erläutere']],
    text:'Einen Sachverhalt veranschaulichen und durch zusätzliche Informationen, z. B. Beispiele, verständlich machen.',
    tipp:'Erklären plus Beispiel oder Veranschaulichung.',
    beispiel:'Erläutern Sie das Prinzip der Lenz’schen Regel am Thomson’schen Ringversuch.' },
  { op:'begründen', afb:'II–III', formen:[['Begründen'],['Begründe']],
    text:'Einen Sachverhalt auf Regeln, Gesetze oder Ursachen zurückführen und die Argumente nachvollziehbar darlegen.',
    tipp:'Behauptung + „weil“ + physikalisches Argument.',
    beispiel:'Begründen Sie, dass die Feldstärke im Inneren eines Plattenkondensators konstant ist.' },
  { op:'auswerten', afb:'II', formen:[['Werten','aus'],['Werte','aus']],
    text:'Beobachtungen, Daten oder Messwerte in einen Zusammenhang stellen und daraus eine Schlussfolgerung ziehen.',
    tipp:'Oft: Diagramm, Ausgleichsgerade, Steigung, Ergebnis mit Einheit, Aussage.',
    beispiel:'Werten Sie die Messreihe zur Abhängigkeit der Lorentzkraft von der Stromstärke aus.' },
  { op:'analysieren', auch:['untersuchen'], afb:'II–III', formen:[['Analysieren'],['Analysiere'],['Untersuchen'],['Untersuche']],
    text:'Wichtige Bestandteile, Eigenschaften oder Zusammenhänge eines Sachverhalts gezielt herausarbeiten.',
    tipp:'Systematisch vorgehen, Kriterien oder Fragestellung nennen.',
    beispiel:'Untersuchen Sie, ob die Messwerte die Proportionalität von F und I bestätigen.' },
  { op:'interpretieren', auch:['deuten'], afb:'II–III', formen:[['Interpretieren'],['Interpretiere'],['Deuten'],['Deute']],
    text:'Ergebnisse oder Darstellungen im Hinblick auf eine Fragestellung oder Hypothese fachlich einordnen.',
    tipp:'Was bedeutet das Ergebnis physikalisch? Bezug zur Fragestellung herstellen.',
    beispiel:'Deuten Sie das Ergebnis des Doppelspaltversuchs mit Elektronen.' },
  { op:'vergleichen', afb:'II', formen:[['Vergleichen'],['Vergleiche']],
    text:'Gemeinsamkeiten, Ähnlichkeiten und Unterschiede nach Kriterien herausarbeiten.',
    tipp:'Beide Seiten nennen, gleiche Kriterien verwenden, Fazit.',
    beispiel:'Vergleichen Sie das elektrische Feld eines Plattenkondensators mit dem Gravitationsfeld der Erde.' },
  { op:'ordnen', auch:['zuordnen'], afb:'I–II', formen:[['Ordnen','zu'],['Ordne','zu'],['Ordnen'],['Ordne']],
    text:'Begriffe, Größen oder Gegenstände nach Merkmalen systematisch einteilen oder zuweisen.',
    tipp:'Merkmal angeben, nach dem geordnet wird.',
    beispiel:'Ordnen Sie die Diagramme A bis C den Schaltungen zu.' },
  { op:'aufstellen', auch:['formulieren'], afb:'II–III', formen:[['Stellen','auf'],['Stelle','auf'],['Formulieren'],['Formuliere']],
    text:'Formeln oder Gleichungen entwickeln; bei Hypothesen eine begründete, überprüfbare Vermutung angeben.',
    tipp:'Eine Hypothese ist überprüfbar formuliert: „Je …, desto …“.',
    beispiel:'Stellen Sie eine Hypothese zur Abhängigkeit der Induktionsspannung von der Windungszahl auf.' },
  { op:'planen', afb:'III', formen:[['Planen'],['Plane']],
    text:'Zu einem Problem einen Lösungsweg, oft ein Experiment, entwickeln und dokumentieren.',
    tipp:'Aufbau, Geräte, Messgrößen, Durchführung, Auswertungsidee.',
    beispiel:'Planen Sie ein Experiment, mit dem man die Induktivität einer Spule bestimmen kann.' },
  { op:'überprüfen', auch:['prüfen'], afb:'II–III', quelle:'ergänzt', formen:[['Überprüfen'],['Überprüfe'],['Prüfen'],['Prüfe']],
    text:'Eine Aussage, Hypothese oder ein Ergebnis an Fakten, Messwerten oder Gesetzen messen und Widersprüche aufdecken.',
    tipp:'Am Ende eine klare Entscheidung: bestätigt oder widerlegt.',
    beispiel:'Überprüfen Sie die Behauptung, die Messwerte folgen dem Gesetz U ~ 1/r.' },
  { op:'beurteilen', afb:'III', formen:[['Beurteilen'],['Beurteile']],
    text:'Zu einem Sachverhalt ein selbstständiges Urteil mit fachlichen Kriterien bilden und begründen.',
    tipp:'Kriterien nennen, abwägen, eindeutiges Sachurteil.',
    beispiel:'Beurteilen Sie, ob das Modell die Messwerte hinreichend genau beschreibt.' },
  { op:'bewerten', afb:'III', formen:[['Bewerten'],['Bewerte']],
    text:'Einen Sachverhalt an Werten und Normen messen und ein begründetes Werturteil abgeben.',
    tipp:'Neben Physik auch Gesellschaft, Umwelt, Sicherheit betrachten.',
    beispiel:'Bewerten Sie den Einsatz von Kernkraftwerken zur Stromversorgung.' },
  { op:'diskutieren', auch:['erörtern'], afb:'III', formen:[['Diskutieren'],['Diskutiere'],['Erörtern'],['Erörtere']],
    text:'Argumente zu einer Aussage oder These gegenüberstellen, abwägen und zu einem Ergebnis kommen.',
    tipp:'Pro und Contra, Gewichtung, eigenes Fazit.',
    beispiel:'Diskutieren Sie die Grenzen des Bohr’schen Atommodells.' },
  { op:'entwickeln', afb:'III', quelle:'ergänzt', formen:[['Entwickeln'],['Entwickle']],
    text:'Zu einem Problem eine Lösung, ein Modell oder eine Versuchsidee selbstständig erarbeiten.',
    tipp:'Eigene Idee, aber fachlich begründet.',
    beispiel:'Entwickeln Sie eine Schaltung, mit der man die Ladekurve eines Kondensators aufnehmen kann.' },
  { op:'durchführen', afb:'I–II', quelle:'ergänzt', formen:[['Führen','durch'],['Führe','durch']],
    text:'Ein Experiment nach Anleitung oder eigenem Plan aufbauen, messen und die Messwerte festhalten.',
    tipp:'Sorgfältig messen, Messwerte in eine Tabelle mit Einheiten.',
    beispiel:'Führen Sie die Messung für fünf verschiedene Spannungen durch.' },
  { op:'aufbauen', afb:'I–II', quelle:'ergänzt', formen:[['Bauen','auf'],['Baue','auf']],
    text:'Ein Experiment nach Skizze, Schaltplan oder Anleitung mit den vorhandenen Geräten zusammenstellen.',
    tipp:'Erst Schaltplan prüfen, dann aufbauen, dann einschalten.',
    beispiel:'Bauen Sie die Schaltung nach Abbildung 2 auf.' },
  { op:'protokollieren', auch:['dokumentieren'], afb:'I', quelle:'ergänzt', formen:[['Protokollieren'],['Protokolliere'],['Dokumentieren'],['Dokumentiere']],
    text:'Ablauf, Beobachtungen und Messwerte eines Experiments sachgerecht und vollständig festhalten.',
    tipp:'Aufbau, Durchführung, Messwerte mit Einheiten und Messunsicherheit.',
    beispiel:'Protokollieren Sie Ihre Messwerte in einer geeigneten Tabelle.' }
];

/* Index: Operator (und Synonyme) -> Eintrag */
const INDEX = {};
LISTE.forEach(o => { INDEX[o.op] = o; (o.auch || []).forEach(a => INDEX[a] = o); });

/* Muster für die Erkennung im Text. Trennbare Verben nur, wenn die Partikel im selben Satz folgt. */
function muster(){
  const M = [];
  LISTE.forEach(o => o.formen.forEach(([stamm, partikel]) => {
    // Großgeschrieben (Satzanfang) mit oder ohne „Sie“, kleingeschrieben nur mit „Sie“ („… und erläutern Sie“)
    const klein = stamm[0].toLowerCase() + stamm.slice(1);
    const kopf = stamm.endsWith('n') ? '(?:' + stamm + '(?:\\s+Sie)?|' + klein + '\\s+Sie)' : stamm;
    let re = '(?<![\\wäöüÄÖÜß])' + kopf + '(?![\\wäöüÄÖÜß])';
    if(partikel) re += '(?=[^.!?]*?(?<![\\wäöüÄÖÜß])' + partikel + '(?![\\wäöüÄÖÜß]))';
    M.push({ re: new RegExp(re), o, laenge: stamm.length + (partikel ? 100 : 0) });
  }));
  // trennbare Verben zuerst (sonst gewinnt „Ordnen“ vor „Ordnen … zu“)
  return M.sort((a, b) => b.laenge - a.laenge);
}
let MUSTER = null;

function finde(text){
  MUSTER = MUSTER || muster();
  const treffer = [];
  MUSTER.forEach(m => {
    const g = new RegExp(m.re.source, 'g'); let r;
    while((r = g.exec(text))){
      if(!treffer.some(t => r.index < t.ende && r.index + r[0].length > t.start))
        treffer.push({ start: r.index, ende: r.index + r[0].length, o: m.o, wort: r[0] });
    }
  });
  return treffer.sort((a, b) => a.start - b.start);
}

function eintrag(name, extra){
  if(!name) return null;
  const n = String(name).trim().toLowerCase();
  return INDEX[n] || (extra && extra[n] && Object.assign({ op: n, afb: '', text: '' }, extra[n])) || null;   // zentrale Liste gewinnt
}

/* Markiert Operatoren in einem DOM-Element: vorhandene <span class="op"> bekommen
   ihre Erklärung, in Textknoten werden Operatoren gesucht. */
function markieren(el, extra){
  if(!el) return;
  el.querySelectorAll('span.op').forEach(s => {
    const o = eintrag(s.dataset.op || s.textContent, extra);
    if(o){ s.dataset.op = o.op; s.tabIndex = 0; } else s.classList.remove('op');
  });
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n =>
    n.parentElement.closest('span.op, code, pre, .codebox, .quelle, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const knoten = []; while(walker.nextNode()) knoten.push(walker.currentNode);
  knoten.forEach(k => {
    const t = finde(k.nodeValue); if(!t.length) return;
    const frag = document.createDocumentFragment(); let pos = 0;
    t.forEach(x => {
      frag.appendChild(document.createTextNode(k.nodeValue.slice(pos, x.start)));
      const s = document.createElement('span'); s.className = 'op'; s.dataset.op = x.o.op; s.tabIndex = 0; s.textContent = x.wort;
      frag.appendChild(s); pos = x.ende;
    });
    frag.appendChild(document.createTextNode(k.nodeValue.slice(pos)));
    k.parentNode.replaceChild(frag, k);
  });
}

function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function name(o){ return [o.op].concat(o.auch || []).join(' / '); }

/* Tabelle für Lektionen: filter = true | ['I','II'] | ['berechnen', …] */
function tabelle(filter){
  let L = LISTE;
  if(Array.isArray(filter) && filter.length){
    const afb = filter.filter(f => /^(I|II|III)$/.test(f));
    const ops = filter.filter(f => !/^(I|II|III)$/.test(f)).map(f => eintrag(f)).filter(Boolean);
    L = LISTE.filter(o => ops.includes(o) || afb.some(a => o.afb.split('–').includes(a)));
  }
  return '<div class="scroll"><table class="trace optab"><tr><th>Operator</th><th>AFB</th><th>Bedeutung</th><th>Beispiel aus der Physik</th></tr>' +
    L.map(o => '<tr><td><b>' + esc(name(o)) + '</b>' + (o.quelle === 'ergänzt' ? '<sup title="nicht im IQB-Grundstock, aber gebräuchlich">*</sup>' : '') + '</td><td>' + esc(o.afb) + '</td><td>' + esc(o.text) +
      (o.tipp ? '<br><i>' + esc(o.tipp) + '</i>' : '') + '</td><td>' + esc(o.beispiel || '') + '</td></tr>').join('') +
    '</table></div><p class="muted sm">Grundlage: IQB/KMK, Grundstock von Operatoren für Biologie, Chemie, Physik (Stand 31.03.2022). AFB = typischer Anforderungsbereich, der tatsächliche hängt von der Aufgabe ab. * gebräuchlich, nicht im Grundstock.</p>';
}

/* Tooltip bei Hover, Fokus und Antippen */
let tip = null, extraAktiv = null;
function zeige(s){
  const o = eintrag(s.dataset.op, extraAktiv); if(!o) return;
  if(!tip){ tip = document.createElement('div'); tip.className = 'optip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  tip.innerHTML = '<b>' + esc(name(o)) + '</b> <span class="afb">AFB ' + esc(o.afb) + '</span><p>' + esc(o.text) + '</p>' + (o.tipp ? '<p class="tp">' + esc(o.tipp) + '</p>' : '');
  tip.style.display = 'block';
  const r = s.getBoundingClientRect(), w = Math.min(340, window.innerWidth - 20);
  tip.style.width = w + 'px';
  tip.style.left = Math.max(10, Math.min(window.innerWidth - w - 10, r.left)) + window.scrollX + 'px';
  const unten = r.bottom + 8 + tip.offsetHeight < window.innerHeight;
  tip.style.top = (unten ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + window.scrollY + 'px';
}
function verstecke(){ if(tip) tip.style.display = 'none'; }
if(typeof document !== 'undefined'){
  document.addEventListener('mouseover', e => { const s = e.target.closest && e.target.closest('span.op'); if(s) zeige(s); });
  document.addEventListener('mouseout', e => { if(e.target.closest && e.target.closest('span.op')) verstecke(); });
  document.addEventListener('focusin', e => { if(e.target.matches && e.target.matches('span.op')) zeige(e.target); });
  document.addEventListener('focusout', verstecke);
  document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('span.op'); if(s) zeige(s); else verstecke(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') verstecke(); });
}

const API = { liste: LISTE, eintrag, finde, markieren(el, extra){ extraAktiv = extra || null; markieren(el, extra); }, tabelle, name };
if(typeof window !== 'undefined') window.Operatoren = API;
if(typeof module !== 'undefined') module.exports = API;
})();
