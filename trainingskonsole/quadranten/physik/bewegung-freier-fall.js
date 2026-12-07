/* =====================================================================
   SEKTOR  „Bewegung & freier Fall“  ·  Quadrant Physik
   Geschwindigkeit, gleichförmige und beschleunigte Bewegung, freier Fall,
   Messen mit dem Smartphone (phyphox). Aufbau: siehe vorlage/sektor-vorlage.js
   ===================================================================== */
(function () {

/* kleines Diagramm (s-t, v-t) als SVG für die Lektionen */
function diagramm(xl, yl, kurven, cap){
  return '<div class="diag"><svg viewBox="0 0 340 210" role="img" aria-label="' + cap + '">' +
    '<line x1="40" y1="180" x2="325" y2="180" style="stroke:#bbb;stroke-width:2"/>' +
    '<line x1="40" y1="180" x2="40" y2="16" style="stroke:#bbb;stroke-width:2"/>' +
    '<polygon points="325,175 336,180 325,185" style="fill:#bbb"/><polygon points="35,16 40,5 45,16" style="fill:#bbb"/>' +
    '<text x="334" y="202" text-anchor="end" style="fill:#99ccff;font:15px sans-serif">' + xl + '</text>' +
    '<text x="50" y="16" style="fill:#99ccff;font:15px sans-serif">' + yl + '</text>' +
    kurven.join('') + '</svg><div class="dcap">' + cap + '</div></div>';
}
const LINIE = (x2, y2, farbe, txt) => '<line x1="40" y1="180" x2="' + x2 + '" y2="' + y2 + '" style="stroke:' + farbe + ';stroke-width:3"/>' +
  (txt ? '<text x="' + (x2 + 4) + '" y="' + (y2 + 4) + '" style="fill:' + farbe + ';font:14px sans-serif">' + txt + '</text>' : '');

const LESSONS = [
{
  id:'gru', cat:'gru', group:'Bewegungen beschreiben', title:'Geschwindigkeit & Einheiten', kurz:'v = s / t und die Umrechnung km/h ↔ m/s',
  intro:'Die <b>Geschwindigkeit</b> gibt an, welchen <b>Weg</b> ein Körper in einer bestimmten <b>Zeit</b> zurücklegt. Je größer der Weg in derselben Zeit, desto schneller ist der Körper.',
  parts:[
    {h:'Die Formel und das Lösungsschema', p:'Es gilt <b>v = s / t</b> (v: Geschwindigkeit, s: Weg, t: Zeit). Rechenaufgaben löst du am sichersten immer nach demselben Schema: <b>Gegeben – Gesucht – Formel – Einsetzen – Ergebnis</b>. Zum Ergebnis gehört immer die Einheit.',
     code:'Gegeben: s = 100 m; t = 12,5 s\nGesucht: v\nFormel: v = s / t\nEinsetzen: v = 100 m / 12,5 s', out:'v = 8 m/s'},
    {h:'Einheiten umrechnen', p:'Im Alltag benutzt man km/h, in der Physik meist m/s. Weil 1 km/h = 1000 m / 3600 s ist, gilt: <b>1 m/s = 3,6 km/h</b>. Von km/h nach m/s teilt man also durch 3,6, in die andere Richtung multipliziert man mit 3,6.',
     html:'<table class="ops"><tr><th>km/h</th><th>Rechnung</th><th>m/s</th></tr><tr><td>36 km/h</td><td>36 : 3,6</td><td>10 m/s</td></tr><tr><td>54 km/h</td><td>54 : 3,6</td><td>15 m/s</td></tr><tr><td>72 km/h</td><td>72 : 3,6</td><td>20 m/s</td></tr><tr><td>108 km/h</td><td>108 : 3,6</td><td>30 m/s</td></tr></table>'},
    {h:'Durchschnitt oder Moment?', p:'Teilt man die ganze Strecke durch die ganze Fahrzeit, erhält man die <b>Durchschnittsgeschwindigkeit</b>. Der Tacho zeigt dagegen die <b>Momentangeschwindigkeit</b> – wie schnell man genau jetzt ist. Ein Zug, der 180 km in 2 h fährt, hat eine Durchschnittsgeschwindigkeit von 90 km/h, auch wenn er zwischendurch hält.'}
  ],
  merke:['v = s / t – Geschwindigkeit ist Weg durch Zeit.','1 m/s = 3,6 km/h: km/h → m/s durch 3,6 teilen.','Lösungsschema: Gegeben – Gesucht – Formel – Einsetzen – Ergebnis mit Einheit.'],
  fehler:['Beim Umrechnen mit 3,6 malnehmen statt teilen.','Einheiten mischen: Weg in km, Zeit in s – dann stimmt die Einheit des Ergebnisses nicht.','Die Einheit im Ergebnis vergessen.']
},
{
  id:'glf', cat:'glf', group:'Bewegungen beschreiben', title:'Gleichförmige Bewegung', kurz:'Konstante Geschwindigkeit und ihre Diagramme',
  intro:'Bei einer <b>gleichförmigen Bewegung</b> bleibt die Geschwindigkeit <b>gleich groß</b>: In gleichen Zeitabschnitten legt der Körper gleich lange Wege zurück. Beispiel: ein Auto mit Tempomat auf gerader Autobahn.',
  parts:[
    {h:'Weg und Zeit sind proportional', p:'Fährt ein Radfahrer konstant 5 m/s, kommt in jeder Sekunde ein Weg von 5 m dazu. Doppelte Zeit bedeutet doppelten Weg. Umgestellt gilt: <b>s = v · t</b> und <b>t = s / v</b>.',
     tabelle:{titel:'Wertetabelle für v = 5 m/s', head:['t in s','0','1','2','3','4'], rows:[['s in m','0','5','10','15','20']]}},
    {h:'Das s-t-Diagramm', p:'Im Weg-Zeit-Diagramm ergibt eine gleichförmige Bewegung eine <b>Gerade durch den Ursprung</b>. Je <b>steiler</b> die Gerade, desto <b>größer</b> die Geschwindigkeit.',
     html: diagramm('t in s', 's in m', [LINIE(230, 40, 'var(--o)', 'A schnell'), LINIE(255, 125, 'var(--l)', 'B langsam')], 'Körper A ist schneller als Körper B: Seine Gerade ist steiler.')},
    {h:'Das v-t-Diagramm', p:'Im Geschwindigkeit-Zeit-Diagramm ist die Linie <b>waagerecht</b>, weil v sich nicht ändert. Die <b>Fläche</b> unter der Linie entspricht dem zurückgelegten <b>Weg</b> (v · t).',
     html: diagramm('t in s', 'v in m/s', ['<rect x="41" y="90" width="230" height="89" style="fill:rgba(255,156,0,.18)"/>', '<line x1="40" y1="90" x2="300" y2="90" style="stroke:var(--o);stroke-width:3"/>', '<text x="120" y="145" style="fill:var(--p);font:14px sans-serif">Fläche = Weg s</text>'], 'Waagerechte Linie: konstante Geschwindigkeit. Die markierte Fläche ist der Weg.')}
  ],
  merke:['Gleichförmig: Die Geschwindigkeit bleibt gleich.','s-t-Diagramm: Ursprungsgerade – je steiler, desto schneller.','v-t-Diagramm: waagerechte Linie; Fläche darunter = Weg.','s = v · t und t = s / v.'],
  fehler:['s-t- und v-t-Diagramm verwechseln – immer zuerst die Achsenbeschriftung lesen.','Formel falsch umstellen, z. B. v = t / s.','Eine Kurvenfahrt mit konstantem Tacho für eine gleichförmige geradlinige Bewegung halten – die Richtung ändert sich.']
},
{
  id:'bes', cat:'bes', group:'Bewegungen beschreiben', title:'Beschleunigte Bewegung', kurz:'a = Δv / Δt, v = a · t und s = ½ · a · t²',
  intro:'Ändert sich die Geschwindigkeit, ist die Bewegung <b>beschleunigt</b>. Die <b>Beschleunigung a</b> gibt an, um wie viel sich die Geschwindigkeit pro Sekunde ändert. Ihre Einheit ist <b>m/s²</b>, gelesen „Meter pro Sekunde zum Quadrat“.',
  parts:[
    {h:'Beschleunigung berechnen', p:'Es gilt <b>a = Δv / Δt</b>. Das Δ (Delta) bedeutet „Änderung“: Δv ist die Geschwindigkeitsänderung, Δt die dafür benötigte Zeit.',
     code:'Gegeben: v₁ = 5 m/s; v₂ = 15 m/s; Δt = 4 s\nGesucht: a\nΔv = 15 m/s − 5 m/s = 10 m/s\nFormel: a = Δv / Δt\nEinsetzen: a = 10 m/s / 4 s', out:'a = 2,5 m/s²'},
    {h:'Start aus der Ruhe', p:'Startet ein Körper aus dem Stand und beschleunigt gleichmäßig, gilt: <b>v = a · t</b> und <b>s = ½ · a · t²</b>. Die Geschwindigkeit wächst gleichmäßig, der Weg wächst mit dem <b>Quadrat</b> der Zeit.',
     tabelle:{titel:'Wertetabelle für a = 2 m/s²', head:['t in s','0','1','2','3','4'], rows:[['v in m/s','0','2','4','6','8'],['s in m','0','1','4','9','16']]}},
    {h:'Die Diagramme', p:'Im v-t-Diagramm ergibt sich eine <b>Ursprungsgerade</b> – ihre Steigung ist die Beschleunigung. Im s-t-Diagramm ergibt sich eine <b>Parabel</b>, die immer steiler wird.',
     html: diagramm('t in s', 'v in m/s', [LINIE(290, 40, 'var(--o)', 'v')], 'v-t-Diagramm: Ursprungsgerade.') + diagramm('t in s', 's in m', ['<path d="M40,180 Q190,180 300,30" style="fill:none;stroke:var(--l);stroke-width:3"/>', '<text x="306" y="34" style="fill:var(--l);font:14px sans-serif">s</text>'], 's-t-Diagramm: Parabel – in jeder Sekunde kommt mehr Weg dazu.')}
  ],
  merke:['a = Δv / Δt, Einheit m/s².','Aus der Ruhe: v = a · t und s = ½ · a · t².','Doppelte Zeit → doppelte Geschwindigkeit, aber vierfacher Weg.','Bremsen ist eine Beschleunigung mit negativem Vorzeichen.'],
  fehler:['Bei a die Einheit m/s statt m/s² schreiben.','Das ½ in s = ½ · a · t² vergessen.','t nicht quadrieren.']
},
{
  id:'frf', cat:'frf', group:'Bewegungen beschreiben', title:'Freier Fall', kurz:'Alle Körper fallen gleich – wenn keine Luft bremst',
  intro:'Lässt man einen Körper los, fällt er immer schneller: Der <b>freie Fall</b> ist eine gleichmäßig beschleunigte Bewegung. Die Beschleunigung heißt <b>Fallbeschleunigung g</b> und beträgt auf der Erde etwa <b>9,81 m/s²</b>.',
  parts:[
    {h:'Schwer und leicht fallen gleich schnell', p:'Ohne Luft – im <b>Vakuum</b> – fallen alle Körper gleich schnell, egal wie schwer sie sind. Auf dem Mond, wo es keine Luft gibt, kommen eine Feder und ein Hammer gleichzeitig auf dem Boden an. Auf der Erde bremst der <b>Luftwiderstand</b> leichte, großflächige Körper wie eine Feder viel stärker als einen Stein.'},
    {h:'Die Formeln', p:'Es gelten dieselben Formeln wie bei jeder beschleunigten Bewegung aus der Ruhe, nur mit g statt a: <b>v = g · t</b> und <b>s = ½ · g · t²</b>. Pro Sekunde nimmt die Geschwindigkeit also um etwa 9,81 m/s zu.',
     tabelle:{titel:'Freier Fall ohne Luftwiderstand (g ≈ 9,81 m/s²)', head:['t in s','0','1','2','3'], rows:[['v in m/s','0','9,8','19,6','29,4'],['s in m','0','4,9','19,6','44,1']]}},
    {h:'Fallzeit aus der Höhe', p:'Stellt man s = ½ · g · t² nach t um, erhält man <b>t = √(2 · h / g)</b>. Aus 1,25 m Höhe dauert der Fall mit g ≈ 10 m/s² also etwa √(0,25 s²) = 0,5 s. Aus der doppelten Höhe dauert er nicht doppelt so lange, sondern nur etwa 1,4-mal so lange.',
     code:'Gegeben: h = 1,25 m; g ≈ 10 m/s²\nFormel: t = √(2 · h / g)\nEinsetzen: t = √(2 · 1,25 m / 10 m/s²) = √(0,25 s²)', out:'t = 0,5 s'}
  ],
  merke:['Der freie Fall ist gleichmäßig beschleunigt mit g ≈ 9,81 m/s².','Ohne Luftwiderstand fallen alle Körper gleich schnell.','v = g · t und s = ½ · g · t².'],
  fehler:['Glauben, schwere Körper fielen grundsätzlich schneller – das liegt nur an der Luft.','v = g · t² statt v = g · t verwenden.','Bei der doppelten Höhe die doppelte Fallzeit erwarten.']
},
{
  id:'mes', cat:'mes', group:'Experimentieren', title:'Messen mit dem Smartphone', kurz:'Fallzeit mit phyphox messen und g bestimmen',
  intro:'Mit der App <b>phyphox</b> wird das Smartphone zum Messgerät. Für den freien Fall eignet sich die <b>akustische Stoppuhr</b>: Sie startet bei einem Geräusch und stoppt beim nächsten.',
  parts:[
    {h:'Der Versuch', p:'So läuft die Messung ab:',
     code:'1. Fallhöhe h mit dem Maßband messen.\n2. In phyphox die akustische Stoppuhr starten.\n3. Kugel loslassen – das Klacken beim Loslassen startet die Zeitmessung.\n4. Der Aufprall auf dem Boden stoppt die Zeitmessung.\n5. Messung mehrmals wiederholen und den Mittelwert bilden.\n6. g mit g = 2 · h / t² berechnen.'},
    {h:'Warum nicht mit der Hand stoppen?', p:'Die Reaktionszeit eines Menschen beträgt etwa 0,2 s. Bei einer Fallzeit von nur 0,45 s wäre das ein riesiger Fehler. Die akustische Stoppuhr reagiert in Bruchteilen einer Millisekunde.'},
    {h:'Auswerten', p:'Aus mehreren Messungen bildet man den <b>Mittelwert</b>. Ein deutlicher <b>Ausreißer</b> wird begründet gestrichen. Dann setzt man in g = 2 · h / t² ein und gibt das Ergebnis mit sinnvoller Genauigkeit an.',
     code:'Messwerte: 0,44 s; 0,46 s; 0,45 s; 0,47 s; 0,43 s\nMittelwert: 2,25 s / 5 = 0,45 s\nFormel: g = 2 · h / t²\nEinsetzen: g = 2 · 1,0 m / (0,45 s)²', out:'g ≈ 9,9 m/s²'},
    {h:'Zwei Arten von Messfehlern', html:'<table class="ops"><tr><th>Fehlerart</th><th>Merkmal</th><th>Beispiel</th></tr><tr><td>zufällig</td><td>streut mal nach oben, mal nach unten – wird durch den Mittelwert kleiner</td><td>Kugel wird nicht immer gleich losgelassen</td></tr><tr><td>systematisch</td><td>verfälscht alle Messungen in dieselbe Richtung – hilft kein Mittelwert</td><td>Maßband immer 5 cm zu kurz angelegt</td></tr></table>'}
  ],
  merke:['Akustische Stoppuhr statt Handstoppuhr: keine Reaktionszeit.','Mehrmals messen, Mittelwert bilden, Ausreißer begründet streichen.','g = 2 · h / t² – t quadrieren!','Ergebnis mit Einheit und sinnvoller Genauigkeit angeben.'],
  fehler:['Beim Mittelwert durch die falsche Anzahl teilen.','t nicht quadrieren.','Zu viele Nachkommastellen angeben, z. B. g = 9,8765432 m/s².']
}
];

Konsole.sektor({
  id: 'bewegung-freier-fall',
  quadrant: 'physik',
  titel: 'Bewegung & freier Fall',
  kurz: 'Freier Fall',
  version: 'PH-1.0',
  stufe: 'Sek I',
  beschreibung: 'Geschwindigkeit und Einheiten, gleichförmige und beschleunigte Bewegung, freier Fall und das Messen der Fallbeschleunigung mit dem Smartphone.',
  material: { art: 'text', ausgabe: 'Ergebnis' },
  puzzleName: 'Puzzle',

  themen: {
    gru: { name: 'Geschwindigkeit & Einheiten', farbe: 'p' },
    glf: { name: 'Gleichförmige Bewegung',      farbe: 'b' },
    bes: { name: 'Beschleunigte Bewegung',      farbe: 'l' },
    frf: { name: 'Freier Fall',                 farbe: 'o' },
    mes: { name: 'Messen & Auswerten',          farbe: 'g' }
  },

  // 8 Aufgaben nach Themen + 4 in den Sonderformaten = 12 pro Mission
  mission: {
    themen:  { gru:1, glf:2, bes:2, frf:2, mes:1 },
    formate: { puzzle:1, bug:2, text:1 }
  },

  lektionen: LESSONS,

  aufgaben: function (A) {
    const { mc, tf, ln, od, pz, bg, tx } = A;

    /* ---------- Geschwindigkeit & Einheiten ---------- */
    mc('gru','Welche Größe gibt an, wie schnell sich ein Körper bewegt?',null,['Die Geschwindigkeit','Die Beschleunigung','Die Masse','Die Kraft'],'Die Geschwindigkeit v gibt an, welchen Weg ein Körper in einer bestimmten Zeit zurücklegt.');
    mc('gru','Was ist die SI-Einheit der Geschwindigkeit?',null,['m/s','km/h','m/s²','s/m'],'km/h ist im Alltag üblich, die SI-Einheit ist Meter pro Sekunde.');
    mc('gru','Wie viele Sekunden hat eine Stunde?',null,['3600 s','60 s','360 s','1000 s'],'60 min · 60 s = 3600 s.');
    mc('gru','Wie rechnet man eine Geschwindigkeit von km/h in m/s um?',null,['Durch 3,6 teilen','Mit 3,6 multiplizieren','Durch 60 teilen','Mit 1000 multiplizieren'],'Weil 1 m/s = 3,6 km/h ist.');
    mc('gru','Wie viel sind 54 km/h in m/s?',null,['15 m/s','194,4 m/s','5,4 m/s','1,5 m/s'],'54 : 3,6 = 15.');
    mc('gru','Wie viel sind 90 km/h in m/s?',null,['25 m/s','324 m/s','9 m/s','2,5 m/s'],'90 : 3,6 = 25.');
    mc('gru','Wie viel sind 10 m/s in km/h?',null,['36 km/h','2,8 km/h','100 km/h','3,6 km/h'],'Von m/s nach km/h multipliziert man mit 3,6.');
    tf('gru','Das Formelzeichen für den Weg ist s, das für die Zeit ist t.',true,'s kommt vom lateinischen spatium, t von tempus.');
    tf('gru','20 m/s ist schneller als 70 km/h.',true,'20 m/s · 3,6 = 72 km/h.');
    mc('gru','Welche Angabe ist die größte Geschwindigkeit?',null,['30 m/s','100 km/h','25 m/s','1 km/min'],'30 m/s = 108 km/h; 25 m/s = 90 km/h; 1 km/min = 60 km/h.');
    mc('gru','Was zeigt der Tacho eines Autos an?',null,['Die Momentangeschwindigkeit','Die Durchschnittsgeschwindigkeit der ganzen Fahrt','Die Beschleunigung','Den zurückgelegten Weg'],'Der Tacho zeigt, wie schnell man genau in diesem Moment ist.');
    mc('gru','Ein Zug fährt 180 km in 2 Stunden. Wie groß ist seine Durchschnittsgeschwindigkeit?',null,['90 km/h','360 km/h','182 km/h','45 km/h'],'180 km : 2 h = 90 km/h.');
    ln('gru','Klicke auf die größte Geschwindigkeit.','Fußgänger: 5 km/h\nRadfahrer: 5 m/s\nAuto in der Stadt: 50 km/h\nGepard: 30 m/s\nZug: 100 km/h',3,'30 m/s = 108 km/h ist mehr als 100 km/h. Vergleichen geht nur in derselben Einheit.');
    pz('gru','Rechne 72 km/h in m/s um. Ordne die Schritte.','72 km/h bedeutet 72 000 m pro Stunde.\nEine Stunde hat 3600 s.\n72 000 m / 3600 s = 20 m/s\nKontrolle: 20 m/s · 3,6 = 72 km/h','Erst die Bedeutung von km/h, dann die Sekunden pro Stunde, dann teilen und zur Kontrolle zurückrechnen. Die ersten beiden Schritte dürfen getauscht werden.',null,[[1,0,2,3]]);
    bg('gru','36 km/h sollen in m/s umgerechnet werden.','Umrechnung: 1 m/s = 3,6 km/h\n36 km/h · 3,6 = 129,6 m/s',1,['36 km/h : 3,6 = 10 m/s','36 km/h · 3,6 = 10 m/s','36 km/h : 3600 = 0,01 m/s','36 km/h · 1000 = 36 000 m/s'],'Von km/h nach m/s teilt man durch 3,6. 130 m/s wären über 460 km/h!');
    tx('gru','Erkläre, wie man eine Geschwindigkeit von km/h in m/s umrechnet und woher der Faktor 3,6 kommt.',null,
      'Um von km/h in m/s umzurechnen, teilt man durch 3,6. Der Faktor kommt daher, dass 1 km/h = 1000 m pro 3600 s ist. 1000 durch 3600 ergibt 1 / 3,6. Zum Beispiel sind 36 km/h also 10 m/s.',
      ['Rechenregel: durch 3,6 teilen','1 km = 1000 m und 1 h = 3600 s genannt','1000 / 3600 = 1 / 3,6 erklärt','Beispiel gerechnet']);

    /* ---------- Gleichförmige Bewegung ---------- */
    mc('glf','Was kennzeichnet eine gleichförmige Bewegung?',null,['Die Geschwindigkeit bleibt gleich groß','Die Geschwindigkeit nimmt gleichmäßig zu','Der Körper ruht','Der Körper wird immer langsamer'],'In gleichen Zeiten werden gleich lange Wege zurückgelegt.');
    mc('glf','Wie lautet die Formel für die Geschwindigkeit?',null,['v = s / t','v = s · t','v = t / s','v = s − t'],'Geschwindigkeit ist Weg durch Zeit.');
    mc('glf','Wie stellt man v = s / t nach s um?',null,['s = v · t','s = v / t','s = t / v','s = v + t'],'Beide Seiten mit t multiplizieren.');
    mc('glf','Wie stellt man v = s / t nach t um?',null,['t = s / v','t = v · s','t = v / s','t = s − v'],'Aus s = v · t folgt durch Teilen durch v: t = s / v.');
    mc('glf','Ein Läufer schafft 100 m in 12,5 s. Wie schnell ist er im Durchschnitt?',null,['8 m/s','1250 m/s','0,125 m/s','87,5 m/s'],'100 m : 12,5 s = 8 m/s.');
    mc('glf','Ein Radfahrer fährt mit 5 m/s. Wie weit kommt er in 60 s?',null,['300 m','12 m','65 m','3000 m'],'s = v · t = 5 m/s · 60 s = 300 m.');
    mc('glf','Wie lange braucht ein Auto mit 20 m/s für 1 km?',null,['50 s','20 s','200 s','0,02 s'],'t = s / v = 1000 m : 20 m/s = 50 s.');
    mc('glf','Ein Auto fährt 2 h lang mit 80 km/h. Welchen Weg legt es zurück?',null,['160 km','40 km','82 km','1,6 km'],'s = v · t = 80 km/h · 2 h = 160 km.');
    mc('glf','Wie sieht das s-t-Diagramm einer gleichförmigen Bewegung aus?',null,['Eine Gerade durch den Ursprung','Eine Parabel','Eine waagerechte Linie','Eine senkrechte Linie'],'Weg und Zeit sind proportional.');
    mc('glf','Wie sieht das v-t-Diagramm einer gleichförmigen Bewegung aus?',null,['Eine waagerechte Linie','Eine Gerade durch den Ursprung','Eine Parabel','Eine senkrechte Linie'],'Die Geschwindigkeit ändert sich nicht.');
    mc('glf','In einem s-t-Diagramm ist Gerade A steiler als Gerade B. Was bedeutet das?',null,['Körper A ist schneller','Körper B ist schneller','Beide sind gleich schnell','Körper A beschleunigt'],'Die Steigung im s-t-Diagramm ist die Geschwindigkeit.');
    tf('glf','Im v-t-Diagramm entspricht die Fläche unter der Linie dem zurückgelegten Weg.',true,'Rechteckfläche = v · t = s.');
    tf('glf','Ein Auto, das mit konstant 50 km/h durch eine Kurve fährt, bewegt sich gleichförmig geradlinig.',false,'Der Betrag bleibt gleich, aber die Richtung ändert sich – das ist keine geradlinige Bewegung.');
    ln('glf','Klicke auf die Zeile, in der die Formel steht.','Gegeben: s = 100 m; t = 12,5 s\nGesucht: v\nFormel: v = s / t\nEinsetzen: v = 100 m / 12,5 s\nErgebnis: v = 8 m/s',2,'Zeile 3 nennt die Formel, danach wird eingesetzt.');
    pz('glf','Wie schnell ist ein Läufer, der 100 m in 12,5 s läuft? Ordne die Lösungsschritte.','Gegeben: s = 100 m; t = 12,5 s\nGesucht: v\nFormel: v = s / t\nEinsetzen: v = 100 m / 12,5 s\nErgebnis: v = 8 m/s','Lösungsschema: Gegeben – Gesucht – Formel – Einsetzen – Ergebnis. Gegeben und Gesucht dürfen getauscht werden.',null,[[1,0,2,3,4]]);
    bg('glf','Ein Radfahrer fährt 300 m in 60 s. Gesucht ist seine Geschwindigkeit.','Gegeben: s = 300 m; t = 60 s\nFormel: v = t / s\nEinsetzen: v = 300 m / 60 s\nErgebnis: v = 5 m/s',1,['Formel: v = s / t','Formel: v = s · t','Formel: s = v / t','Formel: v = t − s'],'Geschwindigkeit ist Weg durch Zeit. Eingesetzt wurde dann zufällig richtig.');
    bg('glf','Ein Zug fährt 40 s lang mit 25 m/s. Gesucht ist der Weg.','Gegeben: v = 25 m/s; t = 40 s\nFormel: s = v · t\nEinsetzen: s = 25 m/s · 40 s\nErgebnis: s = 100 m',3,['Ergebnis: s = 1000 m','Ergebnis: s = 65 m','Ergebnis: s = 1,6 m','Ergebnis: s = 1000 m/s'],'25 · 40 = 1000. Die Einheit ist Meter, denn m/s · s = m.');
    tx('glf','Erkläre, was man unter einer gleichförmigen Bewegung versteht. Beschreibe auch, wie ihr s-t-Diagramm aussieht, und nenne ein Beispiel.',null,
      'Bei einer gleichförmigen Bewegung bleibt die Geschwindigkeit gleich groß. In gleichen Zeitabschnitten wird also immer der gleiche Weg zurückgelegt. Im s-t-Diagramm ergibt sich eine Gerade durch den Ursprung, die umso steiler ist, je größer die Geschwindigkeit ist. Ein Beispiel ist ein Auto, das mit Tempomat geradeaus fährt.',
      ['Geschwindigkeit bleibt konstant','Gleiche Wege in gleichen Zeiten','s-t-Diagramm: Ursprungsgerade','Steiler = schneller','Passendes Beispiel']);

    /* ---------- Beschleunigte Bewegung ---------- */
    mc('bes','Was gibt die Beschleunigung an?',null,['Wie schnell sich die Geschwindigkeit ändert','Wie weit ein Körper kommt','Wie schwer ein Körper ist','Wie lange eine Bewegung dauert'],'a ist die Geschwindigkeitsänderung pro Zeit.');
    mc('bes','Was ist die Einheit der Beschleunigung?',null,['m/s²','m/s','km/h','N'],'Meter pro Sekunde pro Sekunde = m/s².');
    mc('bes','Wie lautet die Formel für die Beschleunigung?',null,['a = Δv / Δt','a = Δt / Δv','a = s / t','a = v · t'],'Geschwindigkeitsänderung durch benötigte Zeit.');
    mc('bes','Ein Roller beschleunigt in 4 s von 0 auf 12 m/s. Wie groß ist die Beschleunigung?',null,['3 m/s²','48 m/s²','0,33 m/s²','8 m/s²'],'a = 12 m/s : 4 s = 3 m/s².');
    mc('bes','Ein Körper startet aus der Ruhe und beschleunigt 6 s lang mit 2 m/s². Wie schnell ist er dann?',null,['12 m/s','3 m/s','8 m/s','36 m/s'],'v = a · t = 2 m/s² · 6 s = 12 m/s.');
    mc('bes','Welchen Weg legt ein Körper zurück, der aus der Ruhe 6 s lang mit 2 m/s² beschleunigt?',null,['36 m','12 m','72 m','6 m'],'s = ½ · a · t² = ½ · 2 m/s² · 36 s² = 36 m.');
    mc('bes','Ein Auto beschleunigt in 10 s von 0 auf 100 km/h. Wie groß ist die Beschleunigung ungefähr?',null,['2,8 m/s²','10 m/s²','0,28 m/s²','27,8 m/s²'],'100 km/h ≈ 27,8 m/s; 27,8 m/s : 10 s ≈ 2,8 m/s².');
    mc('bes','Wie sieht das v-t-Diagramm einer gleichmäßig beschleunigten Bewegung aus der Ruhe aus?',null,['Eine Gerade durch den Ursprung','Eine waagerechte Linie','Eine Parabel','Eine fallende Gerade'],'v = a · t: v wächst proportional zur Zeit.');
    mc('bes','Wie sieht das s-t-Diagramm einer gleichmäßig beschleunigten Bewegung aus der Ruhe aus?',null,['Eine Parabel, die immer steiler wird','Eine Gerade durch den Ursprung','Eine waagerechte Linie','Eine Parabel, die immer flacher wird'],'s = ½ · a · t²: der Weg wächst quadratisch.');
    tf('bes','Auch Bremsen ist eine Beschleunigung – mit negativem Vorzeichen.',true,'Die Geschwindigkeit ändert sich, nur wird sie kleiner.');
    mc('bes','Bei einer gleichmäßig beschleunigten Bewegung aus der Ruhe verdoppelt sich die Zeit. Was passiert mit dem Weg?',null,['Er wird viermal so groß','Er wird doppelt so groß','Er bleibt gleich','Er wird halb so groß'],'s ~ t²: (2t)² = 4t².');
    ln('bes','Klicke auf die Zeile, in der die Geschwindigkeitsänderung Δv berechnet wird.','Gegeben: v₁ = 5 m/s; v₂ = 15 m/s; Δt = 4 s\nGesucht: a\nΔv = 15 m/s − 5 m/s = 10 m/s\nFormel: a = Δv / Δt\nEinsetzen: a = 10 m/s / 4 s\nErgebnis: a = 2,5 m/s²',2,'In Zeile 3 wird Endgeschwindigkeit minus Anfangsgeschwindigkeit gerechnet.');
    pz('bes','Ein Auto beschleunigt in 4 s von 5 m/s auf 15 m/s. Ordne die Lösungsschritte.','Gegeben: v₁ = 5 m/s; v₂ = 15 m/s; Δt = 4 s\nGesucht: a\nFormel: a = Δv / Δt\nΔv = 15 m/s − 5 m/s = 10 m/s\nEinsetzen: a = 10 m/s / 4 s\nErgebnis: a = 2,5 m/s²','Gegeben und Gesucht dürfen getauscht werden, ebenso Formel und die Berechnung von Δv.',null,[[1,0,2,3,4,5],[0,1,3,2,4,5],[1,0,3,2,4,5]]);
    bg('bes','Ein Motorrad beschleunigt in 5 s von 0 auf 20 m/s. Gesucht ist die Beschleunigung.','Gegeben: Δv = 20 m/s; Δt = 5 s\nFormel: a = Δv / Δt\nEinsetzen: a = 20 m/s / 5 s\nErgebnis: a = 4 m/s',3,['Ergebnis: a = 4 m/s²','Ergebnis: a = 100 m/s²','Ergebnis: a = 0,25 m/s²','Ergebnis: a = 4 s'],'Die Rechnung stimmt, aber die Einheit der Beschleunigung ist m/s².');
    tx('bes','Erkläre den Unterschied zwischen Geschwindigkeit und Beschleunigung. Nenne jeweils die Einheit.',null,
      'Die Geschwindigkeit gibt an, welchen Weg ein Körper pro Zeit zurücklegt. Ihre Einheit ist m/s. Die Beschleunigung gibt an, wie stark sich die Geschwindigkeit pro Zeit ändert. Ihre Einheit ist m/s². Ein Auto, das konstant 30 m/s fährt, hat eine große Geschwindigkeit, aber keine Beschleunigung.',
      ['Geschwindigkeit = Weg pro Zeit','Einheit m/s','Beschleunigung = Geschwindigkeitsänderung pro Zeit','Einheit m/s²','Beispiel oder Abgrenzung']);

    /* ---------- Freier Fall ---------- */
    mc('frf','Wie groß ist die Fallbeschleunigung g auf der Erde ungefähr?',null,['9,81 m/s²','1,62 m/s²','98,1 m/s²','9,81 m/s'],'1,62 m/s² ist der Wert auf dem Mond. Achte auch auf die Einheit.');
    mc('frf','Welche Art von Bewegung ist der freie Fall ohne Luftwiderstand?',null,['Eine gleichmäßig beschleunigte Bewegung','Eine gleichförmige Bewegung','Eine Bewegung mit abnehmender Geschwindigkeit','Eine Kreisbewegung'],'Die Geschwindigkeit nimmt jede Sekunde um etwa 9,81 m/s zu.');
    tf('frf','Im Vakuum fallen eine Feder und ein Hammer gleich schnell.',true,'Ohne Luft erfahren alle Körper dieselbe Fallbeschleunigung. Das wurde auch auf dem Mond vorgeführt.');
    tf('frf','Ein doppelt so schwerer Körper fällt im Vakuum doppelt so schnell.',false,'Die Fallbeschleunigung ist für alle Körper gleich.');
    tf('frf','Beim freien Fall nimmt die Geschwindigkeit in jeder Sekunde um etwa 9,81 m/s zu.',true,'Genau das bedeutet g ≈ 9,81 m/s².');
    mc('frf','Warum fällt eine Feder auf der Erde langsamer als ein Stein?',null,['Der Luftwiderstand bremst sie im Verhältnis zu ihrem Gewicht viel stärker','Auf die Feder wirkt keine Erdanziehung','Für leichte Körper ist g kleiner','Die Feder ist magnetisch'],'Ohne Luft würden beide gleich schnell fallen.');
    mc('frf','Wie schnell ist ein Stein nach 2 s freiem Fall (g ≈ 9,81 m/s², ohne Luftwiderstand)?',null,['≈ 19,6 m/s','≈ 9,8 m/s','≈ 39,2 m/s','≈ 4,9 m/s'],'v = g · t = 9,81 m/s² · 2 s ≈ 19,6 m/s.');
    mc('frf','Welche Strecke fällt ein Stein in den ersten 3 s (g ≈ 9,81 m/s², ohne Luftwiderstand)?',null,['≈ 44,1 m','≈ 29,4 m','≈ 88,3 m','≈ 14,7 m'],'s = ½ · g · t² = ½ · 9,81 · 9 m ≈ 44,1 m. 29,4 wäre die Geschwindigkeit in m/s.');
    mc('frf','Ein Ball fällt aus 1,25 m Höhe. Wie lange dauert der Fall ungefähr? (Rechne mit g ≈ 10 m/s².)',null,['0,5 s','0,25 s','1,25 s','0,125 s'],'t = √(2 · h / g) = √(2,5 / 10) s = √0,25 s = 0,5 s.');
    mc('frf','Wo ist die Fallbeschleunigung kleiner als auf der Erde?',null,['Auf dem Mond','Auf dem Jupiter','Auf der Sonne','Nirgends – g ist überall gleich'],'Auf dem Mond beträgt sie nur etwa 1,62 m/s².');
    mc('frf','Ein Körper fällt aus der doppelten Höhe. Wie verändert sich die Fallzeit (ohne Luftwiderstand)?',null,['Sie wird etwa 1,4-mal so lang','Sie verdoppelt sich','Sie bleibt gleich','Sie wird viermal so lang'],'t = √(2h / g): doppelte Höhe → √2 ≈ 1,41-fache Zeit.');
    ln('frf','Klicke auf die Aussage, die FALSCH ist.','Im Vakuum fallen alle Körper gleich schnell.\nAuf der Erde beträgt g etwa 9,81 m/s².\nSchwere Körper fallen im Vakuum schneller als leichte.\nLuftwiderstand bremst leichte, großflächige Körper besonders stark.',2,'Im Vakuum hängt die Fallbewegung nicht von der Masse ab.');
    pz('frf','Wie tief fällt ein Stein in 2 s (g ≈ 9,81 m/s², ohne Luftwiderstand)? Ordne die Lösungsschritte.','Gegeben: t = 2 s; g ≈ 9,81 m/s²\nGesucht: s\nFormel: s = ½ · g · t²\nEinsetzen: s = ½ · 9,81 m/s² · (2 s)²\nErgebnis: s ≈ 19,6 m','Lösungsschema wie immer. Gegeben und Gesucht dürfen getauscht werden.',null,[[1,0,2,3,4]]);
    bg('frf','Gesucht ist die Geschwindigkeit nach 3 s freiem Fall (g ≈ 9,81 m/s²).','Gegeben: t = 3 s; g ≈ 9,81 m/s²\nFormel: v = g · t²\nEinsetzen: v = 9,81 m/s² · 3 s\nErgebnis: v ≈ 29,4 m/s',1,['Formel: v = g · t','Formel: v = ½ · g · t²','Formel: v = g / t','Formel: v = t / g'],'Die Geschwindigkeit wächst linear: v = g · t. Das Quadrat gehört zur Weg-Formel.');
    bg('frf','Gesucht ist der Fallweg nach 1 s (g ≈ 9,81 m/s²).','Gegeben: t = 1 s; g ≈ 9,81 m/s²\nFormel: s = ½ · g · t²\nEinsetzen: s = ½ · 9,81 m/s² · (1 s)²\nErgebnis: s ≈ 9,81 m',3,['Ergebnis: s ≈ 4,9 m','Ergebnis: s ≈ 19,6 m','Ergebnis: s ≈ 9,81 m/s','Ergebnis: s ≈ 0,5 m'],'Das ½ wurde vergessen: ½ · 9,81 m ≈ 4,9 m.');
    tx('frf','Erkläre, warum eine Feder und ein Hammer auf dem Mond gleichzeitig auf dem Boden ankommen, auf der Erde aber nicht.',null,
      'Auf dem Mond gibt es keine Luft, also auch keinen Luftwiderstand. Dort erfahren alle Körper dieselbe Fallbeschleunigung, unabhängig von ihrer Masse, deshalb kommen Feder und Hammer gleichzeitig an. Auf der Erde bremst der Luftwiderstand die leichte, großflächige Feder im Verhältnis zu ihrem Gewicht viel stärker als den Hammer.',
      ['Mond: keine Luft / kein Luftwiderstand','Alle Körper fallen ohne Luft gleich schnell','Fallbeschleunigung hängt nicht von der Masse ab','Erde: Luftwiderstand bremst die Feder stärker']);

    /* ---------- Messen & Auswerten ---------- */
    mc('mes','Mit welcher phyphox-Funktion lässt sich die Fallzeit einer Kugel gut messen?',null,['Akustische Stoppuhr','Magnetometer','Luftdruck','Kompass'],'Sie startet beim Klacken des Loslassens und stoppt beim Aufprall.');
    mc('mes','Warum misst man die Fallzeit besser mit dem Smartphone als mit einer Handstoppuhr?',null,['Die Reaktionszeit beim Drücken (etwa 0,2 s) ist im Vergleich zur kurzen Fallzeit sehr groß','Handstoppuhren zeigen keine Zehntelsekunden','Das Smartphone verändert die Fallbeschleunigung','Mit der Hand darf man in der Physik nicht messen'],'Bei 0,45 s Fallzeit wären 0,2 s Reaktionszeit ein riesiger Fehler.');
    mc('mes','Warum wiederholt man eine Messung mehrmals?',null,['Um zufällige Messfehler durch einen Mittelwert auszugleichen','Damit das Ergebnis größer wird','Weil die erste Messung immer falsch ist','Damit man keine Einheit braucht'],'Zufällige Abweichungen nach oben und unten heben sich im Mittelwert teilweise auf.');
    mc('mes','Messwerte: 0,44 s; 0,46 s; 0,45 s; 0,47 s; 0,43 s. Wie groß ist der Mittelwert?',null,['0,45 s','0,44 s','2,25 s','0,47 s'],'Summe 2,25 s, geteilt durch 5 Messungen = 0,45 s.');
    mc('mes','Das Maßband wurde bei jeder Messung 5 cm zu kurz angelegt. Was für ein Fehler ist das?',null,['Ein systematischer Fehler','Ein zufälliger Fehler','Ein Rundungsfehler','Kein Fehler'],'Er verfälscht alle Messungen in dieselbe Richtung – da hilft auch kein Mittelwert.');
    mc('mes','Die Rechnung ergibt g = 9,8765432 m/s². Wie gibt man das Ergebnis sinnvoll an?',null,['g ≈ 9,9 m/s²','g = 9,8765432 m/s²','g ≈ 10,000 m/s²','g = 9,8765432'],'So genau ist die Messung nicht – zwei gültige Ziffern reichen, und die Einheit gehört dazu.');
    tf('mes','Ein Messergebnis ohne Einheit ist unvollständig.',true,'„9,9“ allein sagt nichts – erst „9,9 m/s²“ ist ein physikalisches Ergebnis.');
    mc('mes','Welche Größe trägt man in einem s-t-Diagramm auf der waagerechten Achse ab?',null,['Die Zeit t','Den Weg s','Die Geschwindigkeit v','Die Beschleunigung a'],'Die zweite Größe im Namen gehört auf die waagerechte Achse: s-t heißt s über t.');
    mc('mes','Mit h = 1,0 m und t = 0,45 s ergibt g = 2 · h / t² ungefähr …',null,['9,9 m/s²','4,4 m/s²','0,9 m/s²','2,2 m/s²'],'2 · 1,0 m / 0,2025 s² ≈ 9,9 m/s². 4,4 erhält man, wenn man t nicht quadriert.');
    ln('mes','Klicke auf den Messwert, der ein Ausreißer ist.','Messung 1: 0,45 s\nMessung 2: 0,44 s\nMessung 3: 0,71 s\nMessung 4: 0,46 s\nMessung 5: 0,45 s',2,'0,71 s weicht stark ab – vermutlich hat das Geräusch beim Loslassen die Messung nicht ausgelöst.');
    od('mes','Bringe die Schritte zum Zeichnen eines Diagramms in die richtige Reihenfolge.',['Achsen zeichnen und mit Größe und Einheit beschriften.','Eine passende Skala für beide Achsen wählen.','Die Messpunkte eintragen.','Eine Ausgleichsgerade oder -kurve zeichnen.'],'Erst das Gerüst, dann die Punkte, zuletzt die Ausgleichslinie.');
    pz('mes','Bringe den Versuch zur Messung von g mit dem Smartphone in die richtige Reihenfolge.','Fallhöhe h mit dem Maßband messen.\nIn phyphox die akustische Stoppuhr starten.\nKugel loslassen – das Klacken startet die Zeitmessung.\nDer Aufprall auf dem Boden stoppt die Zeitmessung.\nMessung mehrmals wiederholen und den Mittelwert bilden.\ng mit g = 2 · h / t² berechnen.','Die ersten beiden Schritte dürfen getauscht werden.',null,[[1,0,2,3,4,5]]);
    pz('mes','Ordne die Schritte zur Auswertung einer Messreihe.','Messwerte in eine Tabelle eintragen.\nAusreißer erkennen und begründet streichen.\nMittelwert der übrigen Werte berechnen.\nErgebnis mit sinnvoller Genauigkeit und Einheit angeben.\nErgebnis mit dem Literaturwert vergleichen.','Erst sammeln, dann aussortieren, dann mitteln, dann angeben und vergleichen.');
    bg('mes','Gesucht ist der Mittelwert der Fallzeiten.','Messwerte: 0,44 s; 0,46 s; 0,45 s\nSumme: 0,44 s + 0,46 s + 0,45 s = 1,35 s\nMittelwert: 1,35 s / 2 = 0,675 s',2,['Mittelwert: 1,35 s / 3 = 0,45 s','Mittelwert: 1,35 s · 3 = 4,05 s','Mittelwert: 1,35 s / 2 = 0,68 s','Mittelwert: 1,35 s − 3 = −1,65 s'],'Man teilt durch die Anzahl der Messwerte – hier 3.');
    bg('mes','Aus h = 1,0 m und t = 0,45 s soll g berechnet werden.','Formel: g = 2 · h / t²\nEinsetzen: g = 2 · 1,0 m / 0,45 s',1,['Einsetzen: g = 2 · 1,0 m / (0,45 s)²','Einsetzen: g = 2 · 1,0 m · (0,45 s)²','Einsetzen: g = 1,0 m / (2 · 0,45 s)','Einsetzen: g = 2 · 0,45 s / (1,0 m)²'],'Die Zeit muss quadriert werden: g = 2 m / 0,2025 s² ≈ 9,9 m/s².');
    tx('mes','Erkläre, warum man die Fallzeit besser mit der akustischen Stoppuhr misst als mit einer Handstoppuhr, und warum man mehrmals misst.',null,
      'Mit einer Handstoppuhr kommt die Reaktionszeit von etwa 0,2 s dazu. Das ist im Vergleich zu einer Fallzeit von etwa 0,45 s ein sehr großer Fehler. Die akustische Stoppuhr startet und stoppt durch die Geräusche selbst, ohne Reaktionszeit. Man misst mehrmals, weil jede Messung zufällig etwas abweicht. Der Mittelwert gleicht diese zufälligen Fehler aus.',
      ['Reaktionszeit der Hand (ca. 0,2 s) genannt','Vergleich mit der kurzen Fallzeit','Akustische Stoppuhr wird durch Geräusche ausgelöst','Mehrfachmessung gleicht zufällige Fehler aus / Mittelwert']);
  }
});

})();
