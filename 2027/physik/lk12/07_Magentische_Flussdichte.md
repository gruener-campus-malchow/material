## Magnetische Flussdichte

$$
B = { {F} \over {I \cdot l}} \Leftrightarrow B = { {F} \over {q \cdot v}}
$$

![foo](https://upload.wikimedia.org/wikipedia/commons/f/fd/Lorentzkraft_v2.svg)

**Skizze im Hefter!**

---

## Magnetische Flussdichte 

>Mathe in Q3: Eigentlich **Kreuzprodukt**

Wenn die Winkel B zu I nicht rechtwinklig sind:

$$
F =  B \cdot I \cdot l \cdot \sin{\alpha}
$$

bzw.

$$
\vec{F} =  l ( \vec{I} \times \vec{B} )
$$

---

## Magnetische Flussdichte

$$
B = {\mu}_0 {\mu}_r H
$$

## Magnetische Feldstärke

$$
H =  {{1} \over {{\mu}_0 {\mu}_r}} \cdot B
$$

- magnetische Feldkonstante ist Proportionalitätsfaktor
- Permeabilitätszahl ist Materialkonstante

---

### Übung 1: Magnetische Flussdichte

Ein gerader Leiter der Länge \\( l = 5\\,\\text{cm} \\) liegt senkrecht zu den Feldlinien eines Hufeisenmagneten. Durch den Leiter fließt ein Strom von \\( I = 2\\,\\text{A} \\). Mit einer Waage wird eine Kraft von \\( F = 4\\,\\text{mN} \\) auf den Leiter gemessen.

1. Fertige eine Skizze an. Trage die Richtungen von \\( \\vec{B} \\), \\( \\vec{I} \\) und \\( \\vec{F} \\) ein.
1. Berechne die magnetische Flussdichte \\( B \\).
1. Wie ändert sich die Kraft, wenn die Stromstärke verdoppelt wird?

---

<details>
<summary>Lösung anzeigen</summary>

1. keine Lösung nötig
1. \\( B = \\frac{F}{I \\cdot l} = \\frac{0{,}004\\,\\text{N}}{2\\,\\text{A} \\cdot 0{,}05\\,\\text{m}} = 0{,}04\\,\\text{T} = 40\\,\\text{mT} \\)

1. \\( F \\sim I \\), also verdoppelt sich die Kraft auf \\( 8\\,\\text{mN} \\).

</details>

---

### Übung 2: Leiter schräg im Magnetfeld

Ein Leiter der Länge \\( l = 20\\,\\text{cm} \\) mit \\( I = 3\\,\\text{A} \\) befindet sich in einem homogenen Magnetfeld mit \\( B = 0{,}25\\,\\text{T} \\). Der Winkel zwischen Leiter und Feldlinien beträgt \\( \\alpha = 30^\\circ \\).

1. Berechne den Betrag der Kraft \\( F \\) auf den Leiter.
2. Bei welchem Winkel ist die Kraft maximal, bei welchem null? Begründe.
3. Der Strom fließt in \\( x \\)-Richtung, das Feld zeigt in \\( y \\)-Richtung. Bestimme mit \\( \\vec{F} = l(\\vec{I} \\times \\vec{B}) \\) die Richtung der Kraft.

---

<details>
<summary>Lösung anzeigen</summary>

1. \\( F = 0{,}25\\,\\text{T} \\cdot 3\\,\\text{A} \\cdot 0{,}2\\,\\text{m} \\cdot \\sin 30^\\circ = 0{,}075\\,\\text{N} = 75\\,\\text{mN} \\)
1. Die Kraft ist maximal bei \\( 90^\\circ \\) (\\( \\sin 90^\\circ = 1 \\)) und null bei \\( 0^\\circ \\) bzw. \\( 180^\\circ \\) (Leiter parallel zum Feld).
1. nächste Seite

</details>

---

#### Lösung 3.

Strom und Feld werden als Vektoren geschrieben. Der Strom zeigt nur in \\( x \\)-Richtung, das Feld nur in \\( y \\)-Richtung:

\\( \\vec{I} = \\begin{pmatrix} I \\\\ 0 \\\\ 0 \\end{pmatrix}, \\quad \\vec{B} = \\begin{pmatrix} 0 \\\\ B \\\\ 0 \\end{pmatrix} \\)

---

Das Kreuzprodukt wird komponentenweise berechnet:

\\( \\vec{I} \\times \\vec{B} = \\begin{pmatrix} I_y B_z - I_z B_y \\\\ I_z B_x - I_x B_z \\\\ I_x B_y - I_y B_x \\end{pmatrix} \\)

\\( \\vec{I} \\times \\vec{B} = \\begin{pmatrix} 0 \\cdot 0 - 0 \\cdot B \\\\ 0 \\cdot 0 - I \\cdot 0 \\\\ I \\cdot B - 0 \\cdot 0 \\end{pmatrix} = \\begin{pmatrix} 0 \\\\ 0 \\\\ I \\cdot B \\end{pmatrix} \\)

---

Damit ist die Kraft:

\\( \\vec{F} = l \\cdot \\begin{pmatrix} 0 \\\\ 0 \\\\ I \\cdot B \\end{pmatrix} = \\begin{pmatrix} 0 \\\\ 0 \\\\ l \\cdot I \\cdot B \\end{pmatrix} \\)

Nur die \\( z \\)-Komponente ist ungleich null, und sie ist positiv. Die Kraft wirkt also in \\( +z \\)-Richtung, senkrecht zu Strom und Feld.

---

Mit den Werten der Aufgabe: \\( F_z = 0{,}2\\,\\text{m} \\cdot 3\\,\\text{A} \\cdot 0{,}25\\,\\text{T} = 0{,}15\\,\\text{N} \\). Das ist die Höchstkraft aus b), denn hier stehen \\( \\vec{I} \\) und \\( \\vec{B} \\) senkrecht zueinander (\\( \\sin 90^\\circ = 1 \\)).

