"""Lernzertifikate der Trainingskonsole auslesen und als CSV-Tabellen speichern.

Aufruf:  python3 werkzeuge/zertifikate-auslesen.py ORDNER [ZIELORDNER]

Liest alle Zertifikate im ORDNER (auch Unterordner):
  *.html  heruntergeladene Zertifikate (Daten im <script id="tk-zertifikat-daten">)
  *.png   Zertifikat als Bild (Daten im PNG-Block iTXt „tk-zertifikat“)
  *.eml   gespeicherte Mails – angehängte Zertifikate werden mitgelesen
Schreibt in den ZIELORDNER (Standard: ORDNER):
  zertifikate.csv  eine Zeile je Zertifikat
  runden.csv       eine Zeile je Runde
  themen.csv       eine Zeile je Zertifikat und Thema
Doppelte Zertifikate (gleicher Prüfcode/gleiche Daten) werden nur einmal gezählt.
Nur Python-Standardbibliothek nötig.
"""
import sys, os, re, json, csv, zlib, email, html
from email import policy
from html.parser import HTMLParser

FORMAT = 'tk-zertifikat'

def pruefcode(text):
    """Gleiche Prüfsumme wie in zertifikat.js (über UTF-16-Codeeinheiten)."""
    t = re.sub(r'\s+', ' ', text).strip() + '|TK-Z1'
    a, b = 0x811c9dc5, (0x01000193 ^ 0x5bd1e995) & 0xffffffff
    u = t.encode('utf-16-le')
    for i in range(0, len(u), 2):
        c = u[i] | (u[i + 1] << 8)
        a = ((a ^ c) * 16777619) & 0xffffffff
        b = ((b ^ c) * 2246822519) & 0xffffffff
        b = ((b << 13) | (b >> 19)) & 0xffffffff
    h = ('%08x%08x' % (a, b)).upper()
    return h[0:4] + '-' + h[4:8] + '-' + h[8:12]

