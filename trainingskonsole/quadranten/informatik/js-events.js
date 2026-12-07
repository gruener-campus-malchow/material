/* =====================================================================
   SEKTOR  „JavaScript & Events“  ·  Quadrant Informatik
   Für Informatik WPU 9. Aufbau einer Sektor-Datei: siehe vorlage/sektor-vorlage.js
   ===================================================================== */
(function () {

const LESSONS = [
{
  id:'web1', cat:'web', group:'Webtechnologien', title:'HTML', kurz:'Das Gerüst: Inhalt und Struktur',
  intro:'<b>HTML</b> (HyperText Markup Language) legt fest, <b>was</b> auf einer Webseite steht und wie es gegliedert ist: Überschriften, Absätze, Bilder, Buttons. HTML ist keine Programmiersprache, sondern eine <b>Auszeichnungssprache</b>: Mit <b>Tags</b> wird dem Browser gesagt, was ein Stück Text ist.',
  parts:[
    {h:'Tags und Elemente', p:'Ein <b>Element</b> besteht meist aus einem <b>Start-Tag</b>, dem <b>Inhalt</b> und einem <b>End-Tag</b>. Das End-Tag hat einen Schrägstrich: <code>&lt;/p&gt;</code>.', code:'<h1>Schülerzeitung</h1>\n<p>Heute neu: unser Quiz!</p>', preview:'<h1>Schülerzeitung</h1><p>Heute neu: unser Quiz!</p>'},
    {h:'Attribute und die id', p:'<b>Attribute</b> stehen im Start-Tag und liefern Zusatzinformationen. Besonders wichtig ist die <b>id</b>: ein <b>eindeutiger Name</b>, über den CSS und JavaScript genau dieses Element finden. Jede id darf auf einer Seite nur einmal vorkommen.', code:'<button id="start">Los geht\'s</button>\n<p id="hinweis">Drücke auf Start.</p>', preview:'<button>Los geht\'s</button><p>Drücke auf Start.</p>'},
    {h:'Das Grundgerüst einer Seite', p:'Im <code>head</code> stehen Infos <b>über</b> die Seite, z. B. der Titel und die eingebundene CSS-Datei. Im <code>body</code> steht alles, was man <b>sieht</b>. Die JavaScript-Datei wird meist ganz unten eingebunden.', code:'<!DOCTYPE html>\n<html lang="de">\n<head>\n    <title>Meine Seite</title>\n    <link rel="stylesheet" href="style.css">\n</head>\n<body>\n    <h1 id="titel">Hallo!</h1>\n    <script src="script.js"><\/script>\n</body>\n</html>'}
  ],
  merke:['HTML legt Inhalt und Struktur fest.','Element = Start-Tag + Inhalt + End-Tag.','Die id ist ein eindeutiger Name für ein Element.','head = Infos über die Seite, body = sichtbarer Inhalt.'],
  fehler:['End-Tag vergessen: <code>&lt;p&gt;Text</code> ohne <code>&lt;/p&gt;</code>.','Dieselbe id zweimal vergeben.','Schrägstrich an der falschen Stelle: <code>&lt;p/&gt;</code> statt <code>&lt;/p&gt;</code>.']
},
{
  id:'web2', cat:'web', group:'Webtechnologien', title:'CSS', kurz:'Das Aussehen: Farben, Größen, Abstände',
  intro:'<b>CSS</b> (Cascading Style Sheets) bestimmt, <b>wie</b> die Inhalte aussehen: Farben, Schriftarten, Größen, Abstände, Rahmen. Den Inhalt selbst ändert CSS nicht.',
  parts:[
    {h:'Aufbau einer CSS-Regel', p:'Eine Regel besteht aus dem <b>Selektor</b> (<i>wen</i> gestalte ich?), und in geschweiften Klammern aus <b>Eigenschaft</b> (<i>was</i> ändere ich?) und <b>Wert</b> (<i>wie</i>?). Jede Zeile endet mit einem Semikolon.', code:'h1 {\n    color: darkorange;\n    font-size: 32px;\n}', preview:'<h1 style="color:darkorange;font-size:32px">Schülerzeitung</h1>'},
    {h:'Selektoren', p:'Ein <b>Tag-Name</b> wie <code>p</code> wählt <b>alle</b> Absätze. Ein <b>#</b> mit id wählt <b>genau ein</b> Element – hier den Button mit <code>id="start"</code>.', code:'p {\n    color: gray;\n}\n#start {\n    background-color: green;\n    color: white;\n}', preview:'<p style="color:gray">Drücke auf Start.</p><button style="background-color:green;color:white;border:0;padding:6px 14px">Los geht\'s</button>'},
    {h:'Häufige Eigenschaften', html:'<table class="ops"><tr><th>Eigenschaft</th><th>ändert …</th><th>Beispiel</th></tr><tr><td><code>color</code></td><td>Schriftfarbe</td><td><code>color: red;</code></td></tr><tr><td><code>background-color</code></td><td>Hintergrundfarbe</td><td><code>background-color: black;</code></td></tr><tr><td><code>font-size</code></td><td>Schriftgröße</td><td><code>font-size: 20px;</code></td></tr><tr><td><code>width</code></td><td>Breite</td><td><code>width: 300px;</code></td></tr><tr><td><code>border</code></td><td>Rahmen</td><td><code>border: 2px solid blue;</code></td></tr><tr><td><code>display</code></td><td>Anzeige</td><td><code>display: none;</code> (ausblenden)</td></tr></table>'}
  ],
  merke:['CSS legt das Aussehen fest, nicht den Inhalt.','Selektor { Eigenschaft: Wert; }','Tag-Name wählt alle Elemente dieser Art, #id genau eines.'],
  fehler:['Semikolon oder geschweifte Klammer vergessen – dann wirken die folgenden Regeln nicht.','Punkt statt Raute: <code>.start</code> wählt eine Klasse, nicht die id.','Doppelpunkt vergessen: <code>color red;</code>']
},
{
  id:'web3', cat:'web', group:'Webtechnologien', title:'JavaScript & Zusammenspiel', kurz:'Das Verhalten – und wie alle drei zusammenarbeiten',
  intro:'<b>JavaScript</b> sorgt für <b>Verhalten und Interaktivität</b>: Es kann rechnen, Entscheidungen treffen, auf Aktionen des Nutzers reagieren und die Seite <b>verändern</b>, während sie angezeigt wird.',
  parts:[
    {h:'JavaScript rechnet und gibt aus', p:'Ausgaben in der Konsole sieht nur, wer die Entwicklertools öffnet – sie sind zum Testen gedacht.', code:"var preis = 3;\nvar anzahl = 4;\nconsole.log(preis * anzahl);", out:'12'},
    {h:'Ein HTML-Element holen und verändern', p:'<code>document.getElementById(\'titel\')</code> holt das Element mit <code>id="titel"</code> aus dem HTML. Über <code>.style</code> ändert JavaScript eine CSS-Eigenschaft – hier die Schriftfarbe.', code:"document.getElementById('titel').style.color = 'red';", preview:'<h1 style="color:red">Hallo!</h1>'},
    {h:'CSS-Namen in JavaScript', p:'In JavaScript fallen die Bindestriche weg, der nächste Buchstabe wird großgeschrieben (<b>camelCase</b>).', html:'<table class="ops"><tr><th>CSS</th><th>JavaScript</th></tr><tr><td><code>color</code></td><td><code>style.color</code></td></tr><tr><td><code>background-color</code></td><td><code>style.backgroundColor</code></td></tr><tr><td><code>font-size</code></td><td><code>style.fontSize</code></td></tr></table>'},
    {h:'Das Zusammenspiel', p:'Ein Vergleich mit einem Haus hilft beim Merken:', html:'<table class="ops"><tr><th>Technologie</th><th>Aufgabe</th><th>Im Haus</th><th>Datei</th></tr><tr><td>HTML</td><td>Inhalt und Struktur</td><td>Rohbau, Wände, Räume</td><td><code>index.html</code></td></tr><tr><td>CSS</td><td>Aussehen</td><td>Farbe und Einrichtung</td><td><code>style.css</code></td></tr><tr><td>JavaScript</td><td>Verhalten</td><td>Strom: Licht geht beim Schalter an</td><td><code>script.js</code></td></tr></table>'}
  ],
  merke:['JavaScript ist für Verhalten und Interaktivität zuständig.','JavaScript findet HTML-Elemente über ihre id und kann ihr CSS verändern.','HTML – CSS – JavaScript: Inhalt – Aussehen – Verhalten.'],
  fehler:['Die id im JavaScript ist anders geschrieben als im HTML – das Element wird nicht gefunden.','<code>style.background-color</code> statt <code>style.backgroundColor</code>.','Wert ohne Anführungszeichen: <code>style.color = red;</code> sucht eine Variable namens red.']
},
{
  id:'bef', cat:'bef', group:'Grundprinzipien der Programmierung', title:'Befehl', kurz:'Eine Anweisung – ein Schritt',
  intro:'Ein <b>Befehl</b> (auch <b>Anweisung</b>) ist die kleinste Einheit eines Programms. Er sagt dem Computer, <b>eine Sache</b> zu tun: etwas ausgeben, ein Fenster öffnen, eine Farbe ändern. In JavaScript endet ein Befehl mit einem Semikolon <code>;</code>.',
  parts:[
    {h:'Ein einzelner Befehl', p:'Der Befehl <code>console.log()</code> schreibt das, was in den Klammern steht, in die Konsole des Browsers. Die Konsole findest du in den Entwicklertools (Taste F12).', code:"console.log('Hallo Welt!');", out:'Hallo Welt!'},
    {h:'Mehrere Befehle: von oben nach unten', p:'Stehen mehrere Befehle untereinander, führt der Computer sie <b>nacheinander von oben nach unten</b> aus.', code:"console.log('Eins');\nconsole.log('Zwei');\nconsole.log('Drei');", out:'Eins\nZwei\nDrei'},
    {h:'Text oder Rechnung?', p:'Was in Anführungszeichen steht, ist <b>Text</b> und wird genau so ausgegeben. Ohne Anführungszeichen wird gerechnet.', code:"console.log('3 + 4');\nconsole.log(3 + 4);", out:'3 + 4\n7'},
    {h:'Befehle, die die Webseite verändern', p:'Ein Befehl kann auch etwas auf der Seite ändern. Diese Zeile holt das Element mit der ID <code>titel</code> und färbt seine Schrift rot. Mit <code>alert()</code> öffnet sich ein Hinweisfenster.', code:"document.getElementById('titel').style.color = 'red';\nalert('Die Überschrift ist jetzt rot!');"}
  ],
  merke:['Ein Befehl ist eine einzelne Anweisung, die etwas tut.','Befehle werden der Reihe nach von oben nach unten ausgeführt.','Ein Befehl endet mit einem Semikolon <code>;</code>.'],
  fehler:['<code>Console.log</code> statt <code>console.log</code>: JavaScript unterscheidet Groß- und Kleinschreibung.','Anführungszeichen vergessen: <code>console.log(Hallo);</code> sucht eine Variable namens Hallo.','Klammer nicht geschlossen: <code>console.log(\'Hi\';</code>']
},
{
  id:'var', cat:'var', group:'Grundprinzipien der Programmierung', title:'Variable', kurz:'Ein Speicherplatz mit Namen',
  intro:'Eine <b>Variable</b> ist wie eine <b>Kiste mit Etikett</b>: Auf dem Etikett steht der Name, in der Kiste liegt ein Wert. Man kann den Wert später wieder hervorholen oder austauschen.',
  parts:[
    {h:'Deklarieren: eine Variable anlegen', p:'Mit dem Schlüsselwort <code>var</code> wird eine Variable angelegt (<b>deklariert</b>). Das Gleichheitszeichen <code>=</code> legt einen Wert hinein (<b>Zuweisung</b>). Beim Ausgeben steht der Name <b>ohne</b> Anführungszeichen.', code:"var punkte = 0;\nvar spielerName = 'Kim';\nconsole.log(spielerName);\nconsole.log(punkte);", out:'Kim\n0'},
    {h:'Den Wert verändern', p:'Danach benutzt man die Variable <b>ohne</b> <code>var</code>. Bei <code>punkte = punkte + 5</code> wird zuerst rechts gerechnet und das Ergebnis dann links gespeichert.', code:"var punkte = 0;\npunkte = punkte + 5;\npunkte = punkte + 5;\nconsole.log(punkte);", out:'10'},
    {h:'Abkürzungen ++ und --', p:'<code>leben++</code> erhöht um 1, <code>leben--</code> verringert um 1.', code:"var leben = 3;\nleben--;\nconsole.log(leben);\nleben++;\nleben++;\nconsole.log(leben);", out:'2\n4'},
    {h:'Text verbinden', p:'Mit <code>+</code> werden Texte aneinandergehängt. Achtung: Ist einer der Werte ein Text, wird nicht gerechnet, sondern verbunden.', code:"var vorname = 'Ali';\nconsole.log('Hallo ' + vorname + '!');\nconsole.log('5' + 5);\nconsole.log(5 + 5);", out:'Hallo Ali!\n55\n10'}
  ],
  merke:['<code>var name = wert;</code> legt eine Variable an – nur einmal.','Danach ändert man sie ohne <code>var</code>: <code>name = neuerWert;</code>','Namen: keine Leerzeichen, nicht mit einer Ziffer beginnen, Groß-/Kleinschreibung zählt.','Text steht in Anführungszeichen, Zahlen nicht.'],
  fehler:['<code>console.log(\'punkte\')</code> gibt das Wort „punkte“ aus, nicht den Wert.','<code>Punkte</code> und <code>punkte</code> sind zwei verschiedene Variablen.','Eine Variable benutzen, bevor sie deklariert wurde → Fehler.']
},
{
  id:'ver', cat:'ver', group:'Grundprinzipien der Programmierung', title:'Verzweigung', kurz:'Wenn …, dann …, sonst …',
  intro:'Mit einer <b>Verzweigung</b> trifft das Programm eine <b>Entscheidung</b>. Es prüft eine <b>Bedingung</b>. Ist sie wahr, wird ein Teil des Codes ausgeführt – sonst ein anderer oder gar keiner.',
  parts:[
    {h:'if – wenn', p:'Der Code in den geschweiften Klammern läuft nur, wenn die Bedingung in den runden Klammern wahr ist. Danach geht es ganz normal weiter.', code:"var punkte = 8;\nif (punkte > 5) {\n    console.log('Bestanden!');\n}\nconsole.log('Ende');", out:'Bestanden!\nEnde'},
    {h:'if-else – wenn, sonst', p:'Mit <code>else</code> gibt es einen zweiten Weg. Es wird <b>immer genau einer</b> der beiden Teile ausgeführt.', code:"var geld = 4;\nif (geld >= 5) {\n    console.log('Kino');\n} else {\n    console.log('Zuhause bleiben');\n}", out:'Zuhause bleiben'},
    {h:'else-if-Kette – mehrere Fälle', p:'Die Bedingungen werden von oben nach unten geprüft. Die <b>erste wahre</b> gewinnt, alle weiteren werden übersprungen. Das <code>else</code> am Ende fängt alles andere auf.', code:"var temperatur = 18;\nif (temperatur > 25) {\n    console.log('heiß');\n} else if (temperatur > 15) {\n    console.log('warm');\n} else {\n    console.log('kalt');\n}", out:'warm'},
    {h:'Vergleichsoperatoren', html:'<table class="ops"><tr><th>Zeichen</th><th>Bedeutung</th><th>Beispiel (wahr)</th></tr><tr><td><code>===</code></td><td>gleich</td><td><code>3 === 3</code></td></tr><tr><td><code>!==</code></td><td>ungleich</td><td><code>3 !== 4</code></td></tr><tr><td><code>&lt;</code></td><td>kleiner</td><td><code>2 &lt; 5</code></td></tr><tr><td><code>&gt;</code></td><td>größer</td><td><code>5 &gt; 2</code></td></tr><tr><td><code>&lt;=</code></td><td>kleiner oder gleich</td><td><code>5 &lt;= 5</code></td></tr><tr><td><code>&gt;=</code></td><td>größer oder gleich</td><td><code>5 &gt;= 5</code></td></tr></table>'}
  ],
  merke:['Bedingung in runde Klammern, Code in geschweifte Klammern.','Es wird höchstens ein Zweig ausgeführt.','<code>=</code> weist zu, <code>===</code> vergleicht.'],
  fehler:['<code>if (punkte = 10)</code> – hier wird zugewiesen statt verglichen.','<code>&gt;</code> statt <code>&gt;=</code>: Bei genau 18 ist <code>alter &gt; 18</code> falsch!','Geschweifte Klammer vergessen – dann ist unklar, wo der Zweig endet.']
},
{
  id:'sch', cat:'sch', group:'Grundprinzipien der Programmierung', title:'Schleife', kurz:'Wiederholen, solange …',
  intro:'Eine <b>Schleife</b> <b>wiederholt</b> Code, solange eine Bedingung wahr ist. Wir benutzen die <b>while-Schleife</b>. Sie ist <b>kopfgesteuert</b>: Die Bedingung steht im Kopf und wird <b>vor jedem Durchlauf</b> geprüft.',
  parts:[
    {h:'Die drei Zutaten', p:'Eine Zählschleife braucht: <b>1. Startwert</b> (Zeile 1), <b>2. Bedingung</b> (Zeile 2) und <b>3. Veränderung</b> der Zählvariable (Zeile 4).', code:"var i = 1;\nwhile (i <= 3) {\n    console.log(i);\n    i++;\n}", out:'1\n2\n3',
     trace:{head:['Prüfung','i','i <= 3 ?','Ausgabe','i danach'], rows:[['1.','1','wahr','1','2'],['2.','2','wahr','2','3'],['3.','3','wahr','3','4'],['4.','4','falsch → Ende','–','–']]}},
    {h:'Rückwärts zählen', p:'Die letzte Zeile steht <b>nach</b> der Schleife und wird nur einmal ausgeführt – wenn die Schleife fertig ist.', code:"var countdown = 3;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}\nconsole.log('Start!');", out:'3\n2\n1\nStart!'},
    {h:'Null Durchläufe', p:'Ist die Bedingung schon beim ersten Prüfen falsch, wird der Schleifenkörper <b>gar nicht</b> ausgeführt.', code:"var i = 5;\nwhile (i < 3) {\n    console.log(i);\n    i++;\n}\nconsole.log('fertig');", out:'fertig'},
    {h:'Vorsicht, Endlosschleife!', p:'Fehlt die Veränderung, bleibt die Bedingung für immer wahr. Der Browser hängt sich auf.', code:"var i = 0;\nwhile (i < 3) {\n    console.log(i);\n    // i++ fehlt!\n}"}
  ],
  merke:['Startwert – Bedingung – Veränderung.','Die Bedingung wird vor jedem Durchlauf geprüft (kopfgesteuert).','Code nach der schließenden Klammer läuft erst, wenn die Schleife beendet ist.'],
  fehler:['Veränderung vergessen → Endlosschleife.','Falsche Richtung: <code>i--</code> bei <code>i &lt; 10</code> → Endlosschleife.','<code>&lt;</code> und <code>&lt;=</code> verwechselt → ein Durchlauf zu viel oder zu wenig.']
},
{
  id:'fun', cat:'fun', group:'Grundprinzipien der Programmierung', title:'Funktion', kurz:'Code mit Namen, auf Abruf',
  intro:'Eine <b>Funktion</b> fasst mehrere Befehle unter einem <b>Namen</b> zusammen. Sie wird erst ausgeführt, wenn man sie <b>aufruft</b> – so oft man will.',
  parts:[
    {h:'Aufbau einer Funktion', p:'Zeile 1 ist der <b>Funktionskopf</b>: Schlüsselwort <code>function</code>, <b>Name</b> und runde Klammern mit dem <b>Parameter</b>. Zwischen den geschweiften Klammern steht der <b>Funktionskörper</b> (Zeilen 2–3). Zeilen 5 und 6 sind <b>Aufrufe</b>: <code>\'Mia\'</code> und <code>\'Tom\'</code> sind <b>Argumente</b>, die im Parameter <code>name</code> landen.', code:"function begruesse(name) {\n    var text = 'Hallo ' + name + '!';\n    console.log(text);\n}\nbegruesse('Mia');\nbegruesse('Tom');", out:'Hallo Mia!\nHallo Tom!'},
    {h:'Ohne Aufruf passiert nichts', p:'Die Funktion ist zwar deklariert, wird aber nie aufgerufen.', code:"function sagHallo() {\n    console.log('Hallo');\n}\nconsole.log('Ende');", out:'Ende'},
    {h:'Rückgabewert mit return', p:'<code>return</code> gibt ein Ergebnis an die Stelle zurück, an der die Funktion aufgerufen wurde. Hier landet es in der Variable <code>ergebnis</code>.', code:"function verdopple(zahl) {\n    return zahl * 2;\n}\nvar ergebnis = verdopple(21);\nconsole.log(ergebnis);", out:'42'},
    {h:'Mehrere Parameter', p:'Mehrere Parameter werden durch Komma getrennt. Die Argumente werden in derselben Reihenfolge zugeordnet.', code:"function flaeche(breite, hoehe) {\n    return breite * hoehe;\n}\nconsole.log(flaeche(4, 3));", out:'12'}
  ],
  merke:['Kopf = <code>function</code> + Name + (Parameter). Körper = Code in <code>{ }</code>.','Eine Funktion läuft erst beim Aufruf: <code>name();</code>','Parameter = Platzhalter im Kopf, Argument = konkreter Wert beim Aufruf.'],
  fehler:['Aufruf ohne Klammern (<code>begruesse;</code>) führt die Funktion nicht aus.','Argument vergessen: <code>begruesse()</code> → name ist <code>undefined</code>.','Im EventListener dagegen <b>ohne</b> Klammern: <code>addEventListener(\'click\', starte)</code>.']
},
{
  id:'zuo', cat:'zuo', group:'Grundprinzipien der Programmierung', title:'Prinzipien erkennen', kurz:'Was zeigt der Ausschnitt als Ganzes?',
  intro:'In echten Programmen stecken die Prinzipien <b>ineinander</b>. Um einen Codeausschnitt zuzuordnen, schaust du auf die <b>äußerste</b> Struktur – also darauf, womit der Ausschnitt beginnt und was alles andere umschließt.',
  parts:[
    {h:'Erkennungsmerkmale', html:'<table class="ops"><tr><th>Prinzip</th><th>Erkennst du an …</th></tr><tr><td>Variable</td><td><code>var name = …;</code></td></tr><tr><td>Befehl</td><td>einer einzelnen Anweisung, z. B. <code>console.log(…);</code> oder <code>alert(…);</code></td></tr><tr><td>Verzweigung</td><td><code>if (…) { … }</code>, evtl. mit <code>else</code> oder <code>else if</code></td></tr><tr><td>Schleife</td><td><code>while (…) { … }</code></td></tr><tr><td>Funktion</td><td><code>function name(…) { … }</code></td></tr></table>'},
    {h:'Ein Beispiel mit allem', p:'Der Kommentar hinter einer Zeile (<code>// …</code>) zeigt, welches Prinzip dort beginnt.', code:"var anzahl = 0;                 // Variable\nfunction zaehleBis(grenze) {    // Funktion\n    while (anzahl < grenze) {   // Schleife\n        anzahl++;\n        if (anzahl === 2) {     // Verzweigung\n            console.log('Halbzeit!');  // Befehl\n        }\n    }\n}\nzaehleBis(4);", out:'Halbzeit!'},
    {h:'Von außen nach innen', p:'Der Ausschnitt von Zeile 2 bis 9 ist als Ganzes eine <b>Funktion</b> – obwohl darin eine Schleife, eine Verzweigung und ein Befehl stecken. Zeile 3 bis 8 ist eine <b>Schleife</b>, Zeile 5 bis 7 eine <b>Verzweigung</b>, Zeile 6 ein <b>Befehl</b>.'}
  ],
  merke:['Schau zuerst auf die erste Zeile des Ausschnitts: <code>var</code>, <code>if</code>, <code>while</code> oder <code>function</code>?','Was außen steht, bestimmt das Prinzip des ganzen Ausschnitts.','Eine einzelne Zeile ohne diese Schlüsselwörter ist meist ein Befehl.'],
  fehler:['Einen Befehl innerhalb einer Schleife als „Befehl“ für den ganzen Ausschnitt halten.','Eine Funktion mit <code>if</code> darin als „Verzweigung“ einordnen.']
}
];

Konsole.sektor({
  id: 'js-events',
  quadrant: 'informatik',
  titel: 'JavaScript & Events',
  kurz: 'JS & Events',
  version: 'JS-09.5',
  stufe: 'WPU 9',
  beschreibung: 'Grundprinzipien der Programmierung (Befehl, Variable, Verzweigung, Schleife, Funktion), Webtechnologien, Events und EventListener.',
  lektionenText: 'Kurze Lektionen zu den Webtechnologien und den Grundprinzipien der Programmierung – jeweils mit Beispielen, Merksätzen und typischen Fehlern.',
  speicher: 'js07',          // Speicherschlüssel der bisherigen Fassung: Fortschritt bleibt erhalten
  material: { art: 'code', ausgabe: 'Konsole' },
  puzzleName: 'Code-Puzzle',

  themen: {
    web: { name: 'Webtechnologien',     farbe: 'p' },
    evt: { name: 'Events',              farbe: 'o' },
    lis: { name: 'EventListener',       farbe: 'l' },
    zuo: { name: 'Prinzipien erkennen', farbe: 'g' },
    var: { name: 'Variable',            farbe: 't' },
    bef: { name: 'Befehl',              farbe: 'y' },
    ver: { name: 'Verzweigung',         farbe: 'b' },
    sch: { name: 'Schleife',            farbe: 'r' },
    fun: { name: 'Funktion',            farbe: 'l' }
  },

  // Eine Mission: 10 Aufgaben nach Themen + 4 Aufgaben in den Sonderformaten = 14
  mission: {
    themen:  { web:1, evt:1, lis:1, zuo:2, var:1, bef:1, ver:1, sch:1, fun:1 },
    formate: { puzzle:1, bug:2, text:1 }
  },

  lektionen: LESSONS,

  aufgaben: function (A) {
    const { mc, tf, ln, od, out, val, pz, bg, tx, add } = A;
    const P5 = ['Schleife', 'Verzweigung', 'Befehl', 'Variable', 'Funktion'];
    function pr(code, k, e){ add({c:'zuo', t:'mc', q:'Welches Grundprinzip zeigt dieser Codeausschnitt als Ganzes?', code, a:P5, k, e}); }

/* ---------------- WEBTECHNOLOGIEN ---------------- */
mc('web','Welche Webtechnologie legt den Inhalt und die Struktur einer Webseite fest?',null,['HTML','CSS','JavaScript','Python'],'HTML (HyperText Markup Language) beschreibt, was auf der Seite steht: Überschriften, Absätze, Bilder, Buttons.');
mc('web','Welche Webtechnologie bestimmt das Aussehen, also Farben, Schriftarten und Abstände?',null,['CSS','HTML','JavaScript','PHP'],'CSS (Cascading Style Sheets) ist für das Design zuständig.');
mc('web','Welche Webtechnologie sorgt für Verhalten und Interaktivität?',null,['JavaScript','HTML','CSS','SQL'],'JavaScript macht die Seite interaktiv: Es reagiert auf Events, rechnet und verändert die Seite.');
mc('web','Zu welcher Webtechnologie gehört dieser Code?','<button id="start">Start</button>',['HTML','CSS','JavaScript'],'Spitze Klammern < > kennzeichnen HTML-Tags.');
mc('web','Zu welcher Webtechnologie gehört dieser Code?','h1 {\n    color: blue;\n}',['CSS','HTML','JavaScript'],'Der Aufbau Selektor { Eigenschaft: Wert; } ist typisch für CSS.');
mc('web','Zu welcher Webtechnologie gehört dieser Code?',"var punkte = 5;\nconsole.log(punkte);",['JavaScript','HTML','CSS'],'Schlüsselwörter wie var, function, if, while und Befehle wie console.log gehören zu JavaScript.');
tf('web','CSS allein kann eine Funktion ausführen.',false,'Funktionen gibt es nur in JavaScript. CSS legt das Aussehen fest.');
mc('web','Wofür steht die Abkürzung HTML?',null,['HyperText Markup Language','High Tech Modern Language','Hyper Transfer Main Layout','Home Tool Markup Language'],'HTML = HyperText Markup Language, eine Auszeichnungssprache für Inhalte.');
mc('web','Wofür steht die Abkürzung CSS?',null,['Cascading Style Sheets','Computer Style System','Creative Screen Setup','Colored Site Sheets'],'CSS = Cascading Style Sheets.');
mc('web','Was passiert in dieser Zeile?',"document.body.style.backgroundColor = 'black';",['JavaScript ändert eine CSS-Eigenschaft eines HTML-Elements','CSS erzeugt ein neues HTML-Element','HTML lädt eine JavaScript-Datei','Der Browser löscht den Seiteninhalt'],'Alle drei arbeiten zusammen: JavaScript verändert die CSS-Eigenschaft backgroundColor des HTML-Elements body.');
tf('web','Eine ID (id="…") sollte auf einer Webseite nur ein einziges Mal vorkommen.',true,'IDs müssen eindeutig sein, sonst weiß getElementById nicht, welches Element gemeint ist.');
mc('web','Woran erkennt man HTML-Code am schnellsten?',null,['An Tags in spitzen Klammern < >','An geschweiften Klammern { }','Am Schlüsselwort var','An Semikolons am Zeilenende'],'HTML besteht aus Tags wie <p>, <h1> oder <button>.');
mc('web','Ein Vergleich mit einem Haus: Welche Technologie entspricht dem Strom, der das Licht beim Druck auf den Schalter einschaltet?',null,['JavaScript','HTML','CSS'],'HTML = Gerüst, CSS = Farbe und Einrichtung, JavaScript = Strom bzw. Verhalten.');

mc('web','Mit welchem Tag schreibt man eine Hauptüberschrift?',null,['<h1>','<p>','<head>','<title>'],'h1 bis h6 sind Überschriften, h1 ist die wichtigste.');
mc('web','Mit welchem Tag schreibt man einen Absatz?',null,['<p>','<h1>','<a>','<br>'],'p steht für paragraph (Absatz).');
mc('web','Wie lautet das End-Tag zu <p>?',null,['</p>','<p/>','<\\p>','<end p>'],'Das End-Tag hat einen Schrägstrich direkt nach der spitzen Klammer.');
tf('web','Ein HTML-Element besteht meist aus Start-Tag, Inhalt und End-Tag.',true,'Beispiel: <h1>Hallo</h1>');
mc('web','Was ist in diesem Code das Attribut?','<button id="start">Los</button>',['id="start"','button','Los','</button>'],'Attribute stehen im Start-Tag und liefern Zusatzinformationen.');
mc('web','Wozu dient das Attribut id?',null,['Es gibt einem Element einen eindeutigen Namen, über den CSS und JavaScript es finden','Es färbt das Element ein','Es macht das Element unsichtbar','Es verlinkt auf eine andere Seite'],'Über die id holt z. B. getElementById genau dieses Element.');
mc('web','In welchem Teil des HTML-Grundgerüsts steht alles, was man auf der Seite sieht?',null,['<body>','<head>','<title>','<!DOCTYPE html>'],'head enthält Infos über die Seite, body den sichtbaren Inhalt.');
mc('web','Mit welcher Zeile bindet man eine CSS-Datei ein?',null,['<link rel="stylesheet" href="style.css">','<script src="style.css"><\/script>','<css>style.css</css>','<style href="style.css">'],'CSS-Dateien werden im head mit link eingebunden.');
mc('web','Mit welcher Zeile bindet man eine JavaScript-Datei ein?',null,['<script src="script.js"><\/script>','<link rel="script" href="script.js">','<js>script.js</js>','<javascript src="script.js">'],'JavaScript wird mit dem script-Tag eingebunden.');
mc('web','Was ist in dieser CSS-Regel der Selektor?','p {\n    color: red;\n}',['p','color','red','{ }'],'Der Selektor legt fest, WELCHE Elemente gestaltet werden.');
mc('web','Was ist in dieser CSS-Regel die Eigenschaft?','h1 {\n    font-size: 32px;\n}',['font-size','h1','32px','px'],'Die Eigenschaft sagt, WAS verändert wird. 32px ist der Wert.');
mc('web','Welcher CSS-Selektor wählt genau das Element mit id="start"?',null,['#start','.start','start','*start'],'Das Rautezeichen # steht in CSS für eine id.');
mc('web','Welche Webtechnologie änderst du, wenn alle Überschriften dauerhaft blau sein sollen?',null,['CSS','HTML','JavaScript'],'Aussehen = CSS. JavaScript braucht man nur, wenn sich etwas bei einer Aktion ändern soll.');
mc('web','Welche Dateiendung hat eine JavaScript-Datei?',null,['.js','.java','.css','.html'],'HTML: .html, CSS: .css, JavaScript: .js');
mc('web','Wie heißt die CSS-Eigenschaft background-color, wenn man sie in JavaScript über style anspricht?',null,['backgroundColor','background-color','BackgroundColor','background_color'],'Bindestrich weg, nächster Buchstabe groß (camelCase).');
tf('web','Mit CSS kann man den Text einer Überschrift ändern, z. B. aus „Hallo“ „Tschüss“ machen.',false,'Der Inhalt steht im HTML. CSS ändert nur, wie er aussieht.');

/* ---------------- EVENTS ---------------- */
mc('evt','Was ist ein Event in JavaScript?',null,['Ein Ereignis im Browser, z. B. ein Klick, auf das ein Programm reagieren kann','Eine Variable, die Text speichert','Ein CSS-Befehl für Farben','Eine Liste von HTML-Elementen'],'Ein Event ist ein Ereignis im Browser, meist durch Nutzerinteraktion ausgelöst.');
mc('evt','Welches Event wird bei einem Mausklick oder Antippen auf dem Touchscreen ausgelöst?',null,['click','pointerleave','DOMContentLoaded','keydown'],'click funktioniert für Mausklicks und Touchscreen-Tipps.');
mc('evt','Welches Event wird ausgelöst, wenn der Zeiger (Maus, Stift, Finger) auf ein Element kommt?',null,['pointerover','pointerleave','click','DOMContentLoaded'],'pointerover: Der Zeiger kommt auf das Element.');
mc('evt','Welches Event wird ausgelöst, wenn der Zeiger ein Element verlässt?',null,['pointerleave','pointerover','pointerdown','click'],'pointerleave: Der Zeiger verlässt das Element.');
mc('evt','Welches Event wird ausgelöst, wenn die HTML-Seite vollständig geladen ist?',null,['DOMContentLoaded','click','pointerover','pageready'],'DOMContentLoaded meldet: Alle HTML-Elemente sind geladen.');
mc('evt','Welches Event wird ausgelöst, wenn ein Zeiger auf ein Element drückt?',null,['pointerdown','pointerup','pointerleave','DOMContentLoaded'],'pointerdown: drücken; pointerup: loslassen.');
tf('evt','Events werden meistens durch eine Interaktion des Nutzers ausgelöst.',true,'Klicken, Tippen, Zeiger bewegen. Es gibt aber auch Events wie DOMContentLoaded.');
tf('evt','Das Event „click“ funktioniert nur mit der Maus, nicht auf Smartphones.',false,'click erkennt auch Touchscreen-Tipps.');
od('evt','Bringe das Event-Konzept in die richtige Reihenfolge.',['Ein EventListener wird an ein HTML-Element gehängt.','Der Nutzer klickt auf das Element – das Event tritt ein.','Der EventListener bemerkt das Event.','Die zugehörige Funktion wird ausgeführt.'],'Zuerst wird der „Wachposten“ aufgestellt, dann passiert das Event, er bemerkt es und ruft die Funktion auf.');
tf('evt','Events sind in allen gängigen Browsern standardisiert.',true,'Deshalb funktioniert z. B. click in jedem modernen Browser gleich.');
mc('evt','Welcher Begriff ist KEIN Event?',null,['getElementById','click','pointerover','DOMContentLoaded'],'getElementById ist ein Befehl, um ein HTML-Element über seine ID zu holen.');
tf('evt','Ohne EventListener führt ein Klick auf einen Button keine eigene JavaScript-Funktion aus.',true,'Erst der EventListener verknüpft das Event mit der Funktion.');

/* ---------------- EVENTLISTENER ---------------- */
mc('lis','Was ist ein EventListener?',null,['Ein „Zuhörer“, der auf ein Event wartet und dann eine Funktion ausführt','Ein Event, das beim Laden ausgelöst wird','Eine CSS-Regel für Buttons','Eine Schleife, die Klicks zählt'],'Der EventListener verknüpft ein Event mit einer Reaktion (Funktion).');
mc('lis','An welches Element wird hier der EventListener gehängt?',"document.getElementById('knopf').addEventListener('click', zeigeNachricht);",['An das Element mit der ID „knopf“','An das ganze Dokument','An die Funktion zeigeNachricht','An alle Buttons der Seite'],"getElementById('knopf') holt das HTML-Element mit der ID knopf.");
mc('lis','Auf welches Event wartet dieser EventListener?',"document.getElementById('foto').addEventListener('pointerleave', verkleinern);",['pointerleave','click','verkleinern','foto'],'Die erste Angabe in addEventListener ist das Event.');
mc('lis','Welche Funktion wird ausgeführt, wenn das Event eintritt?',"document.getElementById('btnDunkel').addEventListener('click', dunkelModus);",['dunkelModus','btnDunkel','click','addEventListener'],'Die zweite Angabe in addEventListener ist die Funktion.');
mc('lis','Warum stehen hinter dem Funktionsnamen im EventListener KEINE Klammern?',"knopf.addEventListener('click', zeigeNachricht);",['Die Funktion soll erst beim Event ausgeführt werden, nicht sofort','Klammern sind in JavaScript verboten','Weil die Funktion keinen Namen hat','Damit der Button unsichtbar wird'],'Ohne Klammern wird die Funktion nur übergeben. Mit Klammern würde sie sofort ausgeführt.');
mc('lis','Was passiert bei diesem Code?',"document.getElementById('start').addEventListener('click', starte());",['starte wird sofort ausgeführt – nicht erst beim Klick','starte wird beim Klick zweimal ausgeführt','Der Code funktioniert wie gewünscht','Der Button wird gelöscht'],"Durch die Klammern () wird starte sofort aufgerufen. Richtig: addEventListener('click', starte);");
mc('lis','Warum werden die EventListener erst nach „DOMContentLoaded“ angehängt?',"document.addEventListener('DOMContentLoaded', registerEvents);",['Die HTML-Elemente müssen erst geladen sein, sonst findet getElementById sie nicht','Damit die Seite schneller lädt','Weil DOMContentLoaded ein Klick ist','Damit CSS nicht mehr funktioniert'],'Ein Element, das noch nicht geladen ist, kann nicht gefunden werden.');
mc('lis','Welche zwei Angaben bekommt addEventListener in unserem Unterricht?',null,['Das Event und die Funktion','Die ID und die Farbe','Die Variable und die Schleife','Den HTML-Tag und die CSS-Datei'],"addEventListener('event', funktion) – zuerst das Event, dann die Funktion.");
mc('lis','Was liefert dieser Befehl?',"document.getElementById('hinweis')",['Das HTML-Element mit der ID „hinweis“','Alle Elemente mit der Klasse „hinweis“','Den Text „hinweis“','Eine neue Funktion namens hinweis'],'getElementById sucht genau das eine Element mit dieser ID.');
tf('lis','An ein HTML-Element können mehrere EventListener gehängt werden.',true,'Ein Bild kann z. B. einen Listener für pointerover und einen für pointerleave haben.');
mc('lis',"Im HTML steht id=\"hinweis\", im JavaScript getElementById('hinwies'). Was passiert?",null,['Das Element wird nicht gefunden, der Code funktioniert nicht','JavaScript korrigiert den Tippfehler automatisch','Es funktioniert, weil die Namen ähnlich sind','Es wird ein neues Element erstellt'],'JavaScript vergleicht IDs exakt – schon ein vertauschter Buchstabe führt zum Fehler.');
mc('lis','Welches Wort fehlt in der Lücke?',"document.getElementById('btn').________('click', starte);",['addEventListener','getElementById','eventStart','onClick'],'Mit addEventListener wird ein EventListener angehängt.');
mc('lis','Welche Zeile hängt KORREKT einen Klick-Listener an den Button „btnHell“?',null,["document.getElementById('btnHell').addEventListener('click', hellModus);","document.getElementById('btnHell').addEventListener(hellModus, 'click');","document.getElementById('click').addEventListener('btnHell', hellModus);","addEventListener('btnHell', 'click', hellModus());"],'Element holen → addEventListener → erst Event, dann Funktionsname ohne Klammern.');
ln('lis','Klicke auf die Zeile, die dafür sorgt, dass die EventListener erst nach dem Laden der Seite angehängt werden.',"'use strict';\ndocument.addEventListener('DOMContentLoaded', registerEvents);\nfunction registerEvents() {\n    document.getElementById('btnDunkel').addEventListener('click', dunkelModus);\n    document.getElementById('titelbild').addEventListener('pointerover', bildGross);\n}\nfunction dunkelModus() {\n    document.body.style.backgroundColor = 'black';\n}",[1],'Zeile 2: Erst wenn DOMContentLoaded eintritt, wird registerEvents ausgeführt.');
ln('lis','Klicke auf die Zeile, die darauf reagiert, dass der Zeiger auf das Titelbild kommt.',"'use strict';\ndocument.addEventListener('DOMContentLoaded', registerEvents);\nfunction registerEvents() {\n    document.getElementById('btnDunkel').addEventListener('click', dunkelModus);\n    document.getElementById('titelbild').addEventListener('pointerover', bildGross);\n}\nfunction bildGross() {\n    document.getElementById('titelbild').style.width = '600px';\n}",[4],'Zeile 5: Listener für pointerover am Element titelbild.');
od('lis','Was passiert in welcher Reihenfolge, wenn eine Seite mit Dunkelmodus-Button geöffnet und benutzt wird?',['Der Browser lädt das HTML der Seite.','Das Event „DOMContentLoaded“ wird ausgelöst.','registerEvents hängt die EventListener an die Elemente.','Der Nutzer klickt auf den Button „Dunkelmodus“.','Die Funktion dunkelModus wird ausgeführt.'],'Erst laden, dann registrieren, dann reagieren.');

/* ---------------- BEFEHL ---------------- */
mc('bef','Was ist ein Befehl (eine Anweisung)?',null,['Eine einzelne Anweisung an den Computer, etwas zu tun','Ein Speicherplatz mit Namen','Eine Wiederholung von Code','Eine Entscheidung zwischen zwei Wegen'],'Ein Befehl ist die kleinste Einheit eines Programms: ein Schritt, eine Sache.');
mc('bef','In welcher Reihenfolge werden Befehle, die untereinander stehen, ausgeführt?',null,['Nacheinander von oben nach unten','Von unten nach oben','Zufällig','Alle gleichzeitig'],'Der Computer arbeitet Befehle der Reihe nach ab (Sequenz).');
out('bef',"console.log('A');\nconsole.log('B');\nconsole.log('C');",['A B C','C B A','ABC','A'],'Drei Befehle, drei Ausgaben – von oben nach unten.');
out('bef',"console.log('Start');\nconsole.log(3 + 4);",['Start 7','Start 3 + 4','Start 34','7 Start'],'Ohne Anführungszeichen wird 3 + 4 gerechnet.');
out('bef',"console.log('3 + 4');",['3 + 4','7','34','Fehler'],'In Anführungszeichen ist 3 + 4 nur Text und wird genau so ausgegeben.');
mc('bef',"Was bewirkt dieser Befehl?","alert('Hallo');",['Er öffnet ein Hinweisfenster mit dem Text „Hallo“','Er schreibt „Hallo“ in die Konsole','Er ändert den Titel der Seite','Er speichert „Hallo“ in einer Variable'],'alert öffnet ein kleines Fenster, das man wegklicken muss.');
mc('bef',"Was bewirkt dieser Befehl?","console.log('Test');",['Er gibt „Test“ in der Konsole des Browsers aus','Er öffnet ein Hinweisfenster','Er löscht die Konsole','Er erstellt eine Datei namens Test'],'Die Konsole findest du in den Entwicklertools (F12).');
mc('bef','Welcher Befehl ist richtig geschrieben?',null,["console.log('Hallo');","Console.log('Hallo');","console.log(Hallo');","console log('Hallo');"],'Kleingeschrieben, Punkt zwischen console und log, Text in zwei Anführungszeichen.');
tf('bef','JavaScript unterscheidet Groß- und Kleinschreibung: Console.Log(…) funktioniert nicht.',true,'console.log muss genau so geschrieben werden.');
mc('bef','Mit welchem Zeichen endet in unserem Unterricht ein Befehl?',null,['Semikolon ;','Punkt .','Doppelpunkt :','Komma ,'],'Das Semikolon schließt eine Anweisung ab.');
mc('bef','Was bewirkt dieser Befehl?',"document.getElementById('titel').style.color = 'red';",['Die Schrift des Elements mit der ID „titel“ wird rot','Der Hintergrund der ganzen Seite wird rot','Das Element „titel“ wird gelöscht','Ein neues rotes Element wird erstellt'],'style.color ist die Schriftfarbe.');
mc('bef','Was bewirkt dieser Befehl?',"document.getElementById('box').style.display = 'none';",['Das Element mit der ID „box“ wird ausgeblendet','Das Element wird rot','Das Element wird doppelt so groß','Die Seite wird neu geladen'],"display = 'none' blendet ein Element aus.");
mc('bef','Welchen Wert liefert dieser Befehl?','Math.max(4, 17, 9)',['17','4','9','30'],'Math.max liefert die größte Zahl.');
mc('bef','Welchen Wert liefert dieser Befehl?','Math.round(4.6)',['5','4','4.6','6'],'Math.round rundet kaufmännisch: 4,6 → 5.');
out('bef',"console.log('JavaScript'.toUpperCase());",['JAVASCRIPT','JavaScript','javascript','toUpperCase'],'toUpperCase wandelt in Großbuchstaben um.');
mc('bef','Was bewirkt dieser Befehl, wenn liste vorher [\'Brot\'] war?',"liste.push('Milch');",["Die Liste ist danach ['Brot', 'Milch']","Die Liste ist danach ['Milch']","Die Liste ist danach ['Milch', 'Brot']",'Die Liste wird gelöscht'],'push hängt einen Eintrag hinten an.');
out('bef',"console.log('Hallo');\nalert('Pause');\nconsole.log('Tschüss');",['Hallo Tschüss','Hallo Pause Tschüss','Tschüss','Pause'],'alert erscheint als Fenster, nicht in der Konsole.');
mc('bef','Welcher Ausschnitt ist KEIN einzelner Befehl?',null,['while (i < 3) { i++; }',"console.log('Hi');","alert('Hi');","document.body.style.color = 'blue';"],'Die while-Zeile ist eine Schleife, die mehrere Befehle wiederholen kann.');
tf('bef','Ein Befehl kann auch innerhalb einer Schleife oder einer Funktion stehen.',true,'Schleifen, Verzweigungen und Funktionen bestehen selbst aus Befehlen.');
mc('bef','Was bewirkt dieser Befehl?',"document.body.style.fontSize = '20px';",['Die Schriftgröße der Seite wird 20 Pixel','Die Seite wird 20 Pixel breit','Der Rand wird 20 Pixel dick','Es werden 20 Zeilen angezeigt'],'fontSize ist die Schriftgröße.');
mc('bef','Mit welcher Eigenschaft ändert JavaScript die Hintergrundfarbe eines Elements?',null,['style.backgroundColor','style.color','style.background-color','style.fontSize'],'In JavaScript werden CSS-Namen ohne Bindestrich geschrieben: backgroundColor.');
mc('bef','Welche Zeile macht das Titelbild 600 Pixel breit?',null,["document.getElementById('titelbild').style.width = '600px';","document.getElementById('titelbild').width = 600;","titelbild.style = 600px;","style.width('titelbild', 600);"],'Element holen → style → width → Wert mit Einheit als Text.');

/* ---------------- VARIABLE ---------------- */
mc('var','Was ist eine Variable?',null,['Ein Speicherplatz mit Namen, in dem ein Wert liegt','Eine einzelne Ausgabe in der Konsole','Eine Wiederholung von Code','Ein HTML-Element mit ID'],'Wie eine Kiste mit Etikett: Name außen, Wert innen.');
mc('var','Mit welchem Schlüsselwort deklarieren wir eine Variable?',null,['var','function','if','while'],'var name = wert; legt eine Variable an.');
mc('var','Welcher Variablenname ist erlaubt?',null,['spielerName','2spieler','spieler name','spieler-name'],'Keine Leerzeichen, keine Bindestriche, nicht mit einer Ziffer beginnen.');
tf('var','Die Variablen punkte und Punkte sind in JavaScript dieselbe Variable.',false,'Groß- und Kleinschreibung zählt – das sind zwei verschiedene Variablen.');
val('var','a',"var a = 3;\na = a + 4;",['7','3','4','34'],'Erst rechts rechnen (3 + 4), dann in a speichern.');
val('var','x',"var x = 10;\nx = x - 3;\nx = x * 2;",['14','7','17','20'],'10 − 3 = 7, dann 7 · 2 = 14.');
out('var',"var name = 'Lea';\nconsole.log('Hallo ' + name);",['Hallo Lea','Hallo name','Hallo + name','Lea'],'name ohne Anführungszeichen ist die Variable, ihr Wert ist Lea.');
out('var',"var name = 'Lea';\nconsole.log('name');",['name','Lea','Hallo Lea','Fehler'],"'name' in Anführungszeichen ist nur das Wort name, nicht die Variable.");
out('var',"var a = '5';\nvar b = 5;\nconsole.log(a + b);",['55','10','5','Fehler'],"'5' ist ein Text. Text + Zahl wird verbunden, nicht gerechnet.");
out('var',"var a = 5;\nvar b = 5;\nconsole.log(a + b);",['10','55','5','a + b'],'Zwei Zahlen werden addiert.');
mc('var','Was bedeutet das Gleichheitszeichen in dieser Zeile?','var alter = 14;',['Zuweisung: Der Wert 14 wird in alter gespeichert','Vergleich: Ist alter gleich 14?','Rechnung: alter plus 14','Eine Gleichung, die gelöst wird'],'= ist in JavaScript eine Zuweisung, === ein Vergleich.');
mc('var','Die Variable punkte existiert schon. Wie ändert man ihren Wert auf 20?',null,['punkte = 20;','var punkte == 20;','20 = punkte;','punkte(20);'],'Nach der Deklaration benutzt man die Variable ohne var.');
val('var','zahl',"var zahl = 4;\nzahl++;\nzahl++;",['6','5','4','8'],'++ erhöht jeweils um 1.');
val('var','z',"var z = 10;\nz--;",['9','10','11','8'],'-- verringert um 1.');
mc('var','Welcher Wert ist ein Text (String)?',null,["'Hallo'",'42','3.5','true'],'Texte stehen in Anführungszeichen.');
tf('var','Texte müssen in Anführungszeichen stehen, Zahlen nicht.',true,"'Hallo' ist Text, 42 ist eine Zahl.");
out('var',"var a = 2;\nvar b = a;\na = 9;\nconsole.log(b);",['2','9','11','a'],'b hat den Wert von a kopiert, als a noch 2 war. Die spätere Änderung von a betrifft b nicht.');
val('var','summe',"var preis = 4;\nvar anzahl = 3;\nvar summe = preis * anzahl;",['12','7','43','4'],'4 · 3 = 12.');
mc('var','Was passiert hier, wenn punktzahl vorher nirgends deklariert wurde?','console.log(punktzahl);',['Es entsteht ein Fehler, weil die Variable nicht existiert','Es wird 0 ausgegeben','Es wird „punktzahl“ ausgegeben','Die Variable wird automatisch angelegt'],'Eine Variable muss deklariert werden, bevor man sie benutzt.');
ln('var','Klicke auf die Zeile, in der die Variable deklariert wird.',"console.log('Start');\nvar leben = 3;\nleben = leben - 1;\nconsole.log(leben);",[1],'Zeile 2: var leben = 3; legt die Variable an.');
ln('var','Klicke auf die Zeile, in der der Wert der Variable verändert wird.',"var kontostand = 50;\nconsole.log(kontostand);\nkontostand = kontostand + 20;\nconsole.log(kontostand);",[2],'Zeile 3: kontostand bekommt einen neuen Wert (70).');
out('var',"var x = 1;\nx = x + x;\nx = x + x;\nconsole.log(x);",['4','2','3','1'],'1 + 1 = 2, dann 2 + 2 = 4.');
mc('var','Wozu benutzt man Variablen?',null,['Um Werte zu speichern und später wiederzuverwenden oder zu ändern','Um Code zu wiederholen','Um Entscheidungen zu treffen','Um Webseiten zu gestalten'],'Variablen merken sich Werte wie Punkte, Namen oder Zählerstände.');
out('var',"var vorname = 'Max';\nvar nachname = 'Muster';\nconsole.log(vorname + ' ' + nachname);",['Max Muster','MaxMuster','vorname nachname','Max + Muster'],"Das ' ' fügt ein Leerzeichen zwischen die Namen.");
mc('var','Was bedeutet „zahl++“?',null,['zahl = zahl + 1','zahl = zahl + zahl','zahl = 2','zahl wird gelöscht'],'++ erhöht den Wert einer Variable um 1.');
out('var',"var a = 5;\nvar b = 8;\nvar tausch = a;\na = b;\nb = tausch;\nconsole.log(a, b);",['8 5','5 8','8 8','5 5'],'Mit der Hilfsvariable tausch werden die Werte vertauscht.');
mc('var','Welches Prinzip speichert einen Wert unter einem Namen?',null,P5.slice(3,4).concat(['Schleife','Verzweigung','Funktion']),'Das ist die Variable.');

/* ---------------- VERZWEIGUNG ---------------- */
mc('ver','Was macht eine Verzweigung?',null,['Je nach Bedingung wird unterschiedlicher Code ausgeführt','Sie wiederholt Code mehrmals','Sie speichert einen Wert','Sie gibt etwas in der Konsole aus'],'Eine Verzweigung trifft eine Entscheidung.');
mc('ver','Welches Schlüsselwort leitet eine Verzweigung ein?',null,['if','while','function','var'],'if heißt „wenn“.');
out('ver',"var punkte = 8;\nif (punkte > 5) {\n    console.log('bestanden');\n}",['bestanden','(keine Ausgabe)','8','punkte > 5'],'8 > 5 ist wahr, also läuft der Code in den Klammern.');
out('ver',"var punkte = 3;\nif (punkte > 5) {\n    console.log('bestanden');\n}\nconsole.log('Ende');",['Ende','bestanden Ende','bestanden','(keine Ausgabe)'],'3 > 5 ist falsch – der if-Teil wird übersprungen, danach geht es normal weiter.');
out('ver',"var wetter = 'Regen';\nif (wetter === 'Sonne') {\n    console.log('Eis essen');\n} else {\n    console.log('Kino');\n}",['Kino','Eis essen','Eis essen Kino','Regen'],'Die Bedingung ist falsch, also läuft der else-Teil.');
out('ver',"var a = 10;\nif (a >= 10) {\n    console.log('A');\n} else {\n    console.log('B');\n}",['A','B','A B','10'],'>= heißt größer oder gleich – 10 >= 10 ist wahr.');
out('ver',"var a = 10;\nif (a > 10) {\n    console.log('A');\n} else {\n    console.log('B');\n}",['B','A','A B','10'],'10 > 10 ist falsch, denn 10 ist nicht größer als 10.');
out('ver',"var temperatur = 18;\nif (temperatur > 25) {\n    console.log('heiß');\n} else if (temperatur > 15) {\n    console.log('warm');\n} else {\n    console.log('kalt');\n}",['warm','heiß','kalt','warm kalt'],'18 > 25 ist falsch, 18 > 15 ist wahr → warm.');
out('ver',"var temperatur = 30;\nif (temperatur > 25) {\n    console.log('heiß');\n} else if (temperatur > 15) {\n    console.log('warm');\n} else {\n    console.log('kalt');\n}",['heiß','heiß warm','warm','heiß warm kalt'],'Nur der erste wahre Zweig läuft – auch wenn 30 > 15 ebenfalls wahr wäre.');
out('ver',"var temperatur = 5;\nif (temperatur > 25) {\n    console.log('heiß');\n} else if (temperatur > 15) {\n    console.log('warm');\n} else {\n    console.log('kalt');\n}",['kalt','warm','(keine Ausgabe)','heiß'],'Keine Bedingung ist wahr, also läuft der else-Teil.');
mc('ver','Was bedeutet der Operator !== ?',null,['ungleich','gleich','kleiner oder gleich','Zuweisung'],'a !== b ist wahr, wenn a und b verschieden sind.');
mc('ver','Was bedeutet der Operator <= ?',null,['kleiner oder gleich','kleiner','größer oder gleich','ungleich'],'3 <= 3 ist wahr, 4 <= 3 ist falsch.');
tf('ver','Bei einer if-else-Verzweigung wird immer genau einer der beiden Teile ausgeführt.',true,'Entweder der if-Teil oder der else-Teil – nie beide, nie keiner.');
tf('ver','Bei einer else-if-Kette können mehrere Zweige nacheinander ausgeführt werden.',false,'Nur der erste Zweig mit wahrer Bedingung läuft, der Rest wird übersprungen.');
tf('ver','Ein if ohne else ist erlaubt.',true,'Dann passiert bei falscher Bedingung einfach nichts.');
mc('ver','Welche Bedingung prüft, ob alter mindestens 16 ist?',null,['alter >= 16','alter > 16','alter = 16','alter <= 16'],'„Mindestens 16“ schließt 16 mit ein: >=.');
mc('ver','Was ist an dieser Zeile falsch?','if (punkte = 10) {',['= ist eine Zuweisung – zum Vergleichen braucht man ===','Es fehlt das Wort then','Zahlen dürfen in Bedingungen nicht vorkommen','Nichts, die Zeile ist richtig'],'Mit = wird punkte auf 10 gesetzt, statt zu vergleichen.');
ln('ver','note hat den Wert 3. Klicke auf die Zeile, die dann ausgeführt wird.',"var note = 3;\nif (note === 1) {\n    console.log('sehr gut');\n} else if (note === 2) {\n    console.log('gut');\n} else if (note === 3) {\n    console.log('befriedigend');\n} else {\n    console.log('ausreichend oder schlechter');\n}",[6],'Die dritte Bedingung ist die erste wahre → Zeile 7.');
ln('ver','Klicke auf die Zeile, deren Ausgabe erscheint.',"var geld = 4;\nif (geld >= 5) {\n    console.log('Kino');\n} else {\n    console.log('Zuhause bleiben');\n}",[4],'4 >= 5 ist falsch → else-Teil, Zeile 5.');
out('ver',"var istMitglied = true;\nif (istMitglied) {\n    console.log('Rabatt');\n} else {\n    console.log('Normalpreis');\n}",['Rabatt','Normalpreis','true','istMitglied'],'Die Variable ist true (wahr), also läuft der if-Teil.');
out('ver',"var leben = 1;\nvar treffer = true;\nif (treffer) {\n    leben = leben - 1;\n}\nif (leben === 0) {\n    console.log('Game Over');\n}",['Game Over','(keine Ausgabe)','0','1'],'Erst wird leben auf 0 gesenkt, dann ist die zweite Bedingung wahr.');
od('ver','Bringe den Ablauf einer if-else-Verzweigung in die richtige Reihenfolge.',['Die Bedingung in den runden Klammern wird geprüft.','Ist sie wahr, läuft der if-Teil – sonst der else-Teil.','Das Programm macht nach der Verzweigung weiter.'],'Erst prüfen, dann genau einen Weg nehmen, dann weiter.');
val('ver','x',"var x = 7;\nif (x > 5) {\n    x = x - 5;\n} else {\n    x = x + 5;\n}",['2','12','7','5'],'7 > 5 ist wahr → 7 − 5 = 2.');
ln('ver','Klicke auf die Zeile mit der Bedingung der Verzweigung.',"var schriftgroesse = 16;\nfunction vergroessern(schritt) {\n    if (schriftgroesse < 30) {\n        schriftgroesse = schriftgroesse + schritt;\n    } else {\n        alert('Größer geht es nicht!');\n    }\n}",[2],'Zeile 3: if (schriftgroesse < 30) prüft die Bedingung.');
out('ver',"var zahl = 1;\nwhile (zahl <= 4) {\n    if (zahl === 3) {\n        console.log('Drei!');\n    } else {\n        console.log(zahl);\n    }\n    zahl++;\n}",['1 2 Drei! 4','1 2 3 4','Drei! Drei! Drei! Drei!','1 2 Drei!'],'Nur wenn zahl genau 3 ist, wird „Drei!“ ausgegeben.');
mc('ver','Was ist der Unterschied zwischen = und === ?',null,['= weist einen Wert zu, === vergleicht zwei Werte','= vergleicht, === weist zu','Es gibt keinen Unterschied','=== ist nur in CSS erlaubt'],'var a = 5; (Zuweisung) – if (a === 5) (Vergleich).');
out('ver',"var alter = 15;\nif (alter >= 18) {\n    console.log('volljährig');\n} else {\n    console.log('minderjährig');\n}",['minderjährig','volljährig','volljährig minderjährig','(keine Ausgabe)'],'15 >= 18 ist falsch, also läuft der else-Teil.');
mc('ver','Welches Prinzip trifft eine Entscheidung und führt je nach Bedingung unterschiedlichen Code aus?',null,['Verzweigung','Schleife','Variable','Funktion'],'Das ist die Verzweigung (if, if-else, else-if).');
out('ver',"var antwort = 'ja';\nif (antwort !== 'nein') {\n    console.log('Weiter');\n} else {\n    console.log('Abbruch');\n}",['Weiter','Abbruch','ja','(keine Ausgabe)'],"'ja' ist ungleich 'nein', die Bedingung ist wahr.");

/* ---------------- SCHLEIFE ---------------- */
mc('sch','Was macht eine Schleife?',null,['Sie wiederholt Code, solange eine Bedingung wahr ist','Sie trifft eine einmalige Entscheidung','Sie speichert einen Wert','Sie gibt der Funktion einen Namen'],'Schleifen sparen Schreibarbeit bei Wiederholungen.');
mc('sch','Welche drei „Zutaten“ braucht eine while-Schleife mit Zähler?',null,['Startwert, Bedingung, Veränderung der Zählvariable','Name, Farbe, ID','if, else, else if','Funktion, Parameter, Aufruf'],'Ohne Veränderung droht eine Endlosschleife.');
mc('sch','Was bedeutet „kopfgesteuert“ bei der while-Schleife?',null,['Die Bedingung wird vor jedem Durchlauf geprüft','Die Bedingung wird nach jedem Durchlauf geprüft','Die Schleife läuft immer genau einmal','Die Schleife hat keine Bedingung'],'Die Bedingung steht im Kopf: while (…).');
out('sch',"var i = 0;\nwhile (i < 3) {\n    console.log(i);\n    i++;\n}",['0 1 2','1 2 3','0 1 2 3','0'],'Start bei 0, bei i = 3 ist 3 < 3 falsch.');
out('sch',"var i = 5;\nwhile (i < 3) {\n    console.log(i);\n    i++;\n}\nconsole.log('fertig');",['fertig','5 fertig','5 6 7 fertig','(keine Ausgabe)'],'5 < 3 ist schon beim ersten Prüfen falsch – null Durchläufe.');
out('sch',"var i = 2;\nwhile (i <= 10) {\n    console.log(i);\n    i = i + 4;\n}",['2 6 10','2 4 6 8 10','2 6','6 10'],'2 → 6 → 10 → 14. Bei 14 ist 14 <= 10 falsch.');
out('sch',"var i = 10;\nwhile (i > 0) {\n    console.log(i);\n    i = i - 3;\n}",['10 7 4 1','10 7 4 1 -2','10 7 4','7 4 1'],'Bei i = −2 ist −2 > 0 falsch.');
mc('sch',"Wie oft wird 'Hallo' ausgegeben?","var n = 1;\nwhile (n <= 5) {\n    console.log('Hallo');\n    n++;\n}",['5-mal','4-mal','6-mal','1-mal'],'n läuft von 1 bis einschließlich 5.');
mc('sch',"Wie oft wird 'Hallo' ausgegeben?","var n = 1;\nwhile (n < 5) {\n    console.log('Hallo');\n    n++;\n}",['4-mal','5-mal','6-mal','unendlich oft'],'n = 1, 2, 3, 4 – bei 5 ist 5 < 5 falsch.');
mc('sch','Welche Schleife ist eine Endlosschleife?',null,['var i = 0; while (i < 3) { console.log(i); }','var i = 0; while (i < 3) { i++; }','var i = 5; while (i > 0) { i--; }','var i = 0; while (i < 10) { i = i + 2; }'],'In der ersten Schleife wird i nie verändert – die Bedingung bleibt immer wahr.');
val('sch','summe',"var summe = 0;\nvar i = 1;\nwhile (i <= 4) {\n    summe = summe + i;\n    i++;\n}",['10','4','6','15'],'1 + 2 + 3 + 4 = 10.');
out('sch',"var text = '';\nvar i = 0;\nwhile (i < 3) {\n    text = text + '*';\n    i++;\n}\nconsole.log(text);",['***','*','* * *','3'],'Bei jedem Durchlauf kommt ein Stern hinzu, ausgegeben wird erst nach der Schleife.');
out('sch',"var i = 1;\nwhile (i <= 3) {\n    if (i === 2) {\n        console.log('zwei');\n    }\n    i++;\n}",['zwei','1 zwei 3','zwei zwei zwei','(keine Ausgabe)'],'Die Schleife läuft dreimal, aber nur bei i = 2 ist die Bedingung wahr.');
tf('sch','Eine while-Schleife läuft immer mindestens einmal.',false,'Ist die Bedingung beim ersten Prüfen falsch, läuft sie gar nicht.');
ln('sch','Klicke auf die Zeile mit dem Startwert der Zählvariable.',"var runde = 1;\nwhile (runde <= 3) {\n    console.log('Runde ' + runde);\n    runde++;\n}",[0],'Zeile 1: runde beginnt bei 1.');
ln('sch','Klicke auf die Zeile, die genau einmal NACH der Schleife ausgeführt wird.',"var countdown = 5;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}\nconsole.log('Start!');",[5],'Zeile 6 steht hinter der schließenden Klammer der Schleife.');
val('sch','x',"var x = 1;\nwhile (x < 100) {\n    x = x * 2;\n}",['128','100','64','99'],'1, 2, 4, 8, 16, 32, 64, 128 – erst 128 ist nicht mehr kleiner als 100.');
val('sch','i',"var i = 0;\nwhile (i < 3) {\n    i++;\n}",['3','2','4','0'],'Die Schleife endet, wenn i = 3 ist.');
out('sch',"var obst = ['Apfel', 'Birne', 'Kiwi'];\nvar i = 0;\nwhile (i < obst.length) {\n    console.log(obst[i]);\n    i++;\n}",['Apfel Birne Kiwi','Birne Kiwi','Apfel Birne','Kiwi Birne Apfel'],'Die Zählung in Listen beginnt bei 0: obst[0] ist Apfel.');
mc('sch','Was liefert obst.length, wenn obst = [\'Apfel\', \'Birne\', \'Kiwi\'] ist?',null,['3','2','0','Kiwi'],'length ist die Anzahl der Einträge.');
ln('sch','Klicke auf die Zeile, die eine Endlosschleife verhindert.',"var karte = 1;\nwhile (karte <= 8) {\n    console.log('Karte ' + karte);\n    karte = karte + 1;\n}",[3],'Zeile 4 erhöht karte. Ohne sie bliebe die Bedingung immer wahr.');
ln('sch','Klicke auf die Zeile mit der Schleifenbedingung.',"var zaehler = 1;\nwhile (zaehler <= 3) {\n    console.log('Artikel ' + zaehler + ' geladen');\n    zaehler++;\n}",[1],'Zeile 2: while (zaehler <= 3) – die Bedingung steht im Kopf der Schleife.');
out('sch',"var zahl = 1;\nwhile (zahl <= 3) {\n    console.log(zahl);\n    zahl++;\n}",['1 2 3','0 1 2','1 2 3 4','1'],'zahl startet bei 1 und läuft bis einschließlich 3.');
out('sch',"var countdown = 3;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}\nconsole.log('Los!');",['3 2 1 Los!','3 2 1 0 Los!','Los! 3 2 1','1 2 3 Los!'],'Bei countdown = 0 ist 0 > 0 falsch, danach folgt „Los!“.');
mc('sch','Was passiert, wenn man in dieser Schleife die Zeile „zaehler++;“ löscht?',"var zaehler = 1;\nwhile (zaehler <= 3) {\n    console.log(zaehler);\n    zaehler++;\n}",['Es entsteht eine Endlosschleife','Die Schleife läuft genau einmal','Die Schleife läuft gar nicht','Es wird 1 2 3 ausgegeben'],'zaehler bliebe immer 1, die Bedingung immer wahr.');
val('sch','summe',"var summe = 0;\nvar i = 1;\nwhile (summe < 10) {\n    summe = summe + i;\n    i++;\n}",['10','9','15','6'],'0+1=1, +2=3, +3=6, +4=10 → 10 < 10 ist falsch, Ende.');
mc('sch','Wie oft wird der Schleifenkörper ausgeführt?',"var i = 0;\nwhile (i < 5) {\n    i = i + 2;\n}",['3-mal','5-mal','2-mal','unendlich oft'],'i = 0 → 2 → 4 → 6. Bei 6 ist 6 < 5 falsch.');
od('sch','Bringe den Ablauf einer while-Schleife in die richtige Reihenfolge.',['Die Variable bekommt einen Startwert.','Die Bedingung wird geprüft.','Der Schleifenkörper wird ausgeführt.','Die Variable wird verändert.','Die Bedingung wird erneut geprüft.'],'Kopfgesteuert: erst prüfen, dann ausführen, dann verändern, dann wieder prüfen.');
mc('sch','Welches Prinzip wiederholt Code, solange eine Bedingung wahr ist?',null,['Schleife','Verzweigung','Befehl','Funktion'],'Das ist die Schleife.');
tf('sch','Eine while-Schleife prüft ihre Bedingung VOR jedem Durchlauf (kopfgesteuert).',true,'Deshalb kann sie auch null Mal durchlaufen werden.');
out('sch',"var i = 3;\nwhile (i >= 1) {\n    console.log('Noch ' + i);\n    i--;\n}",['Noch 3 Noch 2 Noch 1','Noch 3 Noch 2','Noch 1 Noch 2 Noch 3','Noch 3 Noch 2 Noch 1 Noch 0'],'Bei i = 0 ist 0 >= 1 falsch.');

/* ---------------- FUNKTION ---------------- */
mc('fun','Was ist eine Funktion?',null,['Ein Code-Block mit Namen, der beim Aufruf ausgeführt wird','Eine Variable, die eine Zahl speichert','Eine Bedingung in runden Klammern','Ein HTML-Element'],'Funktionen bündeln Befehle unter einem Namen.');
mc('fun','Woraus besteht der Funktionskopf?',null,['Schlüsselwort function, Name und runde Klammern mit Parametern','Nur aus dem Namen','Aus dem Code in geschweiften Klammern','Aus dem Aufruf mit Argumenten'],'Beispiel: function begruesse(name) {');
mc('fun','Was ist der Funktionskörper?',null,['Der Code zwischen den geschweiften Klammern { }','Die Zeile mit dem Wort function','Der Aufruf der Funktion','Der Parameter in den runden Klammern'],'Im Körper stehen die Befehle, die beim Aufruf ausgeführt werden.');
mc('fun','Wie ruft man diese Funktion auf?','function starte() {\n    console.log(\'Los!\');\n}',['starte();','function starte();','call starte;','starte;'],'Name + runde Klammern + Semikolon.');
out('fun',"function sagHallo() {\n    console.log('Hallo');\n}\nsagHallo();\nsagHallo();",['Hallo Hallo','Hallo','(keine Ausgabe)','sagHallo sagHallo'],'Zwei Aufrufe, zwei Ausgaben.');
out('fun',"function sagHallo() {\n    console.log('Hallo');\n}\nconsole.log('Ende');",['Ende','Hallo Ende','Ende Hallo','Hallo'],'sagHallo wird nie aufgerufen.');
out('fun',"function gruss(name) {\n    console.log('Hi ' + name);\n}\ngruss('Ben');\ngruss('Ida');",['Hi Ben Hi Ida','Hi name Hi name','Hi Ben','Ben Ida'],'Bei jedem Aufruf landet ein anderes Argument im Parameter name.');
out('fun',"function doppelt(x) {\n    return x * 2;\n}\nconsole.log(doppelt(5));",['10','5','x * 2','25'],'return gibt 5 · 2 = 10 zurück.');
out('fun',"function plus(a, b) {\n    return a + b;\n}\nconsole.log(plus(2, 3));",['5','23','a + b','6'],'Die Argumente 2 und 3 landen in a und b.');
mc('fun','Was macht return in einer Funktion?',null,['Es gibt einen Wert an die Stelle des Aufrufs zurück','Es startet die Funktion neu','Es gibt einen Text in der Konsole aus','Es löscht die Funktion'],'Danach ist die Funktion beendet.');
mc('fun','Was ist bei diesem Code das Argument?',"function zeige(text) {\n    console.log(text);\n}\nzeige('Hi');",["'Hi'",'text','zeige','console.log'],'Das Argument ist der konkrete Wert beim Aufruf, text ist der Parameter.');
val('fun','punkte',"var punkte = 0;\nfunction punkt() {\n    punkte = punkte + 10;\n}\npunkt();\npunkt();\npunkt();",['30','10','0','3'],'Drei Aufrufe, jeweils + 10.');
out('fun',"function pruefe(alter) {\n    if (alter >= 18) {\n        return 'ja';\n    }\n    return 'nein';\n}\nconsole.log(pruefe(12));",['nein','ja','12','ja nein'],'12 >= 18 ist falsch, also wird das zweite return erreicht.');
tf('fun','Eine Funktion kann mehrmals aufgerufen werden.',true,'Genau dafür sind Funktionen da.');
tf('fun','Eine Funktion muss immer einen Parameter haben.',false,'Die Klammern können leer sein: function starte() { … }');
ln('fun','Klicke auf die Zeile mit dem return.',"function quadrat(z) {\n    var ergebnis = z * z;\n    return ergebnis;\n}\nconsole.log(quadrat(3));",[2],'Zeile 3 gibt das Ergebnis zurück.');
mc('fun','Wie heißt diese Funktion?','function zeigeHilfe() {\n    alert(\'Drücke Start!\');\n}',['zeigeHilfe','function','alert','Drücke Start!'],'Der Name steht direkt hinter function.');
mc('fun','Warum benutzt man Funktionen?',null,['Um Code zu ordnen und über einen Namen mehrfach aufrufen zu können','Um Werte zu vergleichen','Damit der Code langsamer läuft','Um HTML zu schreiben'],'Einmal schreiben, oft benutzen.');
out('fun',"function plusEins(x) {\n    return x + 1;\n}\nconsole.log(plusEins(plusEins(1)));",['3','2','1','11'],'Innen: plusEins(1) = 2. Außen: plusEins(2) = 3.');
ln('fun','Klicke auf den Funktionskopf.',"function begruesse(name) {\n    var nachricht = 'Hallo ' + name + '!';\n    console.log(nachricht);\n}\nbegruesse('Mia');",[0],'Zeile 1: function, Funktionsname und Parameter.');
ln('fun','Klicke auf die Zeile, in der die Funktion aufgerufen wird.',"function begruesse(name) {\n    var nachricht = 'Hallo ' + name + '!';\n    console.log(nachricht);\n}\nbegruesse('Mia');",[4],"Zeile 5: begruesse('Mia') ruft die Funktion auf.");
ln('fun','Klicke auf eine Zeile, die zum Funktionskörper gehört.',"function flaeche(breite, hoehe) {\n    var ergebnis = breite * hoehe;\n    return ergebnis;\n}\nconsole.log(flaeche(4, 3));",[1,2],'Der Körper ist alles zwischen { und }: Zeilen 2 und 3.');
mc('fun','Wie heißt der Parameter dieser Funktion?',"function vergroessern(schritt) {\n    schriftgroesse = schriftgroesse + schritt;\n}",['schritt','vergroessern','function','schriftgroesse'],'Der Parameter steht in den runden Klammern im Funktionskopf.');
mc('fun','Wie heißen die Parameter dieser Funktion?',"function flaeche(breite, hoehe) {\n    return breite * hoehe;\n}",['breite und hoehe','flaeche','return','flaeche und breite'],'Mehrere Parameter werden durch Komma getrennt.');
tf('fun','Eine Funktion wird automatisch ausgeführt, sobald sie deklariert wird.',false,'Sie läuft erst, wenn sie aufgerufen wird – oder ein EventListener sie auslöst.');
mc('fun','Welches Prinzip fasst Code unter einem Namen zusammen, sodass man ihn später aufrufen kann?',null,['Funktion','Variable','Schleife','Befehl'],'Das ist die Funktion.');
out('fun',"function hoch(zahl) {\n    var i = 0;\n    while (i < zahl) {\n        console.log('Hip');\n        i++;\n    }\n    console.log('Hurra!');\n}\nhoch(2);",['Hip Hip Hurra!','Hip Hurra!','Hip Hip Hip Hurra!','Hurra!'],'Das Argument 2 bestimmt, wie oft die Schleife läuft.');

/* ---------------- PRINZIPIEN ZUORDNEN ---------------- */
pr("var punkte = 0;\npunkte = punkte + 10;",3,'Die Variable punkte wird deklariert und ihr Wert verändert.');
pr("var vorname = 'Lena';\nvar nachname = 'Schulz';\nvar vollerName = vorname + ' ' + nachname;",3,'Werte werden in Variablen gespeichert und verbunden.');
pr("if (temperatur > 25) {\n    console.log('Es ist heiß.');\n} else {\n    console.log('Es ist angenehm.');\n}",1,'if-else: Je nach Bedingung läuft der eine oder der andere Teil.');
pr("if (note === 1) {\n    console.log('sehr gut');\n} else if (note === 2) {\n    console.log('gut');\n} else {\n    console.log('anderes');\n}",1,'Eine else-if-Kette ist eine Verzweigung mit mehreren Fällen.');
pr("var countdown = 3;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}",0,'Die while-Schleife wiederholt den Code. Die Startwert-Zeile gehört dazu.');
pr("var farben = ['rot', 'grün', 'blau'];\nvar index = 0;\nwhile (index < farben.length) {\n    console.log(farben[index]);\n    index++;\n}",0,'Die while-Schleife geht nacheinander alle Einträge durch.');
pr("console.log('Willkommen beim Training!');",2,'Eine einzelne Anweisung, die etwas tut.');
pr("alert('Das Spiel startet!');",2,'alert ist ein einzelner Befehl.');
pr("function begruesse(name) {\n    console.log('Hallo ' + name + '!');\n}",4,'function bündelt Code unter einem Namen.');
pr("function quadrat(zahl) {\n    return zahl * zahl;\n}",4,'Eine Funktion mit Parameter und Rückgabewert.');
pr("var spielerName = 'Kim';",3,'Mit var wird ein Wert unter einem Namen gespeichert.');
pr("var leben = 3;\nleben = leben - 1;",3,'Deklarieren und Verändern einer Variable.');
pr("var istFertig = false;",3,'Auch Wahrheitswerte (true/false) werden in Variablen gespeichert.');
pr("console.log('Level geschafft!');",2,'Ein einzelner Ausgabe-Befehl.');
pr("document.getElementById('ball').style.left = '200px';",2,'Ein einzelner Befehl, der eine Eigenschaft eines Elements ändert.');
pr("alert('Zeit ist um!');",2,'Ein einzelner Befehl.');
pr("if (leben === 0) {\n    console.log('Game Over');\n}",1,'if ohne else – trotzdem eine Verzweigung.');
pr("if (zeit < 10) {\n    console.log('Beeil dich!');\n} else {\n    console.log('Alles entspannt.');\n}",1,'Zwei Wege je nach Bedingung.');
pr("if (punkte >= 100) {\n    console.log('Gold');\n} else if (punkte >= 50) {\n    console.log('Silber');\n} else {\n    console.log('Bronze');\n}",1,'else-if-Kette mit drei Fällen.');
pr("var sterne = 0;\nwhile (sterne < 5) {\n    console.log('*');\n    sterne++;\n}",0,'Fünf Wiederholungen mit while.');
pr("var versuch = 1;\nwhile (versuch <= 3) {\n    console.log('Versuch ' + versuch);\n    versuch++;\n}",0,'Zählschleife: Startwert, Bedingung, Veränderung.');
pr("var i = 10;\nwhile (i > 0) {\n    i = i - 2;\n}",0,'Auch ohne Ausgabe ist das eine Schleife.');
pr("function springe() {\n    console.log('Hüpf!');\n}",4,'Eine Funktion ohne Parameter.');
pr("function addiere(a, b) {\n    return a + b;\n}",4,'Eine Funktion mit zwei Parametern.');
pr("function pruefeAlter(alter) {\n    if (alter >= 16) {\n        console.log('Darf rein');\n    }\n}",4,'Außen steht function – die Verzweigung steckt nur darin. Der ganze Ausschnitt ist eine Funktion.');
pr("var runde = 1;\nwhile (runde <= 3) {\n    if (runde === 3) {\n        console.log('Letzte Runde!');\n    }\n    runde++;\n}",0,'Die Verzweigung steckt in der Schleife. Der Ausschnitt als Ganzes ist eine Schleife.');
pr("if (istNacht) {\n    document.body.style.backgroundColor = 'black';\n}",1,'Der Befehl steckt in der Verzweigung. Außen steht if.');
pr("console.log(Math.round(3.7));",2,'Ein einzelner Befehl – auch wenn darin noch Math.round steckt.');
mc('zuo','Welcher Ausschnitt ist eine Verzweigung?',null,['if (x > 3) { x = 0; }','while (x > 3) { x--; }','function x() { return 3; }','var x = 3;'],'if leitet eine Verzweigung ein.');
mc('zuo','Welcher Ausschnitt ist eine Schleife?',null,['while (x > 3) { x--; }','if (x > 3) { x = 0; }','function x() { return 3; }',"console.log('x');"],'while leitet eine Schleife ein.');
mc('zuo','Welcher Ausschnitt ist eine Funktion?',null,['function x() { return 3; }','while (x > 3) { x--; }','if (x > 3) { x = 0; }','var x = 3;'],'function leitet eine Funktion ein.');
mc('zuo','Welcher Ausschnitt ist ein einzelner Befehl?',null,["console.log('x');",'while (x > 3) { x--; }','if (x > 3) { x = 0; }','function x() { return 3; }'],'Eine einzelne Anweisung ohne Schlüsselwort wie if, while oder function.');
mc('zuo','Ein Ausschnitt besteht aus einer while-Schleife, in deren Körper ein console.log steht. Welches Prinzip zeigt der Ausschnitt als Ganzes?',null,['Schleife','Befehl','Verzweigung','Variable'],'Entscheidend ist die äußerste Struktur.');
ln('zuo','Klicke auf die Zeile, in der eine Verzweigung beginnt.',"var punkte = 0;\nfunction treffer() {\n    punkte = punkte + 10;\n    if (punkte >= 30) {\n        console.log('Level 2!');\n    }\n}",[3],'Zeile 4 beginnt mit if.');
ln('zuo','Klicke auf die Zeile, in der eine Variable deklariert wird.',"var punkte = 0;\nfunction treffer() {\n    punkte = punkte + 10;\n    if (punkte >= 30) {\n        console.log('Level 2!');\n    }\n}",[0],'Zeile 1: var punkte = 0;');
ln('zuo','Klicke auf die Zeile, in der eine Funktion beginnt.',"var punkte = 0;\nfunction treffer() {\n    punkte = punkte + 10;\n    if (punkte >= 30) {\n        console.log('Level 2!');\n    }\n}",[1],'Zeile 2: function treffer() {');
ln('zuo','Klicke auf die Zeile, in der eine Schleife beginnt.',"var i = 1;\nwhile (i <= 3) {\n    console.log('Runde ' + i);\n    i++;\n}\nalert('Fertig!');",[1],'Zeile 2 beginnt mit while.');
od('zuo','Bringe die Prinzipien in diesem Code von AUSSEN nach INNEN in die richtige Reihenfolge.',['Funktion','Schleife','Verzweigung','Befehl'],'function umschließt while, while umschließt if, if umschließt console.log.',"function zaehle() {\n    var i = 0;\n    while (i < 5) {\n        if (i === 3) {\n            console.log('Drei');\n        }\n        i++;\n    }\n}");


/* ---------------- CODE-PUZZLE ---------------- */
pz('sch','Baue eine Schleife, die 1 2 3 ausgibt.',"var i = 1;\nwhile (i <= 3) {\n    console.log(i);\n    i++;\n}",'Startwert – Bedingung – Befehl – Veränderung – Ende der Schleife.','1 2 3');
pz('sch','Baue einen Countdown mit der Ausgabe 3 2 1 Start!',"var countdown = 3;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}\nconsole.log('Start!');",'Erst ausgeben, dann verringern. „Start!“ steht nach der Schleife.','3 2 1 Start!');
pz('sch','Baue ein Programm, das die Summe 1 + 2 + 3 + 4 berechnet und 10 ausgibt.',"var summe = 0;\nvar i = 1;\nwhile (i <= 4) {\n    summe = summe + i;\n    i++;\n}\nconsole.log(summe);",'Erst addieren, dann i erhöhen. Ausgegeben wird nach der Schleife. Die beiden Startwerte dürfen in beliebiger Reihenfolge stehen.','10',[[1,0,2,3,4,5,6]]);
pz('ver','Wenn punkte größer als 10 ist, soll „Super“ erscheinen, sonst „Weiter üben“. Ausgabe hier: Super',"var punkte = 12;\nif (punkte > 10) {\n    console.log('Super');\n} else {\n    console.log('Weiter üben');\n}",'Bedingung im if, Alternative im else.','Super');
pz('ver','Baue eine else-if-Kette, die für note = 2 „gut“ ausgibt.',"var note = 2;\nif (note === 1) {\n    console.log('sehr gut');\n} else if (note === 2) {\n    console.log('gut');\n} else {\n    console.log('anderes');\n}",'if – else if – else, jeweils mit dem passenden Befehl darunter.','gut');
pz('ver','Bei 0 Leben soll „Game Over“ und danach immer „Ende“ erscheinen.',"var leben = 0;\nif (leben === 0) {\n    console.log('Game Over');\n}\nconsole.log('Ende');",'„Ende“ steht nach der Verzweigung und läuft immer.','Game Over Ende');
pz('fun','Baue eine Funktion, die begrüßt, und rufe sie danach auf. Ausgabe: Hallo Mia',"function begruesse(name) {\n    console.log('Hallo ' + name);\n}\nbegruesse('Mia');",'Erst die Funktion (Kopf, Körper, Klammer zu), dann der Aufruf.','Hallo Mia');
pz('fun','Baue eine Funktion mit return. Erst die Funktion, dann die Nutzung. Ausgabe: 10',"function verdopple(zahl) {\n    return zahl * 2;\n}\nvar ergebnis = verdopple(5);\nconsole.log(ergebnis);",'Das Ergebnis des Aufrufs landet in ergebnis und wird dann ausgegeben.','10');
pz('fun','Baue eine Funktion mit Verzweigung und rufe sie auf. Ausgabe: Darf rein',"function pruefe(alter) {\n    if (alter >= 16) {\n        console.log('Darf rein');\n    }\n}\npruefe(17);",'Die Verzweigung steckt im Funktionskörper. Der Aufruf steht ganz unten.','Darf rein');
pz('var','Lege eine Variable an, erhöhe sie um 1 und gib sie aus. Ausgabe: 4',"var leben = 3;\nleben = leben + 1;\nconsole.log(leben);",'Deklarieren – verändern – ausgeben.','4');
pz('var','Verbinde zwei Texte und gib sie aus. Ausgabe: Hallo Ali',"var vorname = 'Ali';\nvar gruss = 'Hallo ' + vorname;\nconsole.log(gruss);",'Eine Variable kann erst benutzt werden, wenn sie deklariert ist.','Hallo Ali');
pz('bef','Die Ausgabe soll lauten: Eins Zwei Drei',"console.log('Eins');\nconsole.log('Zwei');\nconsole.log('Drei');",'Befehle laufen von oben nach unten.','Eins Zwei Drei');
pz('lis','Baue: Nach dem Laden werden die Listener registriert, ein Klick auf „btn“ macht den Hintergrund schwarz. Reihenfolge: Registrierung, registerEvents, farbeAendern.',"document.addEventListener('DOMContentLoaded', registerEvents);\nfunction registerEvents() {\n    document.getElementById('btn').addEventListener('click', farbeAendern);\n}\nfunction farbeAendern() {\n    document.body.style.backgroundColor = 'black';\n}",'Erst der Listener für DOMContentLoaded, dann die Funktion, die die Listener anhängt, dann die Funktion, die ausgeführt wird.');
pz('web','Baue das Grundgerüst einer HTML-Seite.',"<!DOCTYPE html>\n<html>\n<head>\n    <title>Quiz</title>\n</head>\n<body>\n    <h1>Willkommen</h1>\n</body>\n</html>",'head mit Titel zuerst, dann body mit dem sichtbaren Inhalt. Jedes Element wird wieder geschlossen.');

/* ---------------- FEHLER FINDEN ---------------- */
bg('ver','Bei genau 10 Punkten soll „Volltreffer“ erscheinen.',"var punkte = 10;\nif (punkte = 10) {\n    console.log('Volltreffer');\n}",1,['if (punkte === 10) {','if punkte === 10 {','if (punkte => 10) {','if (punkte = 10);'],'= weist zu, === vergleicht.','Volltreffer');
bg('ver','Ab 18 Jahren – also auch mit genau 18 – soll „volljährig“ erscheinen.',"var alter = 18;\nif (alter > 18) {\n    console.log('volljährig');\n} else {\n    console.log('minderjährig');\n}",1,['if (alter >= 18) {','if (alter < 18) {','if (alter => 18) {','if (alter === 17) {'],'18 > 18 ist falsch. „Ab 18“ braucht >=.','volljährig');
bg('ver','Bei weniger als 5 Euro soll „Zuhause“ erscheinen, sonst „Kino“.',"var geld = 3;\nif (geld >= 5) {\n    console.log('Kino');\n} else (geld < 5) {\n    console.log('Zuhause');\n}",3,['} else {','} if else {','} else (geld < 5);','} else if {'],'else hat keine eigene Bedingung – es greift immer, wenn das if nicht zutrifft.','Zuhause');
bg('sch','Die Zahlen 1 2 3 sollen ausgegeben werden.',"var i = 1;\nwhile (i <= 3) {\n    console.log(i);\n    i--;\n}",3,['i++;','i = i - 1;','i + 1;','i == i + 1;'],'Mit i-- wird i immer kleiner – die Bedingung bleibt für immer wahr (Endlosschleife).','1 2 3');
bg('sch','Die Zahlen 1 bis 5 sollen ausgegeben werden.',"var i = 1;\nwhile (i >= 5) {\n    console.log(i);\n    i++;\n}",1,['while (i <= 5) {','while (i < 5) {','while (i = 5) {','while (i > 5) {'],'1 >= 5 ist sofort falsch – die Schleife liefe kein einziges Mal. Mit i < 5 fehlte die 5.','1 2 3 4 5');
bg('sch','Es sollen drei Runden angezeigt werden.',"var runde = 1;\nwhile (runde <= 3) {\n    console.log('Runde ' + runde);\n    i++;\n}",3,['runde++;','i = runde;','runde = 1;','var runde++;'],'Verändert werden muss die Variable aus der Bedingung – hier runde.','Runde 1 Runde 2 Runde 3');
bg('var','Der Wert 5 soll ausgegeben werden.',"var punkte = 5;\nconsole.log('punkte');",1,['console.log(punkte);','console.log("punkte");','console.log(var punkte);',"console.log('5punkte');"],'In Anführungszeichen ist punkte nur ein Wort, ohne ist es die Variable.','5');
bg('var','Der Name Kim soll ausgegeben werden.',"var spielerName = 'Kim';\nconsole.log(spielername);",1,['console.log(spielerName);',"console.log('spielername');",'console.log(SpielerName);','console.log(spieler Name);'],'Groß- und Kleinschreibung zählt: spielerName ≠ spielername.','Kim');
bg('var','Es soll 15 berechnet werden.',"var a = '10';\nvar b = 5;\nconsole.log(a + b);",0,['var a = 10;','var a == 10;',"var 'a' = 10;",'var a = 10 + b;'],"'10' ist Text – Text + Zahl wird verbunden (105), nicht gerechnet.",'15');
bg('fun','Es soll einmal „Hallo“ erscheinen.',"function sagHallo() {\n    console.log('Hallo');\n}\nsagHallo;",3,['sagHallo();','function sagHallo();','call sagHallo;','sagHallo[];'],'Ohne runde Klammern wird die Funktion nicht aufgerufen.','Hallo');
bg('fun','Es soll 8 ausgegeben werden.',"function doppelt(x) {\n    x * 2;\n}\nconsole.log(doppelt(4));",1,['return x * 2;','x = 2;','console.log(x) * 2;','return x;'],'Ohne return gibt die Funktion nichts zurück (undefined).','8');
bg('fun','„Hallo Ben“ soll erscheinen.',"function gruss(name) {\n    console.log('Hallo ' + name);\n}\ngruss();",3,["gruss('Ben');","gruss(name);","function gruss('Ben');","gruss = 'Ben';"],'Beim Aufruf muss das Argument übergeben werden, sonst ist name undefined.','Hallo Ben');
bg('bef','„Start“ soll in der Konsole erscheinen.',"Console.log('Start');",0,["console.log('Start');","Console.Log('Start');","console.log(Start);","console log('Start');"],'console wird kleingeschrieben.','Start');
bg('bef','„Hallo Welt“ soll erscheinen.',"console.log(Hallo Welt);",0,["console.log('Hallo Welt');","console.log(Hallo, Welt);","console.log('Hallo' Welt);","console('Hallo Welt');"],'Text gehört in Anführungszeichen.','Hallo Welt');
bg('lis','Die Funktion starte soll erst beim Klick laufen.',"function starte() {\n    console.log('Los!');\n}\ndocument.getElementById('start').addEventListener('click', starte());",3,["document.getElementById('start').addEventListener('click', starte);","document.getElementById('start').addEventListener(starte, 'click');","document.getElementById('start').addEventListener(click, starte);","document.getElementById('start').addEventListener('click' starte);"],'Mit Klammern würde starte sofort ausgeführt. Im Listener steht der Name ohne Klammern.');
bg('lis','Die Überschrift soll rot werden.',"// HTML: <h1 id=\"titel\">Hallo</h1>\ndocument.getElementById('Titel').style.color = 'red';",1,["document.getElementById('titel').style.color = 'red';","document.getElementById('#titel').style.color = 'red';","document.getElementById('Titel').style.color = red;","document.getElementById('titel').style.colour = 'red';"],'Die id muss exakt wie im HTML geschrieben sein – ohne #, in Kleinschreibung.');
bg('web','Der Hintergrund soll schwarz werden.',"document.body.style.background-color = 'black';",0,["document.body.style.backgroundColor = 'black';","document.body.style.BackgroundColor = 'black';","document.body.style.background_color = 'black';","document.body.background-color = 'black';"],'In JavaScript fällt der Bindestrich weg: backgroundColor.');
bg('web','Der Absatz soll vollständig ausgezeichnet sein.',"<h1>Schülerzeitung</h1>\n<p>Heute neu: unser Quiz!<p>",1,['<p>Heute neu: unser Quiz!</p>','<p>Heute neu: unser Quiz!<p/>','</p>Heute neu: unser Quiz!<p>','<p>Heute neu: unser Quiz!<\\p>'],'Das End-Tag hat den Schrägstrich vor dem Tag-Namen: </p>.');

/* ---------------- ERKLÄREN (Selbstbewertung) ---------------- */
tx('var','Erkläre in ganzen Sätzen, was eine Variable ist. Nenne ein Beispiel.',null,
  'Eine Variable ist ein Speicherplatz mit einem Namen, in dem ein Wert gespeichert wird. Der Wert kann später ausgelesen oder verändert werden. Zum Beispiel legt var punkte = 0; eine Variable namens punkte mit dem Wert 0 an.',
  ['Speicherplatz / speichert einen Wert','Die Variable hat einen Namen','Der Wert kann verändert werden','Beispiel mit var genannt']);
tx('sch','Erkläre, wie oft die Schleife durchlaufen wird und warum sie endet.',"var countdown = 3;\nwhile (countdown > 0) {\n    console.log(countdown);\n    countdown--;\n}",
  'Die Schleife wird dreimal durchlaufen. Vor jedem Durchlauf wird geprüft, ob countdown größer als 0 ist. Im Schleifenkörper wird countdown ausgegeben und mit countdown-- um 1 verringert. Hat countdown den Wert 0, ist die Bedingung 0 > 0 falsch und die Schleife endet.',
  ['Drei Durchläufe genannt','Bedingung countdown > 0 erklärt','countdown-- verringert den Wert um 1','Bei 0 ist die Bedingung falsch → Ende']);
tx('sch','Erkläre die drei „Zutaten“ einer Zählschleife an diesem Beispiel.',"var i = 1;\nwhile (i <= 5) {\n    console.log(i);\n    i++;\n}",
  'Eine Zählschleife braucht einen Startwert, eine Bedingung und eine Veränderung. Der Startwert steht in Zeile 1: i beginnt bei 1. Die Bedingung i <= 5 steht im Kopf der Schleife in Zeile 2 und wird vor jedem Durchlauf geprüft. In Zeile 4 wird i mit i++ um 1 erhöht, damit die Schleife irgendwann endet.',
  ['Startwert (Zeile 1) erklärt','Bedingung (Zeile 2) erklärt','Veränderung i++ (Zeile 4) erklärt','Warum die Veränderung nötig ist (sonst Endlosschleife)']);
tx('sch','Erkläre, was eine Endlosschleife ist und wie man sie vermeidet.',null,
  'Eine Endlosschleife ist eine Schleife, deren Bedingung immer wahr bleibt, sodass sie nie aufhört. Das passiert zum Beispiel, wenn man vergisst, die Zählvariable zu verändern. Man vermeidet sie, indem man im Schleifenkörper die Variable aus der Bedingung so verändert, dass die Bedingung irgendwann falsch wird.',
  ['Bedingung bleibt immer wahr / Schleife hört nie auf','Ursache genannt (z. B. Veränderung vergessen)','Vermeidung: Variable aus der Bedingung verändern','Bedingung wird dadurch irgendwann falsch']);
tx('fun','Erkläre den Code zeilenweise. Verwende die Begriffe Funktionskopf, Funktionskörper, Parameter und Aufruf.',"function begruesse(name) {\n    var text = 'Hallo ' + name + '!';\n    console.log(text);\n}\nbegruesse('Mia');",
  'In Zeile 1 steht der Funktionskopf mit dem Schlüsselwort function, dem Namen begruesse und dem Parameter name. Die Zeilen 2 und 3 bilden den Funktionskörper: Zuerst wird in der Variable text der Gruß zusammengesetzt, dann wird er ausgegeben. In Zeile 5 wird die Funktion mit dem Argument \'Mia\' aufgerufen, sodass „Hallo Mia!“ ausgegeben wird.',
  ['Zeile 1 als Funktionskopf mit Name und Parameter','Zeilen 2–3 als Funktionskörper erklärt','Parameter name erklärt','Zeile 5 als Aufruf mit Argument \'Mia\'','Ausgabe „Hallo Mia!“ genannt']);
tx('fun','Erkläre den Unterschied zwischen Parameter und Argument an einem Beispiel.',null,
  'Ein Parameter ist ein Platzhalter im Funktionskopf, zum Beispiel name in function begruesse(name). Ein Argument ist der konkrete Wert, der beim Aufruf übergeben wird, zum Beispiel \'Mia\' in begruesse(\'Mia\'). Beim Aufruf bekommt der Parameter den Wert des Arguments.',
  ['Parameter = Platzhalter im Funktionskopf','Argument = konkreter Wert beim Aufruf','Beispiel genannt','Parameter bekommt den Wert des Arguments']);
tx('fun','Erkläre, was return in diesem Code bewirkt.',"function verdopple(zahl) {\n    return zahl * 2;\n}\nvar ergebnis = verdopple(21);\nconsole.log(ergebnis);",
  'return gibt das Ergebnis der Rechnung zahl * 2 an die Stelle zurück, an der die Funktion aufgerufen wurde. Beim Aufruf verdopple(21) wird also 42 zurückgegeben und in der Variable ergebnis gespeichert. Danach wird 42 ausgegeben. Mit return ist die Funktion außerdem beendet.',
  ['Gibt einen Wert an die Aufrufstelle zurück','Konkreter Wert 42 genannt','Ergebnis landet in der Variable ergebnis','Funktion ist danach beendet']);
tx('ver','Erläutere anhand des Codes, wie eine if-else-Verzweigung funktioniert.',"var geld = 4;\nif (geld >= 5) {\n    console.log('Kino');\n} else {\n    console.log('Zuhause bleiben');\n}",
  'Bei einer if-else-Verzweigung wird zuerst die Bedingung in den runden Klammern geprüft. Hier wird geprüft, ob geld größer oder gleich 5 ist. Da 4 nicht größer oder gleich 5 ist, ist die Bedingung falsch und der else-Teil wird ausgeführt: Es erscheint „Zuhause bleiben“. Es wird immer genau einer der beiden Teile ausgeführt.',
  ['Bedingung wird zuerst geprüft','Hier: 4 >= 5 ist falsch','else-Teil wird ausgeführt, Ausgabe „Zuhause bleiben“','Es läuft immer genau einer der beiden Teile']);
tx('ver','Erkläre den Unterschied zwischen = und === mit je einem Beispiel.',null,
  'Das einfache Gleichheitszeichen = ist eine Zuweisung: Es speichert einen Wert in einer Variable, zum Beispiel var punkte = 10;. Das dreifache === ist ein Vergleich: Es prüft, ob zwei Werte gleich sind, zum Beispiel in if (punkte === 10). In einer Bedingung braucht man deshalb ===.',
  ['= ist eine Zuweisung','=== ist ein Vergleich','Je ein passendes Beispiel','In Bedingungen braucht man ===']);
tx('bef','Erkläre, was ein Befehl ist und in welcher Reihenfolge Befehle ausgeführt werden.',null,
  'Ein Befehl (eine Anweisung) ist die kleinste Einheit eines Programms und sagt dem Computer, eine Sache zu tun, zum Beispiel console.log(\'Hallo\'); für eine Ausgabe. Befehle enden mit einem Semikolon. Stehen mehrere Befehle untereinander, werden sie nacheinander von oben nach unten ausgeführt.',
  ['Einzelne Anweisung, die etwas tut','Beispiel genannt','Endet mit Semikolon','Reihenfolge: von oben nach unten']);
tx('web','Erkläre die Aufgaben von HTML, CSS und JavaScript in jeweils einem Satz.',null,
  'HTML legt den Inhalt und die Struktur einer Webseite fest, zum Beispiel Überschriften und Buttons. CSS bestimmt das Aussehen, also Farben, Schriftgrößen und Abstände. JavaScript sorgt für das Verhalten und die Interaktivität, zum Beispiel für Reaktionen auf Klicks.',
  ['HTML: Inhalt und Struktur','CSS: Aussehen','JavaScript: Verhalten / Interaktivität','Jeweils ein Beispiel oder eine Erläuterung']);
tx('zuo','Nenne alle Grundprinzipien, die in diesem Code vorkommen, und begründe jeweils, woran du sie erkennst.',"var anzahl = 0;\nfunction zaehle(grenze) {\n    while (anzahl < grenze) {\n        anzahl++;\n        if (anzahl === 2) {\n            console.log('Halbzeit!');\n        }\n    }\n}",
  'In Zeile 1 wird mit var eine Variable deklariert. Ab Zeile 2 steht eine Funktion, erkennbar am Schlüsselwort function. Darin beginnt in Zeile 3 eine Schleife mit while. In Zeile 5 steht eine Verzweigung mit if. Zeile 6 ist ein Befehl, der „Halbzeit!“ ausgibt.',
  ['Variable (Zeile 1, var)','Funktion (Zeile 2, function)','Schleife (Zeile 3, while)','Verzweigung (Zeile 5, if)','Befehl (Zeile 6, console.log)']);

  }
});

})();
