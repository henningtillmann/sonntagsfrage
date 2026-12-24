# Changelog
## Version 3.0.0

### Erste Hauptversion des eigenständigen Forks

Version 3.0.0 stellt eine grundlegende technische und funktionale Modernisierung des ursprünglichen Sonntagsfrage-Widgets von Henning Tillmann dar.

Die Weiterentwicklung basiert auf Version 2.0.3 des Originalprojekts. Der Schwerpunkt liegt auf Datenqualität, Stabilität, statistischer Nachvollziehbarkeit, Bedienbarkeit und langfristiger Wartbarkeit.

### Hinzugefügt (Added)

#### Datenquellen und Datenqualität

- Wahlrecht.de als zusätzliche Kontroll- und Ergänzungsquelle integriert.
- Unterstützung aktueller Bundestags- und Landtagsumfragen von Wahlrecht.de.
- Automatischer Abgleich zwischen DAWUM und Wahlrecht.de.
- Automatische Erkennung identischer Umfragen aus unterschiedlichen Quellen.
- Erkennung möglicher Dubletten bei leicht abweichenden Veröffentlichungsdaten.
- Normalisierung unterschiedlicher Institutsbezeichnungen.
- Erkennung und Protokollierung widersprüchlicher Umfragewerte.
- Konfigurierbare Toleranz für abweichende Umfragewerte.
- Automatische Ergänzung plausibler, bei DAWUM fehlender aktueller Umfragen.
- Kennzeichnung der verwendeten Datenquellen im Widget.
- Automatische Unterstützung bisher unbekannter Parteien.

#### Statistische Methodik

- Einführung eines gewichteten Bundestagswahltrends.
- Exponentiell abnehmende Gewichtung älterer Umfragen.
- Konfigurierbare Halbwertszeit von standardmäßig sieben Tagen.
- Begrenzte Gewichtung anhand der Stichprobengröße.
- Berücksichtigung des tatsächlichen Befragungszeitraums.
- Dynamische Erweiterung des Mittelwertzeitraums von 14 auf maximal 28 Tage.
- Angestrebte Mindestzahl von fünf unterschiedlichen Meinungsforschungsinstituten.
- Gewichteter paarweiser Vergleich zwischen denselben Instituten in zwei Betrachtungszeiträumen.
- Mindestzahl von zwei vergleichbaren Institutspaaren für die Berechnung eines paarweisen Trends.
- Kennzeichnung unterschiedlicher Institutszahlen bei einzelnen Parteien.
- Kennzeichnung einer eingeschränkten Datengrundlage.
- Ausführliche Dokumentation der Berechnungsmethodik und wissenschaftlichen Einordnung in der README.

#### Netzwerk und Ausfallsicherheit

- Lokaler, von mehreren Widgets gemeinsam verwendeter Cache.
- Separater Cache für Wahlrecht.de.
- Automatische Sicherungsdateien für zwischengespeicherte Daten.
- Prüfung des DAWUM-Aktualisierungszeitpunkts vor einem vollständigen Download.
- Automatischer Offline-Fallback.
- Rückgriff auf verfügbare Datenquellen bei einem Teilausfall.
- Prüfung von HTTP-Statuscodes.
- Konfigurierbare Netzwerk-Timeouts.
- Konfigurierbare Wiederholungsintervalle bei fehlgeschlagenen Datenabrufen.
- Schutz vor der Übernahme älterer DAWUM-Datenstände.
- Validierung eingehender JSON-Daten und HTML-Tabellen.

#### Darstellung

- Dynamische Unterstützung des Hell- und Dunkelmodus.
- Grafische Balken zur Darstellung der Umfragewerte.
- Gleichzeitige Darstellung von Trendpfeilen und numerischen Veränderungen in Prozentpunkten.
- Anzeige des letzten erfolgreichen Datenchecks.
- Farblich hervorgehobene Alterskennzeichnung älterer Umfragen.
- Kennzeichnung widersprüchlicher Datenquellen.
- Unterstützung weiterer Widgetgrößen, abhängig von Gerät und Scriptable-Version.
- Unterstützung von Sperrbildschirm-Widgets, sofern durch Scriptable verfügbar.
- Individuell konfigurierbare Vorschaugröße innerhalb von Scriptable.

### Geändert (Changed)

