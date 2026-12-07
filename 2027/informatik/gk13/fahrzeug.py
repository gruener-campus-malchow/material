"""
Steuerung des Roboters über die serielle Schnittstelle.

Benutzung von außen:

    import fahrzeug

    fahrzeug.forward(0.5)     # vorwärts mit halber Geschwindigkeit
    fahrzeug.turn(-90)        # 90° nach links drehen
    fahrzeug.backward(0.3)    # rückwärts
    fahrzeug.stop()           # anhalten
    fahrzeug.beenden()        # Verbindung schließen

Der Roboter hält von selbst an, wenn er länger als 3 s keinen Befehl bekommt.
Deshalb schickt ein Hintergrund-Thread den aktuellen Befehl regelmäßig erneut.
"""

import serial
import threading
import time

# ---------------------------------------------------------------------------
# Einstellungen
# ---------------------------------------------------------------------------

PORT = "/dev/ttyS0"
BAUDRATE = 115200

MAX_GESCHWINDIGKEIT = 0.2    # Wert für L/R bei speed = 1
INTERVALL = 1                # Sekunden zwischen Wiederholungen, muss unter 3 s sein

DREH_GESCHWINDIGKEIT = 0.5   # speed (0..1) beim Drehen
GRAD_PRO_SEKUNDE = 90        # muss kalibriert werden: turn(360) soll genau eine Runde sein

# ---------------------------------------------------------------------------
# Interner Zustand
# ---------------------------------------------------------------------------

_ser = serial.Serial(PORT, baudrate=BAUDRATE, dsrdtr=None)
_ser.setRTS(False)
_ser.setDTR(False)

_lock = threading.Lock()
_links = 0.0
_rechts = 0.0
_laeuft = True


def _begrenze(speed):
    """Geschwindigkeit auf 0..1 begrenzen."""
    return max(0.0, min(1.0, float(speed)))


def _sende(links, rechts):
    """Einen Fahrbefehl an den Roboter schicken."""
    befehl = f"{{'T':1,'L':{round(links, 3)},'R':{round(rechts, 3)}}}".encode()
    _ser.write(befehl + b'\n')


def _setze(links, rechts):
    """Neue Radgeschwindigkeiten merken und sofort senden."""
    global _links, _rechts
    with _lock:
        _links, _rechts = links, rechts
        _sende(_links, _rechts)


def _wiederholen():
    """Hintergrund-Thread: aktuellen Befehl regelmäßig erneut senden."""
    while _laeuft:
        time.sleep(INTERVALL)
        with _lock:
            if _laeuft and (_links != 0 or _rechts != 0):
                _sende(_links, _rechts)


_thread = threading.Thread(target=_wiederholen, daemon=True)
_thread.start()

# ---------------------------------------------------------------------------
# Öffentliche Funktionen
# ---------------------------------------------------------------------------

def forward(speed):
    """Vorwärts fahren (speed 0..1). Fährt, bis stop() aufgerufen wird."""
    v = _begrenze(speed) * MAX_GESCHWINDIGKEIT
    _setze(v, v)


def backward(speed):
    """Rückwärts fahren (speed 0..1). Fährt, bis stop() aufgerufen wird."""
    v = _begrenze(speed) * MAX_GESCHWINDIGKEIT
    _setze(-v, -v)


def turn(angle):
    """Auf der Stelle drehen. Negativ = links, positiv = rechts (in Grad).

    Blockiert, bis die Drehung fertig ist, und hält danach an.
    """
    if angle == 0:
        return
    v = DREH_GESCHWINDIGKEIT * MAX_GESCHWINDIGKEIT
    if angle < 0:
        _setze(-v, v)    # links drehen: linkes Rad zurück, rechtes vor
    else:
        _setze(v, -v)    # rechts drehen: linkes Rad vor, rechtes zurück
    time.sleep(abs(angle) / GRAD_PRO_SEKUNDE)
    stop()


def stop():
    """Anhalten."""
    _setze(0.0, 0.0)


def beenden():
    """Anhalten und serielle Verbindung schließen."""
    global _laeuft
    stop()
    with _lock:
        _laeuft = False
    _thread.join(timeout=INTERVALL + 1)
    _ser.close()


# ---------------------------------------------------------------------------
# Beispiel, wenn die Datei direkt gestartet wird
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    try:
        forward(0.5)
        time.sleep(3)
        turn(90)       # rechts
        forward(0.5)
        time.sleep(3)
        turn(-90)      # links
        backward(0.3)
        time.sleep(2)
        stop()
    except KeyboardInterrupt:
        pass
    finally:
        beenden()
        print("goodbye")
