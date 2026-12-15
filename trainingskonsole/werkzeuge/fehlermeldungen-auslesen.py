#!/usr/bin/env python3
"""
FEHLERMELDUNGEN AUSLESEN
Liest alle Fehlermeldungen der LernKonsole aus einem Ordner (auch Unterordner):
  - einzelne Meldungen  fehler_*.json
  - Sammeldateien       fehlermeldungen_*.json (Knopf „Alle Meldungen herunterladen“)
  - gespeicherte Mails  *.eml, *.txt, *.mbox (Block zwischen BEGIN/END LERNKONSOLE-FEHLER)
Doppelte Meldungen (gleiche meldungId) werden nur einmal gezählt.

Aufruf:  python3 werkzeuge/fehlermeldungen-auslesen.py ORDNER [-o AUSGABEORDNER]
Ergebnis im Ausgabeordner (Standard: ORDNER):
  fehlermeldungen.csv        eine Zeile je Meldung (Excel/LibreOffice, Trennzeichen ;)
  fehlermeldungen.md         nach Aufgabe gruppiert, zum Lesen und zum Übergeben an Claude
  fehlermeldungen-gesamt.json alle Meldungen in einer Datei
"""
import argparse, csv, email, email.policy, json, os, re, sys
from collections import OrderedDict

START, ENDE = '-----BEGIN LERNKONSOLE-FEHLER-----', '-----END LERNKONSOLE-FEHLER-----'
BLOCK = re.compile(re.escape(START) + r'\s*(.*?)\s*' + re.escape(ENDE), re.S)


def ist_meldung(o):
    return isinstance(o, dict) and o.get('format') == 'lernkonsole-fehler'


def aus_json(text):
    o = json.loads(text)
    if ist_meldung(o):
        return [o]
    if isinstance(o, dict) and o.get('format') == 'lernkonsole-fehlerliste':
        return [m for m in o.get('meldungen', []) if ist_meldung(m)]
    if isinstance(o, list):
        return [m for m in o if ist_meldung(m)]
    return []


def texte_aus_mail(roh):
    """Alle Textteile einer Mail, dekodiert (quoted-printable, base64)."""
    try:
        msg = email.message_from_bytes(roh, policy=email.policy.default)
    except Exception:
        return [roh.decode('utf-8', 'replace')]
    teile = []
    for teil in msg.walk():
        if teil.get_content_maintype() == 'text' or (teil.get_filename() or '').endswith('.json'):
            try:
                inhalt = teil.get_content()
            except Exception:
                inhalt = (teil.get_payload(decode=True) or b'').decode('utf-8', 'replace')
            teile.append(inhalt if isinstance(inhalt, str) else inhalt.decode('utf-8', 'replace'))
    return teile or [roh.decode('utf-8', 'replace')]


def aus_text(text):
    out = []
    for m in BLOCK.finditer(text):
        roh = re.sub(r'<[^>]+>', '', m.group(1))          # HTML-Mails
        roh = re.sub(r'=\r?\n', '', roh).replace('&quot;', '"').replace('&amp;', '&')
        try:
            out += aus_json(roh.strip())
        except ValueError:
            # Zeilenumbrüche, die Mailprogramme einfügen, entfernen und erneut versuchen
            try:
                out += aus_json(re.sub(r'\s*\n\s*', ' ', roh.strip()))
            except ValueError:
                print('  Warnung: beschädigter Block übersprungen', file=sys.stderr)
    return out


def lesen(ordner):
    meldungen, dateien = OrderedDict(), 0
    for wurzel, _, namen in os.walk(ordner):
        for n in sorted(namen):
            pfad = os.path.join(wurzel, n)
            endung = n.lower().rsplit('.', 1)[-1]
            if endung not in ('json', 'eml', 'txt', 'mbox', 'msg'):
                continue
            if n.startswith('fehlermeldungen-gesamt'):
                continue
            roh = open(pfad, 'rb').read()
            try:
                if endung == 'json':
                    gef = aus_json(roh.decode('utf-8-sig'))
                else:
                    gef = []
                    for t in texte_aus_mail(roh):
                        gef += aus_text(t)
            except Exception as e:
                print('  Warnung: %s nicht lesbar (%s)' % (pfad, e), file=sys.stderr)
                continue
            if gef:
                dateien += 1
            for m in gef:
                m.setdefault('_datei', os.path.relpath(pfad, ordner))
                meldungen.setdefault(m.get('meldungId') or json.dumps(m, sort_keys=True), m)
    return list(meldungen.values()), dateien