- Grundlegende Überarbeitung und Modernisierung der JavaScript-Codebasis.
- Ablösung des einfachen arithmetischen Mittelwerts durch einen gewichteten Mittelwert.
- Sortierung der Umfragen anhand ihres Veröffentlichungsdatums statt ausschließlicher Orientierung an Datenbank-IDs.
- Verbesserte Verarbeitung von Parlaments-, Instituts- und Auftraggeberauswahlen.
- Verbesserte Aufbereitung und Normalisierung der Umfragedaten.
- Reduzierung unnötiger API-Anfragen durch Wiederverwendung des lokalen Datenbestands.
- Reduzierung des regulären Aktualisierungsintervalls von sechs auf drei Stunden.
- Standardmäßiger Vergleich identischer Institute auch bei Landtags- und Europawahlumfragen.
- Verbesserte Ausnutzung der verfügbaren Widgetbreite und -höhe.
- Größere und besser lesbare Prozentwerte.
- Gleichmäßige Anordnung der Parteien in zwei Spalten.
- Überarbeitung der Parteifarben für den Hell- und Dunkelmodus.
- Kompaktere Darstellung der Quellen- und Aktualitätsinformationen.
- Erweiterte und überarbeitete Dokumentation sämtlicher Konfigurationsmöglichkeiten.

### Behoben (Fixed)

- Fehler bei der Berechnung von Mittelwerten mit nicht ausgewiesenen Parteien.
- Fehlende Parteiergebnisse werden nicht mehr automatisch als null Prozent interpretiert.
- Korrekte Verarbeitung ausdrücklich gemeldeter Nullwerte.
- Verbesserte Erkennung fehlender oder ungültiger Vergleichswerte.
- Fehleranfällige Zuordnung von Vergleichsumfragen.
- Mögliche fehlerhafte Zuordnung von Meinungsforschungsinstituten und Auftraggebern.
- Probleme bei der Auswahl der tatsächlich jüngsten Umfrage.
- Ungenauigkeiten bei der Berechnung des Umfragealters durch Uhrzeiten und Zeitzonen.
- Fehleranfällige Behandlung beschädigter oder unvollständiger API-Antworten.
- Fehlende Rückfallmöglichkeiten bei Netzwerkproblemen.
- Unzureichende Nutzung der verfügbaren Widgetbreite.
- Probleme bei der Darstellung bisher unbekannter Parteien.
- Unvollständige Darstellung der Vergleichswerte.

### Entfernt (Removed)

- Textbasierte Balkendarstellung mittels Blockzeichen.
- Schatteneffekte der bisherigen Balkendarstellung.
- Fehleranfällige implizite Annahmen bei der Reihenfolge von API-Datensätzen.
- Unnötige vollständige Datenbankabrufe bei unverändertem Datenstand.
- Sichtbarer Verweis auf die Urheberschaft des Originalwidgets innerhalb der Widgetdarstellung.

Die ursprüngliche Urheberschaft und Lizenzierung bleiben im Quellcode, in der Projektdokumentation und in der Lizenzdatei ausdrücklich erhalten.

### Beibehalten (Preserved)

- Sämtliche ursprünglichen Parlamentsnummern.
- Kompatibilität mit bestehenden Widgetparametern.
- Möglichkeit zur Auswahl einzelner oder mehrerer Parlamente.
- Unterstützung des Parameters `-1` für den Bundestagswahltrend.
- Historisches Easter Egg über den Parameter `1998`.
- Unterstützung kleiner, mittlerer und großer Widgets.
- Individuelle Konfigurationsmöglichkeiten.
- Ursprüngliche Apache-2.0-Lizenz.
- Bewusste braune Farbgebung der AfD (`#8B4513`) als Ausdruck der Abgrenzung von Rechtsextremismus und völkisch-nationalistischer Ideologie.

Die politische Farbgebung hat keinen Einfluss auf die statistische Verarbeitung und Gewichtung der Umfragedaten.

### Qualitätssicherung (Testing)

- Erfolgreiche JavaScript-Syntaxprüfung.
- Erfolgreicher Import tatsächlicher DAWUM-Daten.
- Erfolgreicher Import der Wahlrecht.de-Übersichten.
- Erfolgreicher Quellenabgleich von 24 veröffentlichten Wahlumfragen.
- Prüfung der Dublettenerkennung.
- Prüfung künstlich erzeugter Quellenkonflikte.
- Prüfung ergänzender Umfragen.
- Prüfung des Ausfalls einzelner Datenquellen.
- Prüfung beschädigter und veralteter Cache-Dateien.
- 56 simulierte Widgetaufrufe.
- Erster erfolgreicher Praxistest unter iOS.

