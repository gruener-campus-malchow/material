

### Zugang zum Roboter/PI
```
ssh pi@infectionbot.berlin.gcm.schule
```
passwort: ***


Dateiübertragung:
```
scp /pfad/zur/datei pi@infectionbot.berlin.gcm.schule /pfad/zum/ziel
```
### Funktionsweise (Idee)
Automatische Desinfektion von Ringermatten
Vorgang:
1. Erkundung der Mattenfläche
    - siehe [Simulation](https://gcm.schule/material/2027/informatik/gk13/exploreSquare)
2. Route planen und abfahren (mit Infektionsmittel)

### Pinout

Ultraschallsensoren:

|Sensor|Trigger|Echo
|------|-------|-----|
|1|GPIO17|GPIO27|
|2|GPIO22|GPIO10|
|3|GPIO09|GPIO11|
|4|GPIO05|GPIO06|

Infrarotsensoren:

|Sensor|GPIO|
|-----|----|
|rechts vorne|23|
|rechts hinten|24|
|vorne links|25|
|hinten links|8|

Power:

5V (1.): Ultraschallsensoren
5V (2.): IR-Sensoren
GND (2. rechts): IR-Sensoren
GND (4. rechts): Ultraschallsensoren
GND (5. rechts): IR-Sensoren

### Kommunikation mit dem Roboter

#### Serial Interface
- port: "/dev/ttyS0"
- baudrate: 115200)
```python
ser = serial.Serial("/dev/ttyS0", baudrate=115200, dsrdtr=None)
ser.setRTS(False)
ser.setDTR(False)
```
#### Kommandos per JSON-String
- müssen innerhalb 3s gesendet/erneuert werden, sonst hört er auf (z.B. beim Fahren)
- "T" gibt Kommandotyp an, siehe Dokumentation
```python
interval = 1
t = 10
command = "{'T': 1, 'L':0.1, 'R':0.1}".encode()
t0 = time.time()
while time.time() - t0 < t:
    ser.write(command + b'\n')
    time.sleep(interval)
```
#### Daten auslesen
- T: 126 senden, anschließend Serial Port auslesen
```python
ser.readline().decode("utf-8")
```

