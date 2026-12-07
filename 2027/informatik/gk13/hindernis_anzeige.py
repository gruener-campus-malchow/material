from gpiozero import DistanceSensor
from time import sleep
import curses
from curses import textpad

# Sensoren: vorne, rechts, hinten, links
sensor1 = DistanceSensor(echo=27, trigger=17)  # vorne
sensor2 = DistanceSensor(echo=10, trigger=22)  # rechts
sensor3 = DistanceSensor(echo=11, trigger=9)   # hinten
sensor4 = DistanceSensor(echo=6, trigger=5)    # links

distance = 20  # Grenzwert in cm

# Größe des Rechtecks (halbe Breite / halbe Höhe)
HALB_B = 5
HALB_H = 2

TEXT = "Hindernis"


def hindernis(sensor):
    # sensor.distance liefert Meter, *100 für cm
    return sensor.distance * 100 < distance


def schreibe(stdscr, y, x, text, attr=0):
    # Fehler ignorieren, falls das Terminal zu klein ist
    try:
        stdscr.addstr(y, x, text, attr)
    except curses.error:
        pass


stdscr = curses.initscr()
curses.noecho()
curses.cbreak()
try:
    curses.curs_set(0)  # Cursor ausblenden
except curses.error:
    pass

rot = 0
if curses.has_colors():
    curses.start_color()
    curses.init_pair(1, curses.COLOR_RED, curses.COLOR_BLACK)
    rot = curses.color_pair(1) | curses.A_BOLD

try:
    while True:
        vorne = hindernis(sensor1)
        rechts = hindernis(sensor2)
        hinten = hindernis(sensor3)
        links = hindernis(sensor4)

        # Mitte bei jedem Durchlauf neu berechnen (falls Fenstergröße sich ändert)
        h, w = stdscr.getmaxyx()
        cy, cx = h // 2, w // 2

        oben = cy - HALB_H
        unten = cy + HALB_H
        li = cx - HALB_B
        re = cx + HALB_B

        stdscr.erase()

        # Rechteck in der Mitte
        try:
            textpad.rectangle(stdscr, oben, li, unten, re)
        except curses.error:
            pass

        # vorne: über dem Rechteck
        if vorne:
            schreibe(stdscr, oben - 2, cx - len(TEXT) // 2, TEXT, rot)
        # hinten: unter dem Rechteck
        if hinten:
            schreibe(stdscr, unten + 2, cx - len(TEXT) // 2, TEXT, rot)
        # links: links neben dem Rechteck
        if links:
            schreibe(stdscr, cy, li - 2 - len(TEXT), TEXT, rot)
        # rechts: rechts neben dem Rechteck
        if rechts:
            schreibe(stdscr, cy, re + 2, TEXT, rot)

        schreibe(stdscr, h - 1, 0, "Beenden mit Strg+C")
        stdscr.refresh()

        sleep(0.2)
except KeyboardInterrupt:
    pass
finally:
    curses.nocbreak()
    curses.echo()
    curses.endwin()
    print("goodbye")