class Leser(HTMLParser):
    """Sammelt den Text in div.zinhalt, den Prüfcode und den JSON-Block."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tiefe = 0; self.text = []; self.json = None; self.in_json = False; self.code = ''; self.in_code = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.tiefe: self.tiefe += 1 if tag not in ('br', 'img', 'input', 'hr', 'meta') else 0
        elif tag == 'div' and 'zinhalt' in (a.get('class') or '').split(): self.tiefe = 1
        if tag == 'script' and a.get('id') == 'tk-zertifikat-daten': self.in_json = True; self.json = ''
        if a.get('id') == 'zCode': self.in_code = True
    def handle_endtag(self, tag):
        if self.tiefe: self.tiefe -= 1
        if tag == 'script': self.in_json = False
        if self.in_code and tag == 'span': self.in_code = False
    def handle_data(self, d):
        if self.tiefe: self.text.append(d)
        if self.in_json: self.json += d
        if self.in_code: self.code += d

def aus_html(roh):
    p = Leser(); p.feed(roh)
    if p.json is None: return None, 'keine Daten'
    daten = json.loads(p.json)
    if not p.code.strip(): return daten, 'kein Prüfcode'
    ok = pruefcode(''.join(p.text) + '|' + p.json) == p.code.strip()
    return daten, 'unverändert' if ok else 'VERÄNDERT'

def aus_png(roh):
    if roh[:8] != b'\x89PNG\r\n\x1a\n': return None, 'kein PNG'
    i = 8
    while i + 8 <= len(roh):
        n = int.from_bytes(roh[i:i+4], 'big'); typ = roh[i+4:i+8]; inhalt = roh[i+8:i+8+n]
        if typ in (b'iTXt', b'tEXt') and inhalt.startswith(FORMAT.encode() + b'\0'):
            rest = inhalt[len(FORMAT) + 1:]
            if typ == b'iTXt':
                komprimiert = rest[0] == 1; rest = rest[2:]
                rest = rest.split(b'\0', 2)[2]   # Sprache, Übersetzung überspringen
                if komprimiert: rest = zlib.decompress(rest)
            return json.loads(rest.decode('utf-8')), 'Bild (nicht prüfbar)'
        i += 12 + n
    return None, 'keine Daten'

def dateien(ordner):
    for wurzel, _, namen in os.walk(ordner):
        for n in sorted(namen):
            pfad = os.path.join(wurzel, n); endung = n.lower().rsplit('.', 1)[-1]
            if endung in ('html', 'htm', 'png'):
                yield pfad, endung, open(pfad, 'rb').read()
            elif endung == 'eml':
                msg = email.message_from_bytes(open(pfad, 'rb').read(), policy=policy.default)
                for teil in msg.iter_attachments():
                    fn = (teil.get_filename() or '').lower()
                    e = fn.rsplit('.', 1)[-1]
                    if e in ('html', 'htm', 'png'): yield pfad + ' → ' + teil.get_filename(), e, teil.get_content() if e == 'png' else teil.get_payload(decode=True)

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    ordner = sys.argv[1]; ziel = sys.argv[2] if len(sys.argv) > 2 else ordner
    zert, runden, themen, gesehen, probleme = [], [], [], set(), []
    for pfad, endung, roh in dateien(ordner):
        try:
            if endung == 'png': d, status = aus_png(roh if isinstance(roh, bytes) else bytes(roh))
            else: d, status = aus_html(roh.decode('utf-8', 'replace') if isinstance(roh, bytes) else roh)
        except Exception as e:
            probleme.append((pfad, 'nicht lesbar: %s' % e)); continue
        if not d or d.get('format') != FORMAT: probleme.append((pfad, status)); continue
        if d.get('version', 0) > 1: status += ' (neuere Formatversion %s)' % d['version']
        schluessel = json.dumps(d, sort_keys=True)
        if schluessel in gesehen: continue
        gesehen.add(schluessel); nr = len(zert) + 1
        s, sek = d.get('summen', {}), d.get('sektor', {})
        zert.append({'nr': nr, 'datei': os.path.relpath(pfad.split(' → ')[0], ordner), 'pruefung': status, 'name': d.get('name', ''),
            'sektor': sek.get('id', ''), 'sektor_titel': sek.get('titel', ''), 'von': d.get('zeitraum', {}).get('von', ''), 'bis': d.get('zeitraum', {}).get('bis', ''),
            'lernzeit_min': d.get('lernzeitMin', ''), 'runden': s.get('runden', ''), 'aufgaben': s.get('aufgaben', ''), 'bearbeitet': s.get('bearbeitet', ''),
            'richtig': s.get('richtig', ''), 'quote_prozent': s.get('quoteProzent', ''), 'punkte': s.get('punkte', ''), 'beste_serie': s.get('besteSerie', ''),
            'rang': s.get('rang', ''), 'lektionen_bestanden': '; '.join(d.get('lektionenBestanden', [])),
            'interessiert_auch_fuer': '; '.join('%s (%s)' % (a.get('titel'), a.get('zeit')) for a in d.get('interessiertAuchFuer', [])),
            'erstellt': d.get('erstellt', '')})
        for r in d.get('runden', []):
            runden.append({'nr': nr, 'name': d.get('name', ''), 'sektor': sek.get('id', ''), **{k: r.get(k, '') for k in ('start', 'modus', 'detail', 'richtig', 'aufgaben', 'punkte', 'dauerMin', 'abgebrochen', 'bestanden')}})
        for t in d.get('themen', []):
            themen.append({'nr': nr, 'name': d.get('name', ''), 'sektor': sek.get('id', ''), 'thema_id': t.get('id', ''), 'thema': t.get('name', ''), 'richtig': t.get('richtig', ''), 'aufgaben': t.get('aufgaben', '')})
    os.makedirs(ziel, exist_ok=True)
    for name, zeilen in (('zertifikate.csv', zert), ('runden.csv', runden), ('themen.csv', themen)):
        with open(os.path.join(ziel, name), 'w', newline='', encoding='utf-8-sig') as f:   # utf-8-sig: Excel erkennt Umlaute
            if zeilen:
                w = csv.DictWriter(f, fieldnames=list(zeilen[0].keys()), delimiter=';'); w.writeheader(); w.writerows(zeilen)
    print('%d Zertifikate gelesen → %s' % (len(zert), os.path.abspath(ziel)))
    for z in zert:
        if z['pruefung'] not in ('unverändert', 'Bild (nicht prüfbar)'): print('  Achtung: %s – %s' % (z['datei'], z['pruefung']))
    for p, grund in probleme: print('  übersprungen: %s (%s)' % (p, grund))

if __name__ == '__main__':
    main()
