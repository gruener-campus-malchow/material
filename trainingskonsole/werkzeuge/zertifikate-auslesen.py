"""Lernzertifikate der Trainingskonsole auslesen und als CSV-Tabellen speichern.

Aufruf:  python3 werkzeuge/zertifikate-auslesen.py ORDNER [ZIELORDNER]

Liest alle Zertifikate im ORDNER (auch Unterordner):
  *.pdf   Zertifikate (Daten als eingebetteter Dateianhang „tk-zertifikat.json“)
  *.eml   gespeicherte Mails – angehängte Zertifikate werden mitgelesen
  *.html, *.png  ältere Zertifikate (Formatversion 1) werden ebenfalls gelesen
Schreibt in den ZIELORDNER (Standard: ORDNER), Trennzeichen „;“:
  zertifikate.csv  eine Zeile je Zertifikat (Summen, aktive Zeit)
  sektoren.csv     eine Zeile je Zertifikat und Sektor
  lektionen.csv    eine Zeile je Zertifikat und Lektion (Lesezeit, Mini-Check)
  runden.csv       eine Zeile je Runde
  themen.csv       eine Zeile je Zertifikat, Sektor und Thema
Doppelt geschickte Zertifikate werden nur einmal gezählt. Der Prüfcode wird
nachgerechnet; bearbeitete Dateien werden als „VERÄNDERT“ gemeldet.
Nur Python-Standardbibliothek nötig.
"""
import sys, os, re, json, csv, zlib, email
from email import policy
from html.parser import HTMLParser

FORMAT = 'tk-zertifikat'

# ---------- Prüfsummen (gleich wie in zertifikat.js) ----------
def _fnv(t):
    a, b = 0x811c9dc5, (0x01000193 ^ 0x5bd1e995) & 0xffffffff
    u = t.encode('utf-16-le')
    for i in range(0, len(u), 2):
        c = u[i] | (u[i + 1] << 8)
        a = ((a ^ c) * 16777619) & 0xffffffff
        b = ((b ^ c) * 2246822519) & 0xffffffff
        b = ((b << 13) | (b >> 19)) & 0xffffffff
    h = ('%08x%08x' % (a, b)).upper()
    return h[0:4] + '-' + h[4:8] + '-' + h[8:12]

def pruef_v1(text): return _fnv(re.sub(r'\s+', ' ', text).strip() + '|TK-Z1')

def kanon(o):
    """Wie ZERT.kanon in zertifikat.js: Schlüssel sortiert, kein Leerraum."""
    if isinstance(o, list): return '[' + ','.join(kanon(x) for x in o) + ']'
    if isinstance(o, dict): return '{' + ','.join(json.dumps(k, ensure_ascii=False) + ':' + kanon(o[k]) for k in sorted(o)) + '}'
    return json.dumps(o, ensure_ascii=False)

def pruef_v2(daten):
    d = dict(daten); d['pruefcode'] = ''
    return _fnv(kanon(d) + '|TK-Z2')

# ---------- PDF ----------
def aus_pdf(roh):
    """Sucht den eingebetteten JSON-Anhang (auch wenn das PDF neu gespeichert/komprimiert wurde)."""
    for m in re.finditer(rb'\d+\s+\d+\s+obj\s*<<((?:(?!endobj).)*?)>>\s*stream\r?\n', roh, re.S):
        if b'/EmbeddedFile' not in m.group(1): continue
        kopf, start = m.group(1), m.end()
        laenge = re.search(rb'/Length\s+(\d+)\b(?!\s+\d+\s+R)', kopf)
        if laenge: inhalt = roh[start:start + int(laenge.group(1))]
        else:
            ende = roh.find(b'endstream', start); inhalt = roh[start:ende].rstrip(b'\r\n')
        if b'/FlateDecode' in kopf:
            try: inhalt = zlib.decompress(inhalt)
            except zlib.error: continue
        try: daten = json.loads(inhalt.decode('utf-8'))
        except ValueError: continue
        if isinstance(daten, dict) and daten.get('format') == FORMAT:
            return daten, 'unverändert' if pruef_v2(daten) == daten.get('pruefcode') else 'VERÄNDERT'
    if b'tk-zertifikat' in roh: return None, 'Daten nicht lesbar (PDF evtl. als Bild/neu gedruckt?)'
    return None, 'keine Zertifikatsdaten'