def quelle(q):
    if not q:
        return ''
    t = {'HT': 'Haupttermin', 'NT': 'Nachschreibtermin', 'Pool': 'Aufgabenpool'}
    return ' · '.join(str(x) for x in [q.get('jahr'), q.get('kurs'), t.get(q.get('termin'), q.get('termin')), q.get('dokument'),
                                        ('Aufgabe %s' % q['aufgabe']) if q.get('aufgabe') else '', ('S. %s' % q['seite']) if q.get('seite') else ''] if x)


def main():
    ap = argparse.ArgumentParser(description='Fehlermeldungen der LernKonsole auslesen')
    ap.add_argument('ordner')
    ap.add_argument('-o', '--ausgabe')
    a = ap.parse_args()
    ziel = a.ausgabe or a.ordner
    os.makedirs(ziel, exist_ok=True)
    ms, n_dateien = lesen(a.ordner)
    ms.sort(key=lambda m: (m.get('schluessel', ''), m.get('zeit', '')))

    with open(os.path.join(ziel, 'fehlermeldungen.csv'), 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f, delimiter=';')
        w.writerow(['Zeit', 'Schlüssel', 'Quadrant', 'Sektor', 'Sektor-Version', 'Paket', 'Aufgaben-ID', 'Rev', 'Typ', 'Thema', 'Quelle', 'Art', 'Beschreibung', 'Name', 'Ort', 'Konsole', 'Aufgabentext', 'Meldungs-ID', 'Datei'])
        for m in ms:
            s, au, pk = m.get('sektor') or {}, m.get('aufgabe') or {}, m.get('paket') or {}
            w.writerow([m.get('zeit', ''), m.get('schluessel', ''), m.get('quadrant', ''), s.get('id', ''), s.get('version', ''),
                        (pk.get('id', '') + ' ' + pk.get('version', '')).strip(), au.get('id', ''), au.get('rev', ''), au.get('typ', ''), au.get('thema', ''),
                        quelle(au.get('quelle')), m.get('kategorie', ''), m.get('beschreibung', ''), m.get('name', ''), m.get('ort', ''), m.get('konsole', ''),
                        au.get('text', ''), m.get('meldungId', ''), m.get('_datei', '')])

    gruppen = OrderedDict()
    for m in ms:
        gruppen.setdefault(m.get('schluessel', '?'), []).append(m)
    with open(os.path.join(ziel, 'fehlermeldungen.md'), 'w', encoding='utf-8') as f:
        f.write('# Fehlermeldungen LernKonsole\n\n%d Meldungen zu %d Aufgaben aus %d Dateien.\n\n' % (len(ms), len(gruppen), n_dateien))
        for k, liste in gruppen.items():
            m0 = liste[0]
            s, au = m0.get('sektor') or {}, m0.get('aufgabe') or {}
            f.write('## `%s`\n\n' % k)
            f.write('- Sektor: %s (Version %s%s)\n' % (s.get('titel', ''), s.get('version', '') or '–', ', Datei ' + s['datei'] if s.get('datei') else ''))
            f.write('- Aufgabe: Typ %s, Thema %s, rev %s, Index %s\n' % (au.get('typ', ''), au.get('thema', ''), au.get('rev', 0), au.get('index', '')))
            if au.get('quelle'):
                f.write('- Quelle: %s\n' % quelle(au['quelle']))
            f.write('- Text: %s\n\n' % au.get('text', '').replace('\n', ' '))
            for m in liste:
                f.write('> **%s** · %s%s  \n> %s\n\n' % (m.get('kategorie', ''), m.get('zeit', '')[:16].replace('T', ' '), (' · ' + m['name']) if m.get('name') else '',
                                                    m.get('beschreibung', '').replace('\n', '  \n> ')))

    with open(os.path.join(ziel, 'fehlermeldungen-gesamt.json'), 'w', encoding='utf-8') as f:
        json.dump({'format': 'lernkonsole-fehlerliste', 'formatVersion': 1, 'meldungen': ms}, f, ensure_ascii=False, indent=1)
    print('%d Meldungen zu %d Aufgaben aus %d Dateien -> %s' % (len(ms), len(gruppen), n_dateien, ziel))


if __name__ == '__main__':
    main()