Kontrolle mit der Drei-Finger-Regel der **rechten Hand**: Der Daumen zeigt in Stromrichtung (\\( x \\)) (technisch), der Zeigefinger in Feldrichtung (\\( y \\)). Der Mittelfinger zeigt dann in Kraftrichtung (\\( +z \\)).

---


### Übung 3: Magnetische Feldstärke

In einer langen Spule herrscht die magnetische Feldstärke \\( H = 800\\,\\frac{\\text{A}}{\\text{m}} \\).
\\( \\left( \\mu_0 = 4\\pi \\cdot 10^{-7}\\,\\frac{\\text{Vs}}{\\text{Am}} \\right) \\)

1. Berechne die Flussdichte \\( B \\) in der luftgefüllten Spule (\\( \\mu_r \\approx 1 \\)).
2. Nun wird ein Eisenkern mit \\( \\mu_r = 500 \\) eingeschoben. Berechne \\( B \\) erneut.
3. Im Feld aus 2.) liegt ein Leiter (\\( l = 10\\,\\text{cm} \\), \\( I = 5\\,\\text{A} \\)) senkrecht zu den Feldlinien. Berechne die Kraft auf den Leiter.

---

<details>
<summary>Lösung anzeigen</summary>

1. \\( B = \\mu_0 \\cdot H = 4\\pi \\cdot 10^{-7} \\cdot 800\\,\\text{T} \\approx 1{,}0 \\cdot 10^{-3}\\,\\text{T} = 1{,}0\\,\\text{mT} \\)
1. \\( B = \\mu_0 \\mu_r H \\approx 500 \\cdot 1{,}0\\,\\text{mT} \\approx 0{,}50\\,\\text{T} \\)
1. \\( F = B \\cdot I \\cdot l = 0{,}50\\,\\text{T} \\cdot 5\\,\\text{A} \\cdot 0{,}1\\,\\text{m} \\approx 0{,}25\\,\\text{N} \\)

</details>

---

## Magnetische Flussdichte – typische Anwendungen

Sortiert von schwachen zu starken Feldern. Die Werte sind typische, gerundete Größenordnungen.