### Bekannte Einschränkungen (Known Limitations)

- Die tatsächlichen Widgetaktualisierungen werden weiterhin durch iOS bestimmt.
- Änderungen der HTML-Struktur von Wahlrecht.de können die Verarbeitung dieser Datenquelle vorübergehend beeinträchtigen.
- Nicht separat ausgewiesene Parteien können zu unterschiedlichen Datengrundlagen bei der Mittelwertberechnung führen.
- Der gewichtete Wahltrend stellt keine statistisch validierte Wahlprognose dar.
- Die konkreten Gewichtungsparameter wurden bislang nicht umfassend anhand historischer Wahlumfragen kalibriert.
- Institutsspezifische systematische Abweichungen werden noch nicht gesondert korrigiert.
- Die langfristige Stabilität wird im weiteren Einsatz überprüft.

### Kompatibilität

Bestehende Widgets können grundsätzlich ohne erneute Konfiguration weiterverwendet werden.

Für das Update muss lediglich der bisherige Skriptinhalt durch die neue Version ersetzt werden.

### Ausblick

Version 3.0.0 dient als stabile technische Referenz für die eigenständige Weiterentwicklung des Projekts.

Weitere Versionen sollen insbesondere die statistische Methodik, historische Validierung, Datenqualität und langfristige Ausfallsicherheit verbessern.

---

## 2.0.3
4. Mai 2024
- Bugfix: Bei den Tendenzpfeilen gab es ein Problem. Bei der Bundestagswahl wurde als Referenz nicht die letzte Umfrage des selben Instituts verwendet, sondern die letzte Umfrage überhaupt (unabhängig von dem Institut). Eine sehr bekannte Spitzenpolitikerin hat mich auf den Fehler hingewiesen. Fehler ist nun behoben. Danke!

## 2.0.2
15. Januar 2024
- BSW-Partei hinzugefügt
- Zukünftig werden neue Parteien, auch wenn sie noch nicht im Skript vermerkt sind, angezeigt und erzeugen keinen Fehler (Farbe ist allerdings immer grau)
- Bugfix: 5 Parteien und Sonstige werden nun korrekt dargestellt (danke @Metal-Snake)

## 2.0.1
5. Januar 2022
- Bugfix: Falsches Institut / Auftraggeber bei Nicht-Bundestagswahl-Umfragen wurde angezeigt. Es wurden die Daten der vorherigen Umfrage, nicht der aktuellen angezeigt.

## 2.0.0
12. Januar 2021
- Vergleichswerte: Zeige einen Pfeil neben dem aktuellen Wert, der anzeigt, ob Ergebnis gleich/ähnlich (+/- 0,5), leicht besser/schlechter (bis zu +/- 1.5), besser/schlechter (bis zu +/. 3.0) oder stark besser/schlechter (mehr als +/- 3.0) ist. Vergleichswerte können auch deaktiviert werden.
  - Einzelumfrage Bundestag: Verwende vorherige Umfrage vom selben Institut für Vergleichswert.
  - Einzelumfrage Sonstige: Verwende vorherige Umfrage von beliebigen Institut für Vergleichswert.
  - Mittelwert Bundestag: Berechne weiteren Mittelwert für Zeitfenster gleicher Länge vor dem aktuellen Zeitfenster. In den erweiterten Einstellungen kann definiert werden, ob nur die selben Institute zur Berechnung des Vergleichsmittelwerts verwendet werden sollen. Alternativ werden auch andere Institute einbezogen.
- Zeige im Widget-Titel ein Durschnittszeichen, falls es sich um die Berechnung des Mittelwerts handelt.
- Verbesserung der Darstellung beim kleinen Widget.
- Mittleres / Großes Widget: Bei Mittelwert wird aus optischen Gründen immer eine Dezimalstelle angezeigt (16.0 statt 16).
- Standardeinstellung: Update-Zeite von 8 auf 6 Stunden verkürzt.

## 1.0.1
29. November 2020
- Verwende anderen API-Endpunkt, der kleinere Datei ausgibt.