# ---------- ältere Formate (Version 1: HTML / PNG) ----------
class Leser(HTMLParser):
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
    if p.json is None: return None, 'keine Zertifikatsdaten'
    daten = json.loads(p.json)
    ok = p.code.strip() and pruef_v1(''.join(p.text) + '|' + p.json) == p.code.strip()
    return daten, 'unverändert' if ok else 'VERÄNDERT'

def aus_png(roh):
    i = 8
    while i + 8 <= len(roh):
        n = int.from_bytes(roh[i:i+4], 'big'); typ = roh[i+4:i+8]; inhalt = roh[i+8:i+8+n]
        if typ == b'iTXt' and inhalt.startswith(FORMAT.encode() + b'\0'):
            rest = inhalt[len(FORMAT) + 1:]; komp = rest[0] == 1
            rest = rest[2:].split(b'\0', 2)[2]
            return json.loads((zlib.decompress(rest) if komp else rest).decode('utf-8')), 'Bild (nicht prüfbar)'
        i += 12 + n
    return None, 'keine Zertifikatsdaten'

def v1_zu_v2(d):
    """Altes Ein-Sektor-Format in die neue Struktur übertragen."""
    s, sek = d.get('summen', {}), d.get('sektor', {})
    return {'format': FORMAT, 'version': 1, 'name': d.get('name', ''), 'erstellt': d.get('erstellt', ''), 'zeitraum': d.get('zeitraum', {}),
        'aktivMin': {'gesamt': d.get('lernzeitMin', ''), 'lesen': '', 'ueben': d.get('lernzeitMin', ''), 'spiel': ''},
        'summen': dict(s, sektoren=1),
        'sektoren': [dict(sek, aktivMin={'gesamt': d.get('lernzeitMin', ''), 'lesen': '', 'ueben': d.get('lernzeitMin', '')}, summen=s,
            lektionen=[{'id': '', 'titel': t, 'lesenMin': '', 'miniCheck': 'bestanden'} for t in d.get('lektionenBestanden', [])],
            themen=d.get('themen', []), runden=d.get('runden', []))]}

# ---------- Dateien einsammeln ----------
def dateien(ordner):
    for wurzel, _, namen in os.walk(ordner):
        for n in sorted(namen):
            pfad = os.path.join(wurzel, n); endung = n.lower().rsplit('.', 1)[-1]
            if endung in ('pdf', 'html', 'htm', 'png'):
                with open(pfad, 'rb') as f: yield pfad, endung, f.read()
            elif endung == 'eml':
                with open(pfad, 'rb') as f: msg = email.message_from_bytes(f.read(), policy=policy.default)
                for teil in msg.iter_attachments():
                    fn = teil.get_filename() or ''; e = fn.lower().rsplit('.', 1)[-1]
                    if e in ('pdf', 'html', 'htm', 'png'): yield pfad + ' → ' + fn, e, teil.get_payload(decode=True)

