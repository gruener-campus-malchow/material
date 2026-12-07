"""Browser-Test der Trainingskonsole (Playwright).
Aufruf: python3 werkzeuge/browsertest.py [URL]   – Standard: die lokale index.html"""
import sys, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'index.html'))
SHOTS = os.environ.get('SHOTS')

def answer(pg, wrong=False):
    t = pg.evaluate('G.qs[G.i].t')
    if t in ('mc', 'tf'):
        k = pg.evaluate('G.qs[G.i].k')
        pg.click(f'#qBody .opt[data-ai="{k}"]' if not wrong else f'#qBody .opt:not([data-ai="{k}"]) >> nth=0')
    elif t == 'line':
        k = pg.evaluate('G.qs[G.i].k[0]'); n = pg.evaluate('G.qs[G.i].code.split("\\n").length')
        pg.click(f'#qCode .ln >> nth={k if not wrong else (k + 1) % n}')
    elif t in ('order', 'puzzle'):
        n = pg.evaluate('G.qs[G.i].a.length')
        for j in (range(n) if not wrong else reversed(range(n))): pg.click(f'#orderOpts .opt[data-ai="{j}"]')
        pg.click('#btnConfirm')
    elif t == 'bug':
        k = pg.evaluate('G.qs[G.i].k[0]'); n = pg.evaluate('G.qs[G.i].code.split("\\n").length')
        pg.click(f'#qCode .ln >> nth={k if not wrong else (k + 1) % n}'); pg.click('#qBody .opt[data-ai="0"]')
    elif t == 'text':
        if wrong: pg.click('#btnDunno')
        else:
            pg.fill('#txtAns', 'Das ist meine ausführliche Antwort in ganzen Sätzen zum Thema.'); pg.click('#btnReveal')
            for cb in pg.query_selector_all('#txtEval input'): cb.check()
            pg.click('#btnRate')
    return t

def play(pg, wrong=False):
    n = 0
    while not pg.evaluate("document.getElementById('scrEnd').classList.contains('on')"):
        answer(pg, wrong); pg.click('#btnNext'); pg.wait_for_timeout(30); n += 1
    return n

with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    pg = b.new_page(viewport={'width': 1280, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1500)
    print('Start:', pg.text_content('#homeInfo'), '| Hinweise:', pg.text_content('#homeWarn') or '–')
    if SHOTS: pg.screenshot(path=SHOTS + '/1_home.png')
    for qi in range(pg.evaluate('Konsole.quadranten.length')):
        pg.click(f'.qcard >> nth={qi}'); pg.wait_for_timeout(150)
        for si in range(len(pg.query_selector_all('#sekList .lcard'))):
            pg.click(f'.qcard >> nth={qi}'); pg.click(f'#sekList .lcard >> nth={si}'); pg.wait_for_timeout(200)
            sid = pg.evaluate('S.id')
            pg.click('[data-mode=training]'); pg.click('#btnStart'); n = play(pg)
            ok = pg.evaluate('G.players[0].right')
            e0 = pg.evaluate('AST.s.energie')
            pg.click('#btnMenu'); pg.click('[data-mode=einsatz]'); pg.click('#btnStart'); play(pg)
            print(f'Sektor {sid}: Mission {n} Aufgaben, {ok} richtig · Einsatz-Energie +{pg.evaluate("AST.s.energie") - e0}')
            pg.click('#btnMenu')
            # Lektionen: jede öffnen, erste Lektion mit Mini-Check
            pg.click('#btnArchiv'); nl = len(pg.query_selector_all('#archivList .lcard'))
            for li in range(nl):
                pg.click(f'#archivList .lcard >> nth={li}'); pg.wait_for_timeout(120)
                if SHOTS and li < 2: pg.screenshot(path=f'{SHOTS}/2_{sid}_lektion{li+1}.png', full_page=True)
                pg.click('#lesBack')
            pg.click('#archivList .lcard >> nth=0'); pg.click('#lesCheck'); play(pg)
            print(f'  {nl} Lektionen geöffnet · Mini-Check: {pg.text_content("#endMsg")[:30]}')
            pg.click('#btnMenu'); pg.click('#lesBack'); pg.click('#arBack'); pg.click('#btnHome'); pg.wait_for_timeout(150)
    # Duell im ersten Sektor
    pg.click('#homeLast'); pg.click('[data-mode=duell]'); pg.click('#btnStart'); play(pg)
    print('Duell:', pg.text_content('#endRank'))
    # Direktlink
    sid = [k for k in pg.evaluate("Object.keys(Konsole.sektoren)") if k != pg.evaluate("S.id")][0]
    pg.goto(URL.split('#')[0] + '#' + sid); pg.wait_for_timeout(1500)
    print('Direktlink #' + sid + ' →', pg.text_content('#briefHead'), '| sichtbar:', pg.is_visible('#scrStart'))
    m = b.new_page(viewport={'width': 390, 'height': 844}); m.on('pageerror', lambda e: errs.append(str(e)))
    m.goto(URL.split('#')[0] + '#' + sid); m.wait_for_timeout(1500); m.click('#btnStart'); m.wait_for_timeout(200)
    if SHOTS: m.screenshot(path=SHOTS + '/3_mobil_aufgabe.png', full_page=True)
    print('Handy-Breite:', m.evaluate('document.documentElement.scrollWidth'))
    print('Fehler:', errs or 'keine')
    b.close()
