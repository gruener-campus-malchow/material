/* =====================================================================
   SEKTOR  „Felder (LK 12)“  ·  Quadrant Physik
   Koordinaten und Felder, Gravitation, Keplersche Gesetze, elektrische
   Felder, Kondensatoren, Magnetfelder. Grundlage: Kursmaterial LK 12
   (gcm.schule/material/2027/physik/lk12). Aufbau: siehe vorlage/sektor-vorlage.js
   ===================================================================== */
(function () {

/* kleine Feldlinien-Skizzen als SVG für die Lektionen */
function skizze(inhalt, cap){
  return '<div class="diag"><svg viewBox="0 0 340 200" role="img" aria-label="' + cap + '">' + inhalt + '</svg><div class="dcap">' + cap + '</div></div>';
}
const PFEIL = (x1, y1, x2, y2, f) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="stroke:' + f + ';stroke-width:2"/>';
function radial(cx, cy, f, txt, len){
  len = len || 75;
  let s = '<circle cx="' + cx + '" cy="' + cy + '" r="14" style="fill:' + f + '"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" style="fill:#000;font:16px sans-serif">' + txt + '</text>';
  for(let i = 0; i < 12; i++){ const w = i * Math.PI / 6, c = Math.cos(w), d = Math.sin(w); s += PFEIL(cx + 20 * c, cy + 20 * d, cx + len * c, cy + len * d, f); }
  return s;
}
/* zwei Platten von x1 (+) bis x2 (−) mit homogenem Feld dazwischen */
function platten(x1, x2){
  x1 = x1 || 60; x2 = x2 || 272;
  const m = (x1 + x2) / 2;
  let s = '<rect x="' + x1 + '" y="30" width="8" height="140" style="fill:var(--r)"/><rect x="' + x2 + '" y="30" width="8" height="140" style="fill:var(--t)"/>' +
    '<text x="' + (x1 - 10) + '" y="25" style="fill:var(--r);font:16px sans-serif">+</text><text x="' + (x2 + 10) + '" y="25" style="fill:var(--t);font:16px sans-serif">−</text>';
  for(let y = 45; y <= 155; y += 22) s += PFEIL(x1 + 12, y, x2 - 6, y, 'var(--o)') + '<polygon points="' + (m - 6) + ',' + (y - 5) + ' ' + (m + 6) + ',' + y + ' ' + (m - 6) + ',' + (y + 5) + '" style="fill:var(--o)"/>';
  return s;
}

const LESSONS = [
{
  id:'fko', cat:'fko', group:'Felder und Gravitation', title:'Koordinaten & Felder', kurz:'Kartesische und Polarkoordinaten, was ein Feld ist',
  intro:'<b>Koordinaten</b> beschreiben Punkte eindeutig durch Zahlen. Ein <b>Feld</b> ordnet jedem Punkt im Raum eine physikalische Größe zu, zum Beispiel die Kraft, die dort auf einen Probekörper wirkt.',
  parts:[
    {h:'Kartesisch und polar', p:'In <b>kartesischen Koordinaten</b> gibt man einen Punkt in der Ebene durch (x, y) an. In <b>Polarkoordinaten</b> gibt man den Abstand <b>r</b> vom Pol und den Winkel <b>φ</b> zur Polachse an. Umrechnung: <b>x = r · cos φ</b>, <b>y = r · sin φ</b> und <b>r = √(x² + y²)</b>.',
     code:'Gegeben: P(3 | 4) kartesisch\nGesucht: r und φ\nr = √(3² + 4²) = √25\nφ = arctan(4 / 3)', out:'r = 5; φ ≈ 53,1°'},
    {h:'Nicht eindeutig, aber eindeutig genug', p:'In Polarkoordinaten hat ein Punkt viele Darstellungen: (r, φ) und (r, φ + 360°) beschreiben denselben Punkt. Auf einer <b>Kugeloberfläche</b> gibt es kein Koordinatensystem, das alle Punkte ohne Sonderstellen beschreibt. Bei Längen- und Breitengraden sind das die Pole.'},
    {h:'Felder darstellen', p:'Ein Kraftfeld zeichnet man mit <b>Feldlinien</b>. Die Richtung der Linie zeigt die Richtung der Kraft, die <b>Dichte</b> der Linien zeigt die Stärke des Feldes. Feldlinien schneiden sich nie. In einem <b>homogenen</b> Feld sind Stärke und Richtung überall gleich: Die Linien sind parallel und gleich dicht. Sonst ist das Feld <b>inhomogen</b>.',
     html: skizze(radial(80, 100, 'var(--o)', 'M', 62) + platten(200, 310), 'Links ein radiales (inhomogenes) Feld, rechts ein homogenes Feld zwischen zwei Platten.')}
  ],
  merke:['x = r · cos φ, y = r · sin φ, r = √(x² + y²).','Ein Feld ordnet jedem Raumpunkt eine Größe zu.','Feldliniendichte zeigt die Feldstärke, Feldlinien schneiden sich nie.','Homogen: parallele, gleich dichte Feldlinien.'],
  fehler:['Den Winkel im Taschenrechner im Bogenmaß rechnen, obwohl Grad gemeint sind.','Feldlinien zeichnen, die sich kreuzen.','Ein radiales Feld als homogen bezeichnen, nur weil die Linien gerade sind.']
},
{
  id:'gra', cat:'gra', group:'Felder und Gravitation', title:'Gravitation', kurz:'Gravitationsgesetz, Feldstärke und kosmische Geschwindigkeit',
  intro:'Alle Massen ziehen sich gegenseitig an. Newton hat dafür ein Gesetz gefunden, das für den fallenden Apfel genauso gilt wie für den Mond auf seiner Bahn.',
  parts:[
    {h:'Newtonsches Gravitationsgesetz', p:'Zwei Massen m₁ und m₂ im Abstand r ziehen sich mit <b>F = G · m₁ · m₂ / r²</b> an. G ≈ 6,674 · 10⁻¹¹ N·m²/kg² ist die Gravitationskonstante. Doppelter Abstand bedeutet also nur noch ein Viertel der Kraft.'},
    {h:'Gravitationsfeldstärke', p:'Die Feldstärke ist die Kraft pro Masse eines Probekörpers: <b>g = F / m</b>. Für einen Himmelskörper mit Masse M gilt im Abstand r vom Mittelpunkt <b>g = G · M / r²</b>. Das Feld ist <b>radial</b> und damit inhomogen. Nahe der Oberfläche ändert es sich aber kaum, deshalb rechnet man dort mit einem homogenen Feld.',
     code:'Gegeben: M = 7,35 · 10²² kg; R = 1,737 · 10⁶ m (Mond)\nGesucht: g auf der Mondoberfläche\nFormel: g = G · M / R²\nEinsetzen: g = 6,674 · 10⁻¹¹ · 7,35 · 10²² / (1,737 · 10⁶)²', out:'g ≈ 1,63 m/s²'},
    {h:'Warum fällt der Mond nicht herunter?', p:'Er fällt ständig, aber er ist so schnell, dass er an der Erde vorbeifällt. Auf einer Kreisbahn liefert die Gravitationskraft genau die nötige <b>Zentripetalkraft</b>: G · M · m / r² = m · v² / r. Daraus folgt <b>v = √(G · M / r)</b>. Dicht über der Erdoberfläche (r ≈ R) ergibt sich die <b>erste kosmische Geschwindigkeit</b> von etwa 7,9 km/s. Um das Erdfeld ganz zu verlassen, braucht man die zweite kosmische Geschwindigkeit von etwa 11,2 km/s.'}
  ],
  merke:['F = G · m₁ · m₂ / r² – die Kraft fällt mit dem Quadrat des Abstands.','g = G · M / r² ist unabhängig von der Masse des Probekörpers.','Kreisbahn: Gravitationskraft = Zentripetalkraft, v = √(G · M / r).','1. kosmische Geschwindigkeit ≈ 7,9 km/s, 2. ≈ 11,2 km/s.'],
  fehler:['r als Höhe über der Oberfläche einsetzen statt als Abstand vom Mittelpunkt.','Das Quadrat beim Abstand vergessen.','Glauben, im Orbit gebe es keine Schwerkraft – die Astronauten fallen nur gemeinsam mit der Station.']
},
{
  id:'kep', cat:'kep', group:'Felder und Gravitation', title:'Keplersche Gesetze', kurz:'Ellipsenbahnen, Flächensatz und T²/a³ = konstant',
  intro:'Johannes Kepler hat aus genauen Beobachtungsdaten drei Gesetze für die Planetenbahnen abgeleitet. Newton konnte sie später mit dem Gravitationsgesetz begründen.',
  parts:[
    {h:'Die drei Gesetze', p:'<b>1.</b> Die Planeten bewegen sich auf <b>Ellipsen</b>, die Sonne steht in einem Brennpunkt. <b>2.</b> Der Fahrstrahl Sonne–Planet überstreicht in gleichen Zeiten <b>gleich große Flächen</b>. Ein Planet ist also in Sonnennähe schneller als in Sonnenferne. <b>3.</b> Die Quadrate der Umlaufzeiten verhalten sich wie die dritten Potenzen der großen Halbachsen: <b>T² / a³ = C</b>.'},
    {h:'Die Kepler-Konstante', p:'C hängt nur vom <b>Zentralkörper</b> ab. Setzt man Gravitationskraft und Zentripetalkraft gleich, erhält man <b>C = 4π² / (G · M)</b>. Für die Sonne ist C ≈ 2,97 · 10⁻¹⁹ s²/m³, für die Erde (Mond, Satelliten) C ≈ 9,9 · 10⁻¹⁴ s²/m³.',
     code:'Gegeben: a(Mars) = 1,524 AE; T(Erde) = 1 a; a(Erde) = 1 AE\nGesucht: T(Mars)\nFormel: T² / a³ = konstant\nT(Mars) = 1 a · √(1,524³)', out:'T(Mars) ≈ 1,88 a ≈ 687 Tage'},
    {h:'Grenzen des Modells', p:'Streng genommen kreisen Sonne und Planet um ihren <b>gemeinsamen Schwerpunkt</b>. Weil die Sonnenmasse viel größer ist als die Planetenmasse, liegt er nahe am Sonnenmittelpunkt, und Keplers Gesetze gelten sehr gut.'}
  ],
  merke:['1. Ellipsen, Sonne im Brennpunkt.','2. Gleiche Flächen in gleichen Zeiten: in Sonnennähe schneller.','3. T² / a³ = C = 4π² / (G · M), gleich für alle Körper um denselben Zentralkörper.'],
  fehler:['Die Kepler-Konstante der Sonne für Satelliten der Erde verwenden.','a² statt a³ (oder T statt T²) einsetzen.','Annehmen, die Sonne stehe im Mittelpunkt der Ellipse.']
},
{
  id:'ele', cat:'ele', group:'Elektrostatik', title:'Elektrische Felder', kurz:'Coulomb, Feldstärke E = F/q, Spannung U = E · d',
  intro:'Elektrische Ladungen erzeugen um sich ein <b>elektrisches Feld</b>. Auf jede andere Ladung in diesem Feld wirkt eine Kraft. Vieles ist wie beim Gravitationsfeld, nur gibt es zwei Ladungsarten: Gleiche stoßen sich ab, ungleiche ziehen sich an.',
  parts:[
    {h:'Feldlinienbilder', p:'Feldlinien beginnen an <b>positiven</b> und enden an <b>negativen</b> Ladungen. Eine Punktladung hat ein radiales Feld, zwei parallele, entgegengesetzt geladene Platten erzeugen dazwischen ein <b>homogenes</b> Feld. Auf leitende Oberflächen treffen die Feldlinien <b>senkrecht</b>.',
     html: skizze(platten(), 'Homogenes Feld im Plattenkondensator: Die Feldlinien verlaufen von + nach −.')},
    {h:'Coulombsches Gesetz und Feldstärke', p:'Zwei Punktladungen im Abstand r: <b>F = 1/(4π·ε₀) · Q₁ · Q₂ / r²</b> mit ε₀ ≈ 8,854 · 10⁻¹² As/(Vm). Die <b>Feldstärke</b> ist <b>E = F / q</b> (Einheit N/C = V/m). Für eine Punktladung Q gilt E = 1/(4π·ε₀·εᵣ) · Q / r².'},
    {h:'Arbeit und Spannung', p:'Verschiebt man eine Ladung q im homogenen Feld um die Strecke s entlang der Feldlinien, ist die Arbeit W = F · s = q · E · s. Zwischen den Platten eines Kondensators mit Abstand d gilt <b>U = E · d</b>, also E = U / d.',
     code:'Gegeben: U = 1,5 kV; d = 3,2 cm = 0,032 m; q = 20 nC\nGesucht: F auf die Ladung\nE = U / d = 1500 V / 0,032 m = 46 875 V/m\nF = q · E = 20 · 10⁻⁹ C · 46 875 V/m', out:'F ≈ 0,94 mN'}
  ],
  merke:['Feldlinien: von + nach −, senkrecht auf Leiteroberflächen.','F = 1/(4π·ε₀) · Q₁ · Q₂ / r².','E = F / q, im Plattenkondensator E = U / d.','W = q · U.'],
  fehler:['Abstand in cm statt in m einsetzen.','Feldlinien an negativen Ladungen beginnen lassen.','Vergessen, dass die Kraft auf eine negative Ladung entgegen der Feldrichtung zeigt.']
},
{
  id:'kon', cat:'kon', group:'Elektrostatik', title:'Kondensatoren als Speicher', kurz:'C = Q/U, Schaltungen, Energie ½CU² und Entladung',
  intro:'Ein <b>Kondensator</b> speichert Ladung und damit Energie im elektrischen Feld zwischen seinen Platten. Superkondensatoren speichern Bremsenergie in Bussen und Straßenbahnen.',
  parts:[
    {h:'Kapazität', p:'Die Kapazität gibt an, wie viel Ladung pro Volt gespeichert wird: <b>C = Q / U</b>, Einheit Farad (F = C/V). Für einen Plattenkondensator gilt <b>C = ε₀ · εᵣ · A / d</b>. Ein <b>Dielektrikum</b> zwischen den Platten erhöht C um den Faktor εᵣ.'},
    {h:'Reihe und parallel', p:'<b>Parallel</b> addieren sich die Kapazitäten: C = C₁ + C₂ + … In <b>Reihe</b> addieren sich die Kehrwerte: 1/C = 1/C₁ + 1/C₂ + … Dafür teilt sich die Spannung auf. So kann man aus Kondensatoren für 5,5 V einen Speicher für 12 V bauen: Drei 1-F-Kondensatoren in Reihe vertragen 16,5 V und haben zusammen 1/3 F.'},
    {h:'Energie', p:'Die gespeicherte Energie ist <b>E = ½ · C · U²</b>. Halbiert sich die Spannung, bleibt nur ein Viertel der Energie übrig.',
     code:'Gegeben: C = 1/3 F; U = 12 V; Lüfter: 12 V, 0,23 A\nE = ½ · 1/3 F · (12 V)² = 24 J\nP = U · I = 12 V · 0,23 A = 2,76 W\nt = E / P = 24 J / 2,76 W', out:'t ≈ 8,7 s (Obergrenze, die Spannung sinkt ja)'},
    {h:'Entladung über einen Widerstand', p:'Beim Entladen über R sinkt die Spannung <b>exponentiell</b>: U(t) = U₀ · e^(−t/τ) mit der Zeitkonstante <b>τ = R · C</b>. Nach τ ist noch etwa 37 % der Anfangsspannung übrig, die Halbwertszeit ist τ · ln 2. Eine Batterie hält ihre Spannung dagegen lange fast konstant.'}
  ],
  merke:['C = Q / U = ε₀ · εᵣ · A / d.','Parallel: C addieren. Reihe: Kehrwerte addieren.','E = ½ · C · U².','Entladung: τ = R · C, nach τ noch 37 %.','Superkondensator: hohe Leistung, viele Zyklen. Akku: hohe Energiedichte.'],
  fehler:['Die Regeln für Reihen- und Parallelschaltung von Widerständen auf Kondensatoren übertragen – sie sind genau umgekehrt.','In E = ½ · C · U² das Quadrat vergessen.','µF und kΩ nicht in F und Ω umrechnen.']
},
{
  id:'mag', cat:'mag', group:'Elektrodynamik', title:'Magnetfelder', kurz:'Dauermagnete, Elektromagnete und das Erdmagnetfeld',
  intro:'Magnetfelder entstehen durch <b>bewegte Ladungen</b>: durch Ströme in Leitern und durch die magnetischen Momente der Elektronen in Stoffen wie Eisen.',
  parts:[
    {h:'Dauermagnete', p:'In ferromagnetischen Stoffen (Eisen, Nickel, Kobalt, Neodym-Eisen-Bor) bilden sich Bereiche gleich ausgerichteter <b>Elementarmagnete</b>. Im magnetisierten Zustand zeigen sie überwiegend in eine Richtung. Magnetische Feldlinien sind <b>geschlossen</b>: außen vom Nord- zum Südpol, innen zurück. Zwischen den Schenkeln eines U-Magneten ist das Feld annähernd homogen.'},
    {h:'Ströme erzeugen Magnetfelder', p:'Um einen geraden Leiter verlaufen die Feldlinien in <b>konzentrischen Kreisen</b>. Die Richtung liefert die <b>Linke-Hand-Regel</b>: Zeigt der Daumen in Richtung der Elektronenbewegung (vom Minus- zum Pluspol), zeigen die gekrümmten Finger die Richtung der Feldlinien. Im Inneren einer langen Spule ist das Feld nahezu homogen. Ein <b>Eisenkern</b> verstärkt es stark, ähnlich wie ein Dielektrikum die Kapazität erhöht: In beiden Fällen richten sich Dipole im Feld aus.'},
    {h:'Das Erdmagnetfeld messen', p:'Smartphones haben einen Magnetfeldsensor für drei Raumachsen. Mit <b>phyphox</b> misst man Bx, By und Bz, der Betrag ist B = √(Bx² + By² + Bz²). In Deutschland liegt er bei etwa 49–50 µT, in Braunschweig wurden 49 612 nT gemessen. Weil Lautsprecher und Hülle stören, misst man mehrmals, dreht das Handy und mittelt.'}
  ],
  merke:['Magnetische Feldlinien sind geschlossen: außen N → S.','Gerader Leiter: Kreise; Spule innen: nahezu homogen.','Linke-Hand-Regel: Daumen in Elektronenrichtung, Finger zeigen das Feld.','Eisenkern verstärkt das Spulenfeld.','Erdmagnetfeld in Deutschland ≈ 50 µT.'],
  fehler:['Den Nordpol der Kompassnadel mit dem magnetischen Nordpol der Erde gleichsetzen – am geographischen Nordpol liegt ein magnetischer Südpol.','Linke-Hand-Regel mit technischer Stromrichtung (+ → −) anwenden.','Nur eine Achse des Sensors auswerten.']
}
];

Konsole.sektor({
  id: 'felder-lk12',
  quadrant: 'physik',
  titel: 'Felder (LK 12)',
  kurz: 'Felder LK 12',
  version: 'PH12-1.0',
  stufe: 'Leistungskurs 12',
  beschreibung: 'Koordinaten und Felder, Gravitation und Keplersche Gesetze, elektrische Felder, Kondensatoren als Energiespeicher und Magnetfelder – passend zum Kursmaterial LK 12.',
  lektionenText: 'Lektionen zum Kursmaterial LK 12: von Koordinaten und Feldern über Gravitation und Kepler bis zu elektrischen Feldern, Kondensatoren und Magnetfeldern – mit Beispielrechnungen, Merksätzen und typischen Fehlern.',
  material: { art: 'text', ausgabe: 'Ergebnis' },
  puzzleName: 'Puzzle',

  themen: {
    fko: { name: 'Koordinaten & Felder', farbe: 't' },
    gra: { name: 'Gravitation',          farbe: 'o' },
    kep: { name: 'Kepler',               farbe: 'y' },
    ele: { name: 'Elektrische Felder',   farbe: 'r' },
    kon: { name: 'Kondensatoren',        farbe: 'b' },
    mag: { name: 'Magnetfelder',         farbe: 'l' }
  },

  // 9 Aufgaben nach Themen + 3 in den Sonderformaten = 12 pro Mission
  mission: {
    themen:  { fko:1, gra:2, kep:1, ele:2, kon:2, mag:1 },
    formate: { puzzle:1, bug:1, text:1 }
  },

  lektionen: LESSONS,

  aufgaben: function (A) {
    const { mc, tf, ln, od, pz, bg, tx } = A;

    /* ---------- Koordinaten & Felder ---------- */
    mc('fko','Welche Polarkoordinaten hat der Punkt P(3 | 4)?',null,['r = 5; φ ≈ 53,1°','r = 7; φ ≈ 53,1°','r = 5; φ ≈ 36,9°','r = 25; φ = 45°'],'r = √(3² + 4²) = 5 und φ = arctan(4/3) ≈ 53,1°. 36,9° wäre der Winkel zur y-Achse.');
    mc('fko','Welcher kartesische Punkt gehört zu r = 2 und φ = 90°?',null,['(0 | 2)','(2 | 0)','(2 | 2)','(0 | −2)'],'x = 2 · cos 90° = 0 und y = 2 · sin 90° = 2.');
    mc('fko','Welche Polarkoordinaten beschreiben denselben Punkt wie (r = 3; φ = 30°)?',null,['r = 3; φ = 390°','r = 3; φ = 210°','r = 30; φ = 3°','r = −3; φ = 30°'],'Eine volle Umdrehung um 360° führt zum selben Punkt: 30° + 360° = 390°.');
    mc('fko','Was ist ein Feld in der Physik?',null,['Eine Zuordnung, die jedem Raumpunkt eine physikalische Größe zuweist','Ein Bereich, in dem sich Ladungen befinden','Eine Fläche zwischen zwei Platten','Die Menge aller Feldlinien eines Körpers'],'Ein Feld weist jedem Punkt eine Größe zu, beim Kraftfeld etwa Betrag und Richtung der Kraft auf einen Probekörper.');
    mc('fko','Woran erkennt man im Feldlinienbild ein homogenes Feld?',null,['Die Feldlinien sind parallel und gleich dicht.','Die Feldlinien laufen sternförmig auseinander.','Die Feldlinien sind geschlossen.','Die Feldlinien kreuzen sich in der Mitte.'],'Homogen heißt: überall gleiche Stärke und Richtung, also parallele, gleich dichte Linien.');
    mc('fko','Was zeigt die Dichte der Feldlinien an?',null,['Die Stärke des Feldes','Die Richtung des Feldes','Die Masse des Probekörpers','Die Geschwindigkeit der Feldänderung'],'Je dichter die Linien, desto stärker das Feld. Die Richtung zeigt der Verlauf der Linie.');
    tf('fko','Feldlinien eines Feldes können sich schneiden.',false,'An einem Schnittpunkt hätte das Feld zwei Richtungen zugleich. Das ist unmöglich.');
    tf('fko','Auf einer Kugeloberfläche lässt sich ein Koordinatensystem ganz ohne Sonderstellen einführen.',false,'Bei Längen- und Breitengraden sind die Pole Sonderstellen: Dort ist der Längengrad nicht festgelegt. Ohne solche Stellen geht es auf einer Kugel nicht.');
    tf('fko','Das Gravitationsfeld der Erde ist streng genommen inhomogen, in einem kleinen Bereich an der Oberfläche aber annähernd homogen.',true,'Das Feld ist radial. In einem Raum von einigen Metern ändern sich Richtung und Stärke kaum.');
    od('fko','Bringe die Schritte zur Umrechnung kartesisch → polar in eine sinnvolle Reihenfolge.',['Punkt (x | y) ablesen','r = √(x² + y²) und φ = arctan(y / x) berechnen','Quadrant prüfen und φ gegebenenfalls korrigieren','Ergebnis als (r; φ) angeben'],'Erst ablesen, dann rechnen. Der Arcustangens liefert nur Werte zwischen −90° und 90°, deshalb prüft man zum Schluss den Quadranten.');

    /* ---------- Gravitation ---------- */
    mc('gra','Wie ändert sich die Gravitationskraft zwischen zwei Körpern, wenn sich ihr Abstand verdoppelt?',null,['Sie wird auf ein Viertel kleiner.','Sie halbiert sich.','Sie verdoppelt sich.','Sie bleibt gleich.'],'F ~ 1/r²: Doppelter Abstand bedeutet 1/2² = 1/4 der Kraft.');
    mc('gra','Wie ändert sich die Gravitationskraft, wenn sich eine der beiden Massen verdreifacht?',null,['Sie verdreifacht sich.','Sie verneunfacht sich.','Sie wird ein Drittel.','Sie bleibt gleich.'],'F ist proportional zu jeder der beiden Massen.');
    mc('gra','Welche Formel beschreibt die Gravitationsfeldstärke eines Himmelskörpers der Masse M im Abstand r?',null,['g = G · M / r²','g = G · M / r','g = G · M · r²','g = M / (G · r²)'],'g = F / m = (G · M · m / r²) / m = G · M / r².');
    mc('gra','Wie groß ist die Fallbeschleunigung auf dem Mond ungefähr?',null,['1,6 m/s²','9,8 m/s²','0,16 m/s²','3,7 m/s²'],'g = G · M / R² ≈ 6,674 · 10⁻¹¹ · 7,35 · 10²² / (1,737 · 10⁶)² ≈ 1,63 m/s², etwa ein Sechstel des Erdwerts.');
    mc('gra','Welche Kraft wirkt auf eine Kugel von 1 g direkt über der Mondoberfläche?',null,['etwa 1,6 mN','etwa 9,8 mN','etwa 1,6 N','etwa 0,16 mN'],'F = m · g = 0,001 kg · 1,63 m/s² ≈ 1,6 · 10⁻³ N. Bei 1 cm Höhe ist das Feld praktisch homogen.');
    mc('gra','Wie groß ist die erste kosmische Geschwindigkeit der Erde?',null,['etwa 7,9 km/s','etwa 11,2 km/s','etwa 3,1 km/s','etwa 30 km/s'],'v = √(G · M / R) = √(g · R) ≈ √(9,81 · 6,371 · 10⁶) m/s ≈ 7,9 km/s. 11,2 km/s ist die zweite kosmische Geschwindigkeit.');
    mc('gra','Welche Gleichung setzt man an, um die Bahngeschwindigkeit auf einer Kreisbahn zu bestimmen?',null,['G · M · m / r² = m · v² / r','G · M · m / r² = m · g','m · v² / r = m · a · r','G · M / r = m · v'],'Auf der Kreisbahn liefert die Gravitationskraft genau die Zentripetalkraft.');
    mc('gra','In welcher Höhe über der Erdoberfläche ist die Feldstärke um 1 % kleiner als am Boden?',null,['etwa 32 km','etwa 64 km','etwa 320 km','etwa 3,2 km'],'(R / (R + h))² = 0,99 ⇒ h = R · (1/√0,99 − 1) ≈ 6371 km · 0,005 ≈ 32 km.');
    mc('gra','Wie groß ist die Feldstärke der Erde in einer Höhe von einem Erdradius über dem Boden?',null,['etwa 2,5 m/s²','etwa 4,9 m/s²','etwa 9,8 m/s²','etwa 1,1 m/s²'],'Der Abstand zum Mittelpunkt ist 2R, also g = 9,81 m/s² / 4 ≈ 2,45 m/s².');
    mc('gra','Hängt die Bahngeschwindigkeit eines Satelliten auf einer Kreisbahn von seiner eigenen Masse ab?',null,['Nein, v = √(G · M / r) enthält nur die Masse des Zentralkörpers.','Ja, schwere Satelliten müssen schneller sein.','Ja, leichte Satelliten müssen schneller sein.','Nur wenn die Bahn elliptisch ist.'],'Die Satellitenmasse m kürzt sich beim Gleichsetzen heraus.');
    tf('gra','Astronauten in der ISS sind schwerelos, weil dort keine Gravitation wirkt.',false,'In 400 km Höhe ist die Feldstärke noch fast 90 % des Bodenwerts. Die Astronauten fallen zusammen mit der Station ständig um die Erde.');
    tf('gra','Die Gravitationsfeldstärke hängt nicht von der Masse des Probekörpers ab.',true,'g = G · M / r² enthält nur die Masse des felderzeugenden Körpers.');
    tf('gra','Die zweite kosmische Geschwindigkeit ist √2-mal so groß wie die erste.',true,'v₂ = √(2 · G · M / R) = √2 · v₁ ≈ 11,2 km/s.');
    ln('gra','Klicke auf die Zeile, in der Gravitationskraft und Zentripetalkraft gleichgesetzt werden.','Annahmen: Kreisbahn, keine Reibung, r ≈ R\nF_G = G · M · m / R²\nF_Z = m · v² / R\nG · M · m / R² = m · v² / R\nv = √(G · M / R)',3,'In Zeile 4 werden beide Kräfte gleichgesetzt. Danach kürzt man m und ein R.');
    ln('gra','In welcher Zeile wird die Masse des Satelliten herausgekürzt?','G · M · m / r² = m · v² / r\nG · M / r² = v² / r\nG · M / r = v²\nv = √(G · M / r)',1,'Von Zeile 1 zu Zeile 2 fällt m auf beiden Seiten weg.');

    /* ---------- Kepler ---------- */
    mc('kep','Was besagt das erste Keplersche Gesetz?',null,['Planeten bewegen sich auf Ellipsen, in deren einem Brennpunkt die Sonne steht.','Planeten bewegen sich auf Kreisen um die Sonne.','Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen.','T² / a³ ist für alle Planeten gleich.'],'Das ist das erste Gesetz. Die anderen Antworten sind das zweite und das dritte Gesetz bzw. eine Vereinfachung.');
    mc('kep','Was folgt aus dem zweiten Keplerschen Gesetz?',null,['Ein Planet ist in Sonnennähe schneller als in Sonnenferne.','Alle Planeten sind gleich schnell.','Ein Planet ist in Sonnenferne schneller.','Die Umlaufzeit wächst mit dem Abstand.'],'Gleiche Flächen in gleichen Zeiten: Nahe der Sonne ist der Fahrstrahl kurz, also muss der Planet einen längeren Bogen zurücklegen.');
    mc('kep','Ein Planet hat die vierfache große Halbachse eines anderen. Wie verhalten sich die Umlaufzeiten?',null,['Seine Umlaufzeit ist 8-mal so lang.','Seine Umlaufzeit ist 4-mal so lang.','Seine Umlaufzeit ist 16-mal so lang.','Seine Umlaufzeit ist 2-mal so lang.'],'T ~ a^(3/2): 4^(3/2) = 8.');
    mc('kep','Wie lang ist ein Marsjahr ungefähr (a = 1,524 AE)?',null,['etwa 687 Tage','etwa 365 Tage','etwa 557 Tage','etwa 1 300 Tage'],'T = 1 a · √(1,524³) ≈ 1,88 a ≈ 687 Tage.');
    mc('kep','Wovon hängt die Kepler-Konstante C = T² / a³ ab?',null,['Nur von der Masse des Zentralkörpers','Von der Masse des Planeten','Vom Abstand des Planeten','Von der Bahngeschwindigkeit'],'C = 4π² / (G · M). Für alle Körper um dieselbe Sonne ist C gleich.');
    mc('kep','Welchen Wert hat die Kepler-Konstante der Sonne ungefähr?',null,['2,97 · 10⁻¹⁹ s²/m³','9,9 · 10⁻¹⁴ s²/m³','6,67 · 10⁻¹¹ s²/m³','3,1 · 10⁻¹⁶ s²/m³'],'C = 4π² / (G · M_Sonne) ≈ 39,5 / (6,674 · 10⁻¹¹ · 1,989 · 10³⁰) ≈ 2,97 · 10⁻¹⁹ s²/m³. 9,9 · 10⁻¹⁴ gilt für die Erde, 3,1 · 10⁻¹⁶ für Jupiter.');
    mc('kep','Eine Raumsonde fliegt auf einer Ellipse, die die Erdbahn (1 AE) und die Marsbahn (1,524 AE) berührt. Wie lange dauert ein voller Umlauf?',null,['etwa 1,42 Jahre','etwa 1 Jahr','etwa 1,88 Jahre','etwa 2,5 Jahre'],'a = (1 + 1,524) / 2 = 1,262 AE, T = √(1,262³) a ≈ 1,42 a ≈ 518 Tage.');
    tf('kep','Für den Mond und einen Erdsatelliten ist die Kepler-Konstante gleich.',true,'Beide kreisen um denselben Zentralkörper, die Erde.');
    tf('kep','Die Sonne steht im Mittelpunkt der Ellipsenbahn eines Planeten.',false,'Sie steht in einem der beiden Brennpunkte.');
    tf('kep','Genau genommen kreisen Sonne und Planet um ihren gemeinsamen Schwerpunkt.',true,'Weil die Sonnenmasse viel größer ist, liegt der Schwerpunkt nahe am Sonnenmittelpunkt. Deshalb gelten Keplers Gesetze so gut.');
    ln('kep','Klicke auf die Zeile, in der das dritte Keplersche Gesetz angewendet wird.','Gegeben: a(Erde) = 1 AE; T(Erde) = 1 a; a(Mars) = 1,524 AE\nGesucht: T(Mars)\nT(Mars)² / a(Mars)³ = T(Erde)² / a(Erde)³\nT(Mars) = √(1,524³) a ≈ 1,88 a',2,'In Zeile 3 werden die Verhältnisse T² / a³ gleichgesetzt.');

    /* ---------- Elektrische Felder ---------- */
    mc('ele','In welche Richtung verlaufen elektrische Feldlinien?',null,['Von der positiven zur negativen Ladung','Von der negativen zur positiven Ladung','Immer im Kreis um die Ladung','Parallel zu Leiteroberflächen'],'Feldlinien zeigen die Kraftrichtung auf eine positive Probeladung: weg von +, hin zu −.');
    mc('ele','Wie ändert sich die Coulombkraft, wenn beide Ladungen verdoppelt werden?',null,['Sie vervierfacht sich.','Sie verdoppelt sich.','Sie halbiert sich.','Sie bleibt gleich.'],'F ~ Q₁ · Q₂: 2 · 2 = 4.');
    mc('ele','Wie ändert sich die Coulombkraft, wenn sich der Abstand der Ladungen verdreifacht?',null,['Sie sinkt auf ein Neuntel.','Sie sinkt auf ein Drittel.','Sie steigt auf das Neunfache.','Sie bleibt gleich.'],'F ~ 1/r²: 1/3² = 1/9.');
    mc('ele','Wie ist die elektrische Feldstärke definiert?',null,['E = F / q','E = q / F','E = F · q','E = U · d'],'Die Feldstärke ist die Kraft pro Probeladung, Einheit N/C = V/m. Im Plattenkondensator gilt E = U / d.');
    mc('ele','Ein Plattenkondensator hat 3,2 cm Plattenabstand und liegt an 1,5 kV. Welche Kraft wirkt auf eine Ladung von 20 nC?',null,['etwa 0,94 mN','etwa 0,94 N','etwa 9,4 µN','etwa 48 mN'],'E = 1500 V / 0,032 m ≈ 46 900 V/m, F = 20 · 10⁻⁹ C · 46 900 V/m ≈ 9,4 · 10⁻⁴ N.');
    mc('ele','Ein Körper (m = 1 g, q = 10 nC) soll zwischen waagerechten Platten (d = 1 cm) schweben. Welche Spannung braucht man?',null,['etwa 9,8 kV','etwa 98 V','etwa 980 kV','etwa 9,8 V'],'m · g = q · U / d ⇒ U = m · g · d / q = 0,001 · 9,81 · 0,01 / 10⁻⁸ V ≈ 9 810 V.');
    mc('ele','Welche Einheit hat die elektrische Feldstärke?',null,['V/m','V · m','A/m','N · C'],'E = F / q in N/C. Wegen E = U / d ist das dasselbe wie V/m.');
    mc('ele','Welche Arbeit wird verrichtet, wenn ein Elektron eine Spannung von 1 V durchläuft?',null,['1 eV ≈ 1,6 · 10⁻¹⁹ J','1 J','1,6 · 10⁻¹⁹ eV','9,1 · 10⁻³¹ J'],'W = q · U = 1,602 · 10⁻¹⁹ C · 1 V. Diese Energie heißt 1 Elektronvolt.');
    mc('ele','Wie treffen elektrische Feldlinien auf eine leitende Oberfläche?',null,['Senkrecht','Parallel','Unter 45°','Gar nicht, sie enden vorher'],'Gäbe es eine Komponente parallel zur Oberfläche, würden sich die Ladungen im Leiter verschieben, bis sie verschwindet.');
    mc('ele','Wie sieht das Feld einer positiven Punktladung über einer großen, positiv geladenen Ebene aus?',null,['Die Linien gehen von beiden weg, zwischen ihnen gibt es einen feldfreien Punkt.','Alle Linien verlaufen von der Ladung zur Ebene.','Alle Linien verlaufen von der Ebene zur Ladung.','Das Feld ist überall homogen.'],'Gleichnamige Ladungen: Die Felder heben sich zwischen ihnen an einer Stelle auf, die Linien weichen seitlich aus.');
    tf('ele','Zwischen zwei parallelen, entgegengesetzt geladenen Platten herrscht (außer am Rand) ein homogenes Feld.',true,'Genau deshalb nutzt man den Plattenkondensator für Versuche mit konstanter Feldstärke.');
    tf('ele','Auf ein Elektron im Feld wirkt die Kraft in Richtung der Feldlinien.',false,'Feldlinien zeigen die Kraftrichtung auf positive Ladungen. Auf ein Elektron wirkt die Kraft entgegengesetzt.');
    tf('ele','Nach dem Satz von Gauß ist der elektrische Fluss durch eine geschlossene Fläche proportional zur eingeschlossenen Ladung.',true,'Je mehr Ladung eingeschlossen ist, desto mehr Feldlinien treten durch die Hülle.');
    tf('ele','Coulombgesetz und Gravitationsgesetz haben dieselbe 1/r²-Abhängigkeit.',true,'Beide Felder einer Punktquelle sind radial, die Feldlinien verteilen sich auf eine Kugeloberfläche ~ r².');
    ln('ele','Klicke auf die Zeile, in der die Feldstärke aus Spannung und Plattenabstand berechnet wird.','Gegeben: U = 1,5 kV; d = 0,032 m; q = 20 nC\nGesucht: F\nE = U / d = 46 875 V/m\nF = q · E ≈ 0,94 mN',2,'Im Plattenkondensator gilt E = U / d.');

    /* ---------- Kondensatoren ---------- */
    mc('kon','Wie ist die Kapazität definiert?',null,['C = Q / U','C = U / Q','C = Q · U','C = ½ · Q · U'],'Die Kapazität gibt an, wie viel Ladung pro Volt gespeichert wird. Einheit: Farad = C/V.');
    mc('kon','Wie ändert sich die Kapazität eines Plattenkondensators, wenn man den Plattenabstand verdoppelt?',null,['Sie halbiert sich.','Sie verdoppelt sich.','Sie vervierfacht sich.','Sie bleibt gleich.'],'C = ε₀ · εᵣ · A / d: C ist umgekehrt proportional zu d.');
    mc('kon','Zwei Kondensatoren mit je 2 µF werden in Reihe geschaltet. Wie groß ist die Gesamtkapazität?',null,['1 µF','4 µF','2 µF','0,5 µF'],'1/C = 1/2 µF + 1/2 µF = 1/1 µF. In Reihe wird die Kapazität kleiner.');
    mc('kon','Zwei Kondensatoren mit je 2 µF werden parallel geschaltet. Wie groß ist die Gesamtkapazität?',null,['4 µF','1 µF','2 µF','8 µF'],'Parallel addieren sich die Kapazitäten.');
    mc('kon','Superkondensatoren (1 F, max. 5,5 V) sollen einen Speicher für 12 V bilden. Wie viele braucht man mindestens?',null,['3 in Reihe','2 in Reihe','3 parallel','12 parallel'],'In Reihe teilt sich die Spannung auf: 3 · 5,5 V = 16,5 V ≥ 12 V. Zwei vertragen nur 11 V.');
    mc('kon','Wie viel Energie speichert ein 1-F-Kondensator bei 1,5 V?',null,['etwa 1,1 J','etwa 1,5 J','etwa 2,3 J','etwa 0,75 J'],'E = ½ · 1 F · (1,5 V)² ≈ 1,1 J.');
    mc('kon','Ein Kondensator wird auf die halbe Anfangsspannung entladen. Welcher Anteil der Energie wurde entnommen?',null,['75 %','50 %','25 %','87,5 %'],'E ~ U²: Bei halber Spannung ist noch (1/2)² = 25 % übrig, also wurden 75 % entnommen.');
    mc('kon','Wie groß ist die Zeitkonstante für 10 µF und 47 kΩ?',null,['0,47 s','4,7 s','47 s','0,047 s'],'τ = R · C = 47 000 Ω · 10 · 10⁻⁶ F = 0,47 s.');
    mc('kon','Welcher Anteil der Anfangsspannung liegt nach einer Zeitkonstante τ noch am Kondensator an?',null,['etwa 37 %','etwa 50 %','etwa 63 %','0 %'],'U(τ) = U₀ · e⁻¹ ≈ 0,37 · U₀.');
    mc('kon','Wie wirkt ein Dielektrikum zwischen den Platten?',null,['Es erhöht die Kapazität um den Faktor εᵣ.','Es senkt die Kapazität um den Faktor εᵣ.','Es leitet die Ladung zwischen den Platten.','Es hat keinen Einfluss.'],'Die Dipole im Dielektrikum richten sich aus und schwächen das Feld. Bei gleicher Spannung passt mehr Ladung auf die Platten.');
    mc('kon','Warum speichern Busse und Straßenbahnen Bremsenergie oft in Superkondensatoren statt in Akkus?',null,['Superkondensatoren nehmen große Leistungen auf und halten sehr viele Ladezyklen aus.','Superkondensatoren speichern pro kg mehr Energie als Akkus.','Superkondensatoren halten ihre Spannung beim Entladen konstant.','Akkus können gar keine Energie aufnehmen.'],'Beim Bremsen fällt viel Energie in kurzer Zeit an, und das tausendfach am Tag. Akkus haben dafür die höhere Energiedichte.');
    mc('kon','Eine 30-t-Straßenbahn bremst von 50 km/h bis zum Stillstand. Wie viel Bremsenergie fällt etwa an?',null,['etwa 2,9 MJ','etwa 0,75 MJ','etwa 37,5 MJ','etwa 290 kJ'],'v = 50 / 3,6 m/s ≈ 13,9 m/s, E = ½ · 30 000 kg · (13,9 m/s)² ≈ 2,9 · 10⁶ J.');
    tf('kon','Beim Entladen über einen Widerstand sinkt die Kondensatorspannung linear.',false,'Sie sinkt exponentiell: U(t) = U₀ · e^(−t/RC).');
    tf('kon','Eine Batterie hält ihre Spannung beim Entladen viel länger annähernd konstant als ein Kondensator.',true,'Die Batterie liefert die Spannung aus einer chemischen Reaktion. Beim Kondensator ist U = Q / C und sinkt mit der Ladung.');
    tf('kon','In Reihe geschaltete Kondensatoren haben eine größere Gesamtkapazität als jeder einzelne.',false,'In Reihe ist die Gesamtkapazität kleiner als die kleinste Einzelkapazität. Dafür verträgt die Schaltung eine höhere Spannung.');
    ln('kon','Klicke auf die Zeile, in der die gespeicherte Energie berechnet wird.','3 Kondensatoren à 1 F in Reihe: C = 1/3 F\nE = ½ · C · U² = ½ · 1/3 F · (12 V)² = 24 J\nP = U · I = 12 V · 0,23 A = 2,76 W\nt = E / P ≈ 8,7 s',1,'Zeile 2 nutzt E = ½ · C · U².');

    /* ---------- Magnetfelder ---------- */
    mc('mag','Wie verlaufen die Feldlinien um einen geraden, stromdurchflossenen Leiter?',null,['In konzentrischen Kreisen um den Leiter','Parallel zum Leiter','Sternförmig vom Leiter weg','Gar nicht, ein gerader Leiter hat kein Feld'],'Das Feld eines geraden Leiters bildet geschlossene Kreise in Ebenen senkrecht zum Leiter.');
    mc('mag','Wo ist das Magnetfeld einer langen, stromdurchflossenen Spule nahezu homogen?',null,['In ihrem Inneren','An den Enden außen','Weit entfernt von der Spule','Nirgends'],'Innen verlaufen die Feldlinien parallel und gleich dicht.');
    mc('mag','Was macht die Linke-Hand-Regel für einen geraden Leiter?',null,['Daumen in Richtung der Elektronenbewegung, die gekrümmten Finger zeigen die Feldrichtung.','Daumen in Richtung der Feldlinien, Finger zeigen die Stromrichtung von + nach −.','Sie bestimmt die Stärke des Magnetfelds.','Sie gilt nur für Dauermagnete.'],'Die Linke-Hand-Regel arbeitet mit der Elektronenrichtung (vom Minus- zum Pluspol).');
    mc('mag','Was passiert beim Magnetisieren von Eisen?',null,['Die Elementarmagnete richten sich überwiegend gleich aus.','Es entstehen neue Elementarmagnete.','Die Elektronen verlassen das Eisen.','Das Eisen wird elektrisch geladen.'],'Die Elementarmagnete sind schon da. Im entmagnetisierten Zustand zeigen sie ungeordnet in alle Richtungen.');
    mc('mag','Wie verlaufen magnetische Feldlinien eines Stabmagneten außerhalb des Magneten?',null,['Vom Nordpol zum Südpol','Vom Südpol zum Nordpol','Vom Nordpol ins Unendliche','Senkrecht zur Magnetachse'],'Außen von N nach S, im Inneren zurück von S nach N. Die Linien sind geschlossen.');
    mc('mag','Wie groß ist der Betrag des Erdmagnetfelds in Deutschland ungefähr?',null,['etwa 50 µT','etwa 50 mT','etwa 50 T','etwa 50 nT'],'In Braunschweig wurden 49 612 nT ≈ 49,6 µT gemessen.');
    mc('mag','Ein Smartphone misst Bx = 20 µT, By = 0 µT und Bz = −45 µT. Wie groß ist der Betrag des Feldes?',null,['etwa 49 µT','65 µT','25 µT','etwa 35 µT'],'B = √(20² + 0² + 45²) µT = √2425 µT ≈ 49 µT. Das Vorzeichen fällt beim Quadrieren weg.');
    mc('mag','Warum verstärkt ein Eisenkern das Magnetfeld einer Spule?',null,['Die Elementarmagnete im Eisen richten sich im Spulenfeld aus und verstärken es.','Das Eisen leitet den Strom besser.','Das Eisen erhöht die Spannung an der Spule.','Das Eisen schirmt das Feld nach außen ab.'],'Ähnlich wie die Dipole in einem Dielektrikum richten sich die magnetischen Dipole aus. Beim Eisen addieren sie sich zum Spulenfeld.');
    tf('mag','Magnetische Feldlinien sind immer geschlossen.',true,'Es gibt keine einzelnen magnetischen Pole, an denen Feldlinien beginnen oder enden könnten.');
    tf('mag','Am geographischen Nordpol liegt ein magnetischer Nordpol.',false,'Der Nordpol der Kompassnadel wird dorthin gezogen. Also liegt dort ein magnetischer Südpol.');
    tf('mag','Zwischen den Schenkeln eines U-Magneten ist das Feld annähernd homogen.',true,'Die Schenkel wirken wie zwei parallele Polflächen.');
    od('mag','Bringe die Schritte zur Messung des Erdmagnetfelds mit phyphox in eine sinnvolle Reihenfolge.',['Magnete und Metall aus der Nähe entfernen','Magnetometer in phyphox starten','Handy flach hinlegen und langsam drehen, bis Bx maximal ist','Werte für Bx, By und Bz ablesen','Betrag B = √(Bx² + By² + Bz²) berechnen und mit anderen vergleichen'],'Erst Störquellen entfernen, dann messen, ausrichten, ablesen und zum Schluss auswerten und vergleichen.');

    /* ---------- Sonderformat: Puzzle ---------- */
    pz('gra','Ordne die Herleitung der ersten kosmischen Geschwindigkeit.','Annahmen: Kreisbahn, keine Reibung, r ≈ R\nF_G = F_Z\nG · M · m / R² = m · v² / R\nv² = G · M / R\nv = √(G · M / R) ≈ 7,9 km/s','Erst die Annahmen, dann der Ansatz F_G = F_Z, die Formeln einsetzen, m und ein R kürzen und die Wurzel ziehen.');
    pz('ele','Ordne die Rechnung: Welche Spannung lässt einen geladenen Körper zwischen waagerechten Platten schweben?','Gegeben: m = 1 g; q = 10 nC; d = 1 cm\nAnsatz: F_el = F_G\nq · U / d = m · g\nU = m · g · d / q\nU = 0,001 kg · 9,81 m/s² · 0,01 m / 10⁻⁸ C ≈ 9,8 kV','Beim Schweben gleicht die elektrische Kraft q · E = q · U / d die Gewichtskraft aus.');
    pz('kon','Ordne die Rechnung: Wie lange kann ein Kondensatorspeicher einen 12-V-Lüfter höchstens betreiben?','Schaltung: 3 · 1 F in Reihe ⇒ C = 1/3 F\nEnergie: E = ½ · C · U² = 24 J\nLeistung des Lüfters: P = 12 V · 0,23 A = 2,76 W\nLaufzeit: t = E / P ≈ 8,7 s','Erst die Gesamtkapazität, dann die Energie, dann die Leistung. Die Reihenfolge von Energie und Leistung ist austauschbar.',null,[[0,2,1,3]]);
    pz('kep','Ordne die Rechnung: Wie lang ist ein Marsjahr?','Gegeben: a(Mars) = 1,524 AE; Erde: a = 1 AE, T = 1 a\nAnsatz: T² / a³ gleich für alle Planeten\nT(Mars)² = 1,524³ a²\nT(Mars) ≈ 1,88 a ≈ 687 Tage','Mit der Erde als Vergleich braucht man G und die Sonnenmasse gar nicht.');

    /* ---------- Sonderformat: Fehler finden ---------- */
    bg('ele','Die Feldstärke im Plattenkondensator (U = 300 V, d = 2 cm) berechnen.','Gegeben: U = 300 V; d = 2 cm\nFormel: E = U / d\nEinsetzen: E = 300 V / 2 m\nErgebnis: E = 150 V/m',2,['Einsetzen: E = 300 V / 0,02 m','Einsetzen: E = 300 V · 0,02 m','Einsetzen: E = 2 m / 300 V','Einsetzen: E = 300 V / 200 m'],'2 cm sind 0,02 m. Richtig ist E = 15 000 V/m. Danach stimmt auch das Ergebnis nicht mehr.');
    bg('kon','Die Energie eines 2-F-Kondensators bei 5 V berechnen.','Gegeben: C = 2 F; U = 5 V\nFormel: E = ½ · C · U²\nEinsetzen: E = ½ · 2 F · 5 V\nErgebnis: E = 25 J',2,['Einsetzen: E = ½ · 2 F · (5 V)²','Einsetzen: E = 2 F · (5 V)²','Einsetzen: E = ½ · (2 F)² · 5 V','Einsetzen: E = ½ · 2 F / (5 V)²'],'Die Spannung geht quadratisch ein: ½ · 2 · 25 = 25 J. Mit dem fehlerhaften Einsetzen kämen nur 5 J heraus.');
    bg('gra','Wie ändert sich die Gravitationskraft, wenn sich der Abstand verdreifacht?','Gesetz: F = G · m₁ · m₂ / r²\nNeuer Abstand: r′ = 3 · r\nF′ = G · m₁ · m₂ / (3 · r)\nF′ = F / 9',2,['F′ = G · m₁ · m₂ / (3 · r)²','F′ = G · m₁ · m₂ · (3 · r)²','F′ = G · m₁ · m₂ / 3 · r²','F′ = G · 3 · m₁ · m₂ / r²'],'Der ganze Abstand wird quadriert: (3r)² = 9r².');
    bg('kep','Die Umlaufzeit eines Planeten mit a = 4 AE bestimmen.','Gegeben: a = 4 AE; Erde: a = 1 AE, T = 1 a\nAnsatz: T² / a³ = konstant\nT² = 4² a²\nT = 4 a',2,['T² = 4³ a²','T² = 4 a²','T³ = 4² a³','T = 4³ a'],'Das dritte Gesetz verlangt a³: T² = 64 a², also T = 8 a.');
    bg('kon','Zwei Kondensatoren (3 µF und 6 µF) werden in Reihe geschaltet.','Gegeben: C₁ = 3 µF; C₂ = 6 µF; Reihenschaltung\nC = C₁ + C₂\nC = 9 µF',1,['1/C = 1/C₁ + 1/C₂','C = C₁ · C₂','C = C₁ − C₂','1/C = C₁ + C₂'],'In Reihe addieren sich die Kehrwerte: 1/C = 1/3 + 1/6 = 1/2, also C = 2 µF.');

    /* ---------- Sonderformat: Erklären ---------- */
    tx('gra','Erkläre, warum der Mond nicht auf die Erde fällt, obwohl beide sich anziehen.',null,'Der Mond wird von der Erde angezogen und „fällt“ ständig in Richtung Erde. Gleichzeitig bewegt er sich aber mit großer Geschwindigkeit seitlich weiter. Auf seiner Kreisbahn liefert die Gravitationskraft genau die Zentripetalkraft, die ihn auf der Bahn hält. Ohne die Anziehung würde er geradeaus wegfliegen, ohne seine Bahngeschwindigkeit würde er auf die Erde stürzen.',['Gravitationskraft wirkt als Zentripetalkraft','Der Mond hat eine große Bahngeschwindigkeit','Er fällt ständig, verfehlt die Erde aber','Ohne Gravitation würde er geradeaus fliegen']);
    tx('fko','Erkläre den Unterschied zwischen einem homogenen und einem inhomogenen Feld und nenne je ein Beispiel.',null,'In einem homogenen Feld sind Betrag und Richtung der Feldstärke überall gleich. Die Feldlinien sind parallel und gleich dicht, zum Beispiel zwischen den Platten eines Kondensators. In einem inhomogenen Feld ändern sich Stärke oder Richtung, zum Beispiel im radialen Feld einer Punktladung oder eines Planeten.',['Homogen: gleiche Stärke und Richtung','Feldlinien parallel und gleich dicht','Beispiel homogen (z. B. Plattenkondensator)','Beispiel inhomogen (z. B. Punktladung, Planet)']);
    tx('kon','Vergleiche Superkondensator und Akku als Energiespeicher. Wann ist welcher besser?',null,'Ein Akku speichert Energie chemisch und hat eine viel höhere Energiedichte, er eignet sich also, wenn viel Energie lange abgerufen wird, wie im E-Auto. Ein Superkondensator speichert die Energie im elektrischen Feld. Er kann sehr große Leistungen aufnehmen und abgeben und hält sehr viele Ladezyklen aus. Deshalb eignet er sich für Bremsenergie bei Bussen und Straßenbahnen. Oft kombiniert man beide.',['Akku: hohe Energiedichte','Superkondensator: hohe Leistung','Superkondensator: viele Ladezyklen','Passendes Anwendungsbeispiel für beide']);
    tx('mag','Beschreibe, wie man mit dem Smartphone möglichst verlässlich den Betrag des Erdmagnetfelds misst.',null,'Man startet das Magnetometer in phyphox und entfernt Magnete, Metall und Netzteile aus der Nähe. Man misst alle drei Achsen und berechnet den Betrag B = √(Bx² + By² + Bz²). Weil der Sensor im Gerät durch Lautsprecher und Hülle gestört wird, misst man mehrmals in verschiedenen Lagen und mittelt. Zum Schluss vergleicht man mit anderen Messungen und einem Referenzwert von etwa 50 µT.',['Störquellen entfernen','Alle drei Achsen auswerten','Mehrmals messen und mitteln','Mit Referenzwert vergleichen']);
  }
});

})();