def lesen(endung, roh):
    if endung == 'pdf': return aus_pdf(roh)
    if endung == 'png': return aus_png(roh)
    return aus_html(roh.decode('utf-8', 'replace'))

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    ordner = sys.argv[1]; ziel = sys.argv[2] if len(sys.argv) > 2 else ordner
    T = {k: [] for k in ('zertifikate', 'sektoren', 'lektionen', 'runden', 'themen')}
    gesehen, probleme = set(), []
    for pfad, endung, roh in dateien(ordner):
        try: d, status = lesen(endung, roh)
        except Exception as e: probleme.append((pfad, 'nicht lesbar: %s' % e)); continue
        if not d or d.get('format') != FORMAT: probleme.append((pfad, status)); continue
        if d.get('version', 1) == 1: d = v1_zu_v2(d)
        elif d.get('version', 0) > 2: status += ' (neuere Formatversion %s)' % d['version']
        schluessel = kanon(d)
        if schluessel in gesehen: continue
        gesehen.add(schluessel); nr = len(T['zertifikate']) + 1
        s, a, z, name = d.get('summen', {}), d.get('aktivMin', {}), d.get('zeitraum', {}), d.get('name', '')
        T['zertifikate'].append({'nr': nr, 'datei': os.path.relpath(pfad.split(' → ')[0], ordner), 'pruefung': status, 'name': name,
            'von': z.get('von', ''), 'bis': z.get('bis', ''), 'aktiv_min': a.get('gesamt', ''), 'lesen_min': a.get('lesen', ''), 'ueben_min': a.get('ueben', ''), 'spiel_min': a.get('spiel', ''),
            'sektoren': s.get('sektoren', ''), 'runden': s.get('runden', ''), 'aufgaben': s.get('aufgaben', ''), 'bearbeitet': s.get('bearbeitet', ''), 'richtig': s.get('richtig', ''),
            'quote_prozent': s.get('quoteProzent', ''), 'punkte': s.get('punkte', ''), 'beste_serie': s.get('besteSerie', ''), 'rang': s.get('rang', ''),
            'pruefcode': d.get('pruefcode', ''), 'erstellt': d.get('erstellt', ''), 'formatversion': d.get('version', '')})
        for sek in d.get('sektoren', []):
            ss, sa, basis = sek.get('summen', {}), sek.get('aktivMin', {}), {'nr': nr, 'name': name, 'sektor': sek.get('id', '')}
            T['sektoren'].append(dict(basis, sektor_titel=sek.get('titel', ''), quadrant=sek.get('quadrant', ''), stufe=sek.get('stufe', ''),
                aktiv_min=sa.get('gesamt', ''), lesen_min=sa.get('lesen', ''), ueben_min=sa.get('ueben', ''), runden=ss.get('runden', ''), aufgaben=ss.get('aufgaben', ''),
                bearbeitet=ss.get('bearbeitet', ''), richtig=ss.get('richtig', ''), quote_prozent=ss.get('quoteProzent', ''), punkte=ss.get('punkte', ''), rang=ss.get('rang', '')))
            for l in sek.get('lektionen', []):
                T['lektionen'].append(dict(basis, lektion_id=l.get('id', ''), lektion=l.get('titel', ''), lesen_min=l.get('lesenMin', ''), mini_check=l.get('miniCheck') or ''))
            for r in sek.get('runden', []):
                T['runden'].append(dict(basis, **{k: ('' if r.get(k) is None else r.get(k)) for k in ('start', 'modus', 'detail', 'richtig', 'bearbeitet', 'aufgaben', 'punkte', 'dauerMin', 'abgebrochen', 'ohneZeitdruck', 'bestanden')}))
            for t in sek.get('themen', []):
                T['themen'].append(dict(basis, thema_id=t.get('id', ''), thema=t.get('name', ''), richtig=t.get('richtig', ''), aufgaben=t.get('aufgaben', '')))
    os.makedirs(ziel, exist_ok=True)
    for name, zeilen in T.items():
        with open(os.path.join(ziel, name + '.csv'), 'w', newline='', encoding='utf-8-sig') as f:   # utf-8-sig: Excel erkennt Umlaute
            if zeilen:
                w = csv.DictWriter(f, fieldnames=list(zeilen[0].keys()), delimiter=';'); w.writeheader(); w.writerows(zeilen)
    print('%d Zertifikate gelesen → %s' % (len(T['zertifikate']), os.path.abspath(ziel)))
    for z in T['zertifikate']:
        if z['pruefung'] not in ('unverändert', 'Bild (nicht prüfbar)'): print('  Achtung: %s – %s' % (z['datei'], z['pruefung']))
    for p, grund in probleme: print('  übersprungen: %s (%s)' % (p, grund))

if __name__ == '__main__':
    main()
