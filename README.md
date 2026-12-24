# Sonntagsfrage

**Wahlumfragen für den iOS-Home-Bildschirm – Version 3.0**

Sonntagsfrage ist ein Skript für die iOS-App [Scriptable](https://scriptable.app/), das aktuelle Wahlumfragen für Bundestags-, Landtags- und Europawahlen übersichtlich als Widgets darstellt.

Dieses Repository ist eine eigenständige Weiterentwicklung des ursprünglichen [Sonntagsfrage-Projekts von Henning Tillmann](https://github.com/henningtillmann/sonntagsfrage).

Mit Version 3.0 wurde das Projekt technisch grundlegend modernisiert. Im Mittelpunkt stehen eine zuverlässige Datenverarbeitung, eine breitere Datengrundlage, eine nachvollziehbare statistische Methodik sowie langfristige Wartbarkeit.

## Funktionen

- Aktuelle Bundestags- und Landtagsumfragen
- Unterstützung von Europawahlumfragen
- Gewichteter Bundestagswahltrend
- Automatische Berücksichtigung mehrerer Datenquellen
- Erkennung doppelter Umfragen
- Erkennung widersprüchlicher Umfragewerte
- Vergleich mit vorherigen Umfragen
- Trendpfeile und Veränderungen in Prozentpunkten
- Unterstützung des Hell- und Dunkelmodus
- Kleine, mittlere und große Widgets
- Unterstützung weiterer Widgetgrößen und Sperrbildschirm-Widgets, abhängig von Gerät und Scriptable-Version
- Lokaler Cache und Offline-Fallback
- Anzeige des Alters einer Umfrage
- Anzeige des letzten erfolgreichen Datenabrufs
- Individuell konfigurierbare Widgetparameter
- Kein eigener Server erforderlich
- Keine integrierte Werbung oder Telemetrie

## Was ist neu in Version 3.0?

Version 3.0 stellt die erste Hauptversion dieses eigenständigen Forks dar und basiert auf Version 2.0.3 des Originalprojekts.

### Technische Modernisierung

- Überarbeitung der JavaScript-Codebasis
- Verwendung moderner JavaScript-Sprachfunktionen
- Verbesserte Validierung der eingehenden Daten
- Robuste HTTP-Fehlerbehandlung
- Netzwerk-Timeouts
- Reduzierung unnötiger Netzwerkanfragen
- Gemeinsamer lokaler Cache für mehrere Widgets
- Getrennte Datenhaltung für die unterschiedlichen Quellen
- Sicherungsdateien für den lokalen Cache
- Automatische Wiederholungsversuche bei fehlgeschlagenen Abrufen
- Sortierung der Umfragen nach Veröffentlichungsdatum
- Verbesserte Datumsberechnung
- Dynamische Behandlung neuer Parteien
- Beibehaltung der bisherigen Widgetparameter

### Überarbeitete Darstellung

- Verbesserte Ausnutzung der Widgetbreite und -höhe
- Größere und besser lesbare Prozentwerte
- Gleichmäßig ausgerichtete Spalten
- Grafische Balken statt textbasierter Balkendarstellung
- Gleichzeitige Darstellung von Trendpfeilen und numerischen Veränderungen
- Dynamische Farben für Hell- und Dunkelmodus
- Hervorhebung älterer Umfragen
- Kompakte Quellen- und Aktualitätsinformationen

## Datenquellen

Das Projekt verfolgt einen Multi-Source-Ansatz. Die Einbindung zusätzlicher Quellen dient insbesondere der Kontrolle, Ergänzung und Ausfallsicherheit.

### DAWUM

[DAWUM](https://dawum.de/) ist weiterhin die primäre Datenquelle.

Die frei zugängliche JSON-API stellt unter anderem folgende Informationen bereit:

- Veröffentlichungsdatum
- Meinungsforschungsinstitut
- Auftraggeber
- Befragungszeitraum
- Stichprobengröße
- Befragungsmethode
- Parlament
- Ermittelte Parteianteile

API: https://api.dawum.de/

Dokumentation: https://dawum.de/API/

### Wahlrecht.de

[Wahlrecht.de](https://www.wahlrecht.de/) wird als ergänzende Kontrollquelle verwendet.

Berücksichtigt werden die öffentlich zugänglichen Übersichten:

- [Bundestagsumfragen](https://www.wahlrecht.de/umfragen/)
- [Landtagsumfragen](https://www.wahlrecht.de/umfragen/landtage/)

Die Daten werden aus den veröffentlichten HTML-Tabellen extrahiert, normalisiert und mit den vorhandenen DAWUM-Daten abgeglichen.

Da Wahlrecht.de in dieser Implementierung nicht über eine dokumentierte JSON-API angebunden wird, kann die Verarbeitung bei Änderungen der Webseitenstruktur eingeschränkt sein. In diesem Fall bleibt DAWUM weiterhin nutzbar.

## Dublettenerkennung und Quellenvalidierung

Dieselbe Umfrage kann von verschiedenen Plattformen veröffentlicht werden. Mehrere Veröffentlichungen einer Umfrage stellen jedoch keine zusätzlichen unabhängigen Erhebungen dar.

Um eine künstliche Verzerrung des Mittelwerts zu verhindern, erfolgt ein automatischer Quellenabgleich.

Berücksichtigt werden insbesondere:

- Parlament
- Meinungsforschungsinstitut
- Veröffentlichungsdatum
- Parteiergebnisse
- Stichprobengröße, sofern verfügbar
- Befragungszeitraum, sofern verfügbar

Leicht abweichende Schreibweisen der Institutsnamen werden normalisiert.

Identische oder hinreichend übereinstimmende Umfragen werden nicht mehrfach berücksichtigt. Auch geringfügig unterschiedliche Veröffentlichungsdaten können bei ausreichend eindeutiger Übereinstimmung erkannt werden.

Abweichungen von bis zu 0,5 Prozentpunkten werden standardmäßig als tolerierbare Differenz behandelt, beispielsweise aufgrund unterschiedlicher Rundungen. Größere Abweichungen werden als möglicher Quellenkonflikt protokolliert.

Bei einem Quellenkonflikt:

1. Werden die betreffenden Daten nicht miteinander vermischt.
2. Bleibt DAWUM die maßgebliche Datenquelle.
3. Wird die Abweichung im Skriptprotokoll dokumentiert.
4. Wird der Konflikt im Widget gekennzeichnet.

Die tolerierte Abweichung kann in der Konfiguration angepasst werden.

## Methodik des gewichteten Wahltrends

Der bisherige einfache arithmetische Mittelwert wurde durch einen gewichteten Mittelwert ersetzt.

Ziel ist es, die aktuelle politische Stimmung unter Berücksichtigung unterschiedlicher Veröffentlichungszeitpunkte und Stichprobengrößen möglichst nachvollziehbar abzubilden.

Die Berechnung erfolgt parteiübergreifend nach denselben mathematischen Regeln.

### 1. Auswahl der Umfragen

Standardmäßig werden alle verfügbaren Bundestagsumfragen der vergangenen 14 Kalendertage berücksichtigt.

Je Meinungsforschungsinstitut wird nur die jüngste veröffentlichte Umfrage innerhalb des gewählten Zeitraums verwendet.

Dadurch soll verhindert werden, dass besonders häufig veröffentlichende Institute durch eine größere Anzahl von Umfragen ein unverhältnismäßig hohes Gewicht erhalten.

### 2. Dynamischer Betrachtungszeitraum

Der normale Betrachtungszeitraum beträgt 14 Tage.

Sind innerhalb dieses Zeitraums weniger als fünf unterschiedliche Institute vertreten, wird das Zeitfenster schrittweise erweitert.

| Einstellung | Standardwert |
|---|---:|
| Normaler Betrachtungszeitraum | 14 Tage |
| Maximaler Betrachtungszeitraum | 28 Tage |
| Angestrebte Mindestzahl an Instituten | 5 |

Wird die angestrebte Mindestzahl auch nach 28 Tagen nicht erreicht, werden die vorhandenen Umfragen verwendet und die eingeschränkte Datengrundlage entsprechend gekennzeichnet.

### 3. Zeitliche Gewichtung

Neuere Umfragen sollen für die Abbildung der aktuellen politischen Stimmung relevanter sein als ältere Umfragen.

Hierfür wird eine exponentiell abnehmende Gewichtung verwendet.

Die Standardhalbwertszeit beträgt sieben Tage.

Die zeitliche Gewichtung einer Umfrage ergibt sich aus:

$$
w_{\mathrm{Zeit},i}=0{,}5^{a_i/h}
$$

Dabei bezeichnet:

- `a` das Alter der Umfrage in Tagen
- `h` die Halbwertszeit in Tagen
- `i` die jeweilige Umfrage

Bei einer Halbwertszeit von sieben Tagen ergibt sich folgende Gewichtung:

| Alter der Umfrage | Zeitlicher Gewichtungsfaktor |
|---|---:|
| 0 Tage | 1,000 |
| 3 Tage | 0,743 |
| 7 Tage | 0,500 |
| 14 Tage | 0,250 |
| 21 Tage | 0,125 |
| 28 Tage | 0,063 |

Die Halbwertszeit ist individuell konfigurierbar.

### 4. Berücksichtigung des Befragungszeitraums

Das Veröffentlichungsdatum einer Umfrage muss nicht mit dem tatsächlichen Zeitpunkt der Meinungsbildung übereinstimmen.

Wenn ein vollständiger und plausibler Befragungszeitraum vorhanden ist, verwendet das Skript deshalb dessen zeitlichen Mittelpunkt für die Aktualitätsgewichtung.

$$
t_i=\frac{t_{\mathrm{Beginn},i}+t_{\mathrm{Ende},i}}{2}
$$

Das Alter der Erhebung ergibt sich anschließend aus der Differenz zwischen dem aktuellen Referenzdatum und diesem Mittelpunkt.

Sind keine geeigneten Informationen zum Befragungszeitraum vorhanden, wird das Veröffentlichungsdatum als Ersatz verwendet.

### 5. Gewichtung der Stichprobengröße

Größere Stichproben können unter vergleichbaren Erhebungsbedingungen dazu beitragen, die zufällige statistische Unsicherheit zu reduzieren.

Eine große Stichprobe ist allerdings nicht automatisch ein Beleg für eine bessere Umfragequalität. Unterschiedliche Befragungsmethoden, Auswahlverfahren und institutsspezifische Gewichtungen können ebenfalls Einfluss auf das Ergebnis haben.

Deshalb wird die Gewichtung der Stichprobengröße bewusst begrenzt.

$$
w_{\mathrm{Stichprobe},i}
=
\min\left(1{,}25,\max\left(0{,}8,\sqrt{\frac{n_i}{1500}}\right)\right)
$$

Dabei bezeichnet `n` die Anzahl der Befragten.

| Stichprobengröße | Gewichtungsfaktor |
|---|---:|
| 500 Personen | 0,80 |
| 1.000 Personen | 0,82 |
| 1.500 Personen | 1,00 |
| 2.000 Personen | 1,15 |
| 2.500 Personen | 1,25 |
| 5.000 Personen | 1,25 |

Durch die Begrenzung auf einen Faktor zwischen 0,8 und 1,25 wird verhindert, dass einzelne Institute allein aufgrund besonders großer Stichproben den gesamten Mittelwert dominieren.

Ist keine plausible Stichprobengröße vorhanden, wird ein neutraler Faktor von 1 verwendet.

### 6. Gesamtgewicht einer Umfrage

Die zeitliche Gewichtung und die Stichprobengewichtung werden miteinander multipliziert.

$$
w_i=w_{\mathrm{Zeit},i}\cdot w_{\mathrm{Stichprobe},i}
$$

Das so ermittelte Gesamtgewicht wird für sämtliche ausgewiesenen Parteiergebnisse der betreffenden Umfrage verwendet.

### 7. Berechnung des gewichteten Parteimittelwerts

Für jede Partei wird der gewichtete Mittelwert separat berechnet.

$$
\bar{x}_p=\frac{\sum_i w_i x_{i,p}}{\sum_i w_i}
$$

Dabei bezeichnet:

- `p` die jeweilige Partei
- `x` den ermittelten Umfragewert der Partei
- `w` das berechnete Gewicht der Umfrage

Es werden nur Umfragen berücksichtigt, in denen für die betreffende Partei tatsächlich ein Wert ausgewiesen wurde.

Eine nicht separat ausgewiesene Partei wird nicht automatisch mit null Prozent berücksichtigt. Dadurch können unterschiedliche Parteien auf einer unterschiedlichen Anzahl von Instituten basieren.

Dieser Umstand wird im Widget mit `n variiert` gekennzeichnet.

Die Summe der ermittelten Parteimittelwerte kann deshalb von 100 Prozent abweichen.

### Rechenbeispiel

Zwei Institute veröffentlichen folgende Ergebnisse für eine fiktive Partei:

| Institut | Umfragewert | Alter | Stichprobe | Gesamtgewicht |
|---|---:|---:|---:|---:|
| A | 30 % | 0 Tage | 1.500 | 1,0 |
| B | 24 % | 7 Tage | 1.500 | 0,5 |

Der ungewichtete Mittelwert beträgt 27 Prozent.

Der gewichtete Mittelwert beträgt:

$$
\frac{30\cdot1{,}0+24\cdot0{,}5}{1{,}0+0{,}5}
=28{,}0
$$

Das Ergebnis berücksichtigt die aktuellere Erhebung stärker.

Das Beispiel dient ausschließlich der Erläuterung der Berechnungsformel und stellt keine vollständige reale Mittelwertberechnung dar.

## Berechnung der Vergleichswerte

### Einzelumfragen

Einzelumfragen werden standardmäßig mit der vorhergehenden Veröffentlichung desselben Meinungsforschungsinstituts für dasselbe Parlament verglichen.

Dadurch sollen Unterschiede reduziert werden, die allein durch verschiedene Erhebungsmethoden der Institute entstehen können.

### Gewichteter Mittelwert

Für den Vergleich des aktuellen Wahltrends wird standardmäßig der unmittelbar vorhergehende, gleich lange Betrachtungszeitraum verwendet.

Dabei werden nach Möglichkeit dieselben Institute berücksichtigt.

Für jede Partei wird die Veränderung zwischen den beiden Erhebungen eines Instituts berechnet. Die einzelnen Veränderungen werden mit dem geometrischen Mittel der jeweiligen Umfragegewichte gewichtet.

$$
\Delta_p=
\frac{\sum_i \sqrt{w_{i,\mathrm{aktuell}}w_{i,\mathrm{vorher}}}
\left(x_{i,p,\mathrm{aktuell}}-x_{i,p,\mathrm{vorher}}\right)}
{\sum_i \sqrt{w_{i,\mathrm{aktuell}}w_{i,\mathrm{vorher}}}}
$$

Standardmäßig sind mindestens zwei vergleichbare Institutspaare erforderlich.

Dadurch sollen rein rechnerische Veränderungen reduziert werden, die beispielsweise durch das Hinzukommen oder den Wegfall eines bestimmten Instituts entstehen.

Die paarweise Berechnung kann dazu führen, dass die angezeigte Veränderung von der einfachen Differenz der beiden unabhängig berechneten Mittelwerte abweicht.

### Trendpfeile

| Anzeige | Bedeutung |
|---|---|
| → | Gerundet unverändert |
| ↗ | Anstieg bis 2 Prozentpunkte |
| ↘ | Rückgang bis 2 Prozentpunkte |
| ↑ | Anstieg über 2 bis 3,5 Prozentpunkte |
| ↓ | Rückgang über 2 bis 3,5 Prozentpunkte |
| ⇈ | Anstieg über 3,5 Prozentpunkte |
| ⇊ | Rückgang über 3,5 Prozentpunkte |
| – | Kein ausreichender Vergleichswert |

Zusätzlich wird die jeweilige numerische Veränderung in Prozentpunkten dargestellt.

Die Trendpfeile sind keine Aussage über statistische Signifikanz.

## Wissenschaftliche Einordnung

Die Weiterentwicklung der Mittelwertberechnung orientiert sich an grundlegenden Erkenntnissen der Wahlumfrage- und Wahlprognoseforschung.

Insbesondere werden folgende Aspekte berücksichtigt:

- Zeitliche Veränderlichkeit politischer Einstellungen
- Stichprobenunsicherheit
- Unterschiedliche Erhebungszeitpunkte
- Institutsspezifische methodische Unterschiede
- Vermeidung übermäßiger Gewichtung einzelner Institute
- Transparenz bei fehlenden oder unvollständigen Daten

Weiterführende wissenschaftliche Literatur:

- Stoetzer, L. F., Neunhoeffer, M., Gschwend, T., Munzert, S. & Sternberg, S. (2019): [Forecasting Elections in Multiparty Systems: A Bayesian Approach Combining Polls and Fundamentals](https://zweitstimme.org/research/posts/pa2019-bayesian-approach/). Political Analysis, 27(2), 255–262.
- Fritsch, M., Haupt, H. & Schnurbus, J. (2025): [Efficiency of poll-based multi-period forecasting systems for German state elections](https://doi.org/10.1016/j.ijforecast.2024.04.008). International Journal of Forecasting.

Die im Projekt verwendete Berechnung ist keine direkte Implementierung der genannten wissenschaftlichen Modelle.

Die konkreten Parameter, insbesondere die Halbwertszeit von sieben Tagen und die begrenzte Stichprobengewichtung, sind transparente Modellannahmen dieses Projekts. Eine umfassende empirische Kalibrierung anhand historischer Wahlumfragen steht noch aus.

Bewusst wird bislang auf pauschale Korrekturen einzelner Meinungsforschungsinstitute, sogenannte House-Effect-Korrekturen, verzichtet.

Der dargestellte Wahltrend dient der Beschreibung der aktuellen politischen Stimmung. Er ist keine Vorhersage eines zukünftigen Wahlergebnisses.

## Politische Haltung und Farbgestaltung

Die Farbgestaltung orientiert sich grundsätzlich an den bekannten Farben der jeweiligen Parteien.

Eine bewusste Ausnahme bleibt die AfD, die weiterhin in Braun (`#8B4513`) dargestellt wird.

Diese Farbwahl nimmt bewusst Bezug auf die historische Farbsymbolik des Nationalsozialismus und ist Ausdruck einer klaren Abgrenzung von Rechtsextremismus, völkischem Nationalismus und menschenverachtender Ideologie.

Die Haltung des Projekts ist dabei transparent und ausdrücklich gewollt.

Sie hat keinerlei Einfluss auf die Verarbeitung der Umfragedaten. Sämtliche Parteien und Meinungsforschungsinstitute werden bei der Berechnung nach denselben mathematischen Kriterien behandelt.

## Installation

### Voraussetzungen

- iPhone oder iPad
- Installierte App [Scriptable](https://apps.apple.com/de/app/scriptable/id1405459188)
- Internetverbindung für den erstmaligen Datenabruf

### Einrichtung

1. Die Datei [Sonntagsfrage.js](Sonntagsfrage.js) in diesem Repository öffnen.
2. Den vollständigen Inhalt der Datei kopieren.
3. Scriptable öffnen.
4. Über `+` ein neues Skript erstellen.
5. Den kopierten Code einfügen.
6. Das Skript unter dem Namen `Sonntagsfrage` speichern.
7. Das Skript zur erstmaligen Einrichtung einmal ausführen.
8. Auf dem Home-Bildschirm eine freie Stelle gedrückt halten.
9. Ein neues Scriptable-Widget hinzufügen.
10. Die gewünschte Widgetgröße auswählen.
11. Das Widget bearbeiten und `Sonntagsfrage` als Skript auswählen.
12. Den gewünschten Widgetparameter eintragen.

Mehrere Widgets können gleichzeitig mit unterschiedlichen Parametern verwendet werden.

## Widgetparameter

Die Nummerierung des Originalprojekts wurde aus Kompatibilitätsgründen vollständig beibehalten.

| Parameter | Parlament |
|---|---|
| leer oder `alle` | Neueste Umfrage aller Parlamente |
| `-1` | Gewichteter Bundestagswahltrend |
| `0` | Bundestag |
| `1` | Baden-Württemberg |
| `2` | Bayern |
| `3` | Berlin |
| `4` | Brandenburg |
| `5` | Bremen |
| `6` | Hamburg |
| `7` | Hessen |
| `8` | Mecklenburg-Vorpommern |
| `9` | Niedersachsen |
| `10` | Nordrhein-Westfalen |
| `11` | Rheinland-Pfalz |
| `12` | Saarland |
| `13` | Sachsen |
| `14` | Sachsen-Anhalt |
| `15` | Schleswig-Holstein |
| `16` | Thüringen |
| `17` | Europäisches Parlament |
| `1998` | Historisches Easter Egg aus dem Originalprojekt |

Kommagetrennte Parameter sind ebenfalls möglich.

Beispiele:

- `0,13`: Neueste Umfrage für Bundestag oder Sachsen
- `3,5,6`: Neueste Umfrage für Berlin, Bremen oder Hamburg
- `13,14,16`: Neueste Umfrage für Sachsen, Sachsen-Anhalt oder Thüringen

Bei der Verwendung mehrerer Parlamentsnummern wird jeweils die aktuellste Umfrage innerhalb der Auswahl angezeigt.

## Konfiguration

Die wichtigsten Einstellungen befinden sich am Anfang der Skriptdatei.

| Option | Standard | Funktion |
|---|---|---|
| `showComparative` | true | Vergleichswerte und Trendpfeile |
| `ignoreOthersOnSmallAndMedium` | true | Sonstige Parteien ausblenden |
| `meanDaysAgoPoll` | 14 | Normaler Mittelwertzeitraum |
| `meanMaxDays` | 28 | Maximaler Mittelwertzeitraum |
| `meanMinInstitutes` | 5 | Angestrebte Mindestzahl an Instituten |
| `meanHalfLifeDays` | 7 | Halbwertszeit der Gewichtung |
| `meanMinPairs` | 2 | Mindestzahl vergleichbarer Institutspaare |
| `useWahlrecht` | true | Wahlrecht.de einbinden |
| `wahlrechtRefreshHours` | 6 | Aktualisierungsintervall Wahlrecht.de |
| `conflictTolerance` | 0,5 | Tolerierte Quellenabweichung |
| `refreshHours` | 3 | Aktualisierungsintervall DAWUM |
| `retryMinutes` | 30 | Wiederholungsintervall bei Fehlern |
| `timeoutSeconds` | 10 | Netzwerk-Timeout |
| `staleAfterDays` | 30 | Kennzeichnung veralteter Umfragen |
| `previewFamily` | large | Größe der Widgetvorschau |

Weitere Konfigurationsmöglichkeiten sind direkt im Quellcode dokumentiert.

## Cache und Offline-Funktion

Um unnötige Netzwerkanfragen zu vermeiden und die Zuverlässigkeit zu erhöhen, werden die abgerufenen Umfragedaten lokal zwischengespeichert.

Mehrere Widgets können denselben DAWUM-Cache verwenden. Für Wahlrecht.de wird ein separater Cache geführt.

Bei Netzwerkproblemen oder einem vorübergehenden Ausfall einer Datenquelle wird, sofern verfügbar, auf den zuletzt gespeicherten Datenbestand zurückgegriffen.

Dieser Zustand wird im Widget entsprechend gekennzeichnet.

Die tatsächlichen Aktualisierungszeitpunkte werden durch iOS verwaltet. Das Skript kann eine gewünschte Aktualisierungszeit angeben, diese jedoch nicht erzwingen.

## Statusanzeigen

| Anzeige | Bedeutung |
|---|---|
| DAWUM | Daten stammen von DAWUM |
| DAWUM · WR | Abgleich mit Wahlrecht.de erfolgt |
| DAWUM + WR | Wahltrend enthält Daten beider Quellen |
| Wahlrecht.de | Umfragedaten stammen aus der Sekundärquelle |
| ! | Möglicher Quellenkonflikt |
| Offline | Zwischengespeicherter Datenstand |
| n variiert | Unterschiedliche Institutszahlen je Partei |
| wenig n | Angestrebte Mindestzahl an Instituten nicht erreicht |
| Geprüft | Letzter erfolgreicher Datencheck |

Umfragen, die älter als 30 Tage sind, werden standardmäßig farblich hervorgehoben.

## Datenschutz

Das Skript wird lokal innerhalb von Scriptable ausgeführt.

Es verwendet:

- Keine integrierte Werbung
- Keine eigenen Trackingdienste
- Keine Benutzerkonten
- Keine eigene serverseitige Verarbeitung
- Keine zusätzlich eingebundenen Analysedienste

Netzwerkverbindungen erfolgen zum Abruf der Umfragedaten bei den eingebundenen Datenquellen. Dabei gelten die jeweiligen technischen und datenschutzrechtlichen Bedingungen der Anbieter.

## Entwicklungsstand und Qualitätssicherung

Version 3.0 bildet die technische Grundlage für die weitere Entwicklung des Forks.

Vor der Veröffentlichung wurden unter anderem folgende Szenarien geprüft:

- Verarbeitung der DAWUM-Datenbank
- Import der Bundestags- und Landtagsübersichten von Wahlrecht.de
- Abgleich von 24 tatsächlich veröffentlichten Umfragen
- Erkennung identischer und widersprüchlicher Umfragedaten
- Verarbeitung fehlender Parteiergebnisse
- Ausfall einer einzelnen Datenquelle
- Beschädigte und veraltete Cache-Dateien
- Unterschiedliche Widgetgrößen und Widgetparameter

Zusätzlich erfolgten simulierte Widgetaufrufe und ein erster erfolgreicher Praxistest unter iOS.

Die langfristige Stabilität wird im weiteren Einsatz überprüft.

## Weitere Entwicklung

Der Schwerpunkt der Weiterentwicklung liegt auf:

- Langfristiger technischer Wartbarkeit
- Verbesserter Datenvalidierung
- Statistischer Qualität und Transparenz
- Ausfallsicherheit der Datenquellen
- Historischer Validierung der Gewichtungsmethodik
- Kompatibilität mit zukünftigen iOS-Versionen und Scriptable

Neue Funktionen sollen die Aussagekraft oder Zuverlässigkeit des Widgets verbessern, ohne unnötige Komplexität in die Bedienung einzuführen.

Fehlermeldungen, Verbesserungsvorschläge und Beiträge sind willkommen.

## Lizenz

Der ursprüngliche Programmcode stammt von Henning Tillmann und steht unter der Apache License 2.0.

Die Weiterentwicklung dieses Forks erfolgt ebenfalls unter der [Apache License 2.0](LICENSE).

Die Lizenzen und Nutzungsbedingungen der eingebundenen Datenquellen sind davon getrennt zu betrachten.

- DAWUM: [Open Database License (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/)
- Wahlrecht.de: [Wahlrecht.de](https://www.wahlrecht.de/) – jeweilige Nutzungsbedingungen beachten

Eine weitergehende Veröffentlichung oder Weitergabe kombinierter Umfragedaten setzt die Beachtung der jeweiligen Rechte und Nutzungsbedingungen voraus. Die Lizenz des Programmcodes stellt keine eigenständige Lizenzierung fremder Datenbanken dar.

## Danksagung

Ein besonderer Dank gilt Henning Tillmann für die Entwicklung und Veröffentlichung des ursprünglichen Sonntagsfrage-Widgets.

Ebenso gilt der Dank den Betreibern von DAWUM und Wahlrecht.de, die durch ihre Arbeit einen wichtigen Beitrag zur Zugänglichkeit politischer Umfragedaten leisten.

## Projektinformationen

- Version: 3.0
- Erstveröffentlichung des Forks: 24. Dezember 2026
- [Originalprojekt](https://github.com/henningtillmann/sonntagsfrage)
- [Quellcode](Sonntagsfrage.js)
- [Änderungsprotokoll](changelog.md)
- [Lizenz](LICENSE)