| Magnetische Flussdichte B | Größenordnung | Anwendung / Beispiel | Bereich |
|---|---|---|---|
| ca. 100 fT – 1 pT | 10⁻¹³ – 10⁻¹² T | Magnetfelder des Gehirns (MEG-Messung) | Medizinische Forschung |
| ca. 100 pT | 10⁻¹⁰ T | Magnetfeld des Herzens | Medizinische Forschung |
| ca. 48 µT | 10⁻⁵ T | Erdmagnetfeld in Deutschland (Kompass) | Natur / Alltag |
| ca. 1 – 100 µT | 10⁻⁶ – 10⁻⁴ T | Fahrgastraum in Straßenbahn, S-Bahn und ICE | Öffentlicher Nahverkehr |
| 100 µT | 10⁻⁴ T | Grenzwert für 50-Hz-Stromleitungen (26. BImSchV) | Alltag / Recht |
| 300 µT | 3 · 10⁻⁴ T | Grenzwert für Bahnstrom (16,7 Hz) | Öffentlicher Nahverkehr |
| bis ca. 2 mT | 10⁻³ T | Föhn, direkt am Gehäuse | Haushalt |
| ca. 1 – 10 mT | 10⁻³ – 10⁻² T | Kühlschrankmagnet | Haushalt |
| ca. 0,5 – 1 T | 10⁻¹ – 10⁰ T | Tragmagnete einer Magnetschwebebahn (z. B. Transrapid in Shanghai) | Öffentlicher Nahverkehr |
| ca. 0,8 – 1,5 T | 10⁰ T | Fahrmotoren von U-Bahn und Tram, Lautsprecher, Neodym-Magnet | Verkehr / Technik |
| ca. 1 T | 10⁰ T | Lasthebemagnet am Schrottplatz | Industrie |
| 1,5 – 3 T | 10⁰ T | MRT im Krankenhaus | Medizin |
| ca. 3 T | 10⁰ T | Fusionsanlage Wendelstein 7-X (Greifswald) | Forschung |
| ca. 5 T | 10⁰ T | Supraleitende Magnete der japanischen Magnetbahn SCMaglev | Öffentlicher Nahverkehr (Hochgeschwindigkeit) |
| 7 – 11,7 T | 10¹ T | MRT für die Forschung (Iseult in Frankreich: 11,7 T) | Medizinische Forschung |
| 8,3 T | 10¹ T | Ablenkmagnete im Teilchenbeschleuniger LHC (CERN) | Forschung |
| bis 11,8 T | 10¹ T | Feldspulen des Fusionsreaktors ITER | Forschung |
| **ca. 10 – 50 T, nur für Millisekunden** | **10¹ T** | **Railgun (Schienenkanone)** | **Militär / Forschung** |
| bis 28,2 T | 10¹ T | NMR-Spektrometer für die Untersuchung von Molekülen | Chemie / Biologie |
| 35,1 T | 10¹ T | Rekord für einen vollständig supraleitenden Magneten (China) | Forschung |
| 45,22 T | 10¹ T | Rekord für ein dauerhaftes Magnetfeld (Hybridmagnet in Hefei, 2022) | Forschung |
| ca. 100 T | 10² T | Gepulste Magnete, die dabei nicht zerstört werden (USA) | Forschung |
| ca. 1200 T | 10³ T | Kurzer Puls, bei dem die Spule zerstört wird (Tokio) | Forschung |
| 10⁸ – 10¹¹ T | 10⁸ – 10¹¹ T | Neutronensterne und Magnetare | Astrophysik |

### Was ist eine Railgun?

Eine Railgun besteht aus zwei parallelen Metallschienen. Zwischen ihnen liegt ein leitendes Geschoss. Durch Schienen und Geschoss fließt kurz ein riesiger Strom von mehreren Millionen Ampere. Dieser Strom erzeugt ein starkes Magnetfeld. Die Lorentzkraft

**F = I · l · B**

drückt das Geschoss dann ohne Schießpulver auf mehrere Kilometer pro Sekunde. Der Wert für B in der Tabelle ist eine grobe Schätzung. Er hängt stark vom Aufbau ab und gilt nur für die Millisekunden, in denen der Strom fließt.

### Umrechnung

1 T = 1000 mT = 1 000 000 µT.

