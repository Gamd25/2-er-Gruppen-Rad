# 2-er-GRUPPEN·RAD – Version 1

Eigenständige Zweigruppen-Version auf Basis des vom Nutzer hochgeladenen Repositories `Gamd25/episoden-gluecksrad` (Quellstand v12). **Das Original wurde nicht geändert.**

## Was die Anwendung macht

- **Genau zwei Gruppen:** `Gruppe 1` und `Gruppe 2`, nicht veränderbar.
- Lehrerperson meldet sich mit **Google** an und eröffnet eine Runde mit einem Titel.
- **Ein gemeinsamer Klassenlink** führt zur Schülermaske. Schülerinnen/Schüler geben ihren Namen ein und klicken genau einmal auf **Ich bin dabei!**.
- Die Check-in-Anzahl ist allein entscheidend, **nicht** eine vorgegebene Klassenstärke. Alle bereits eingecheckten Personen sehen Namen und Anzahl aller Eingecheckten live.
- Die Lehrperson kontrolliert Namen und Anwesenheit, kann unpassende Check-ins entfernen und **schließt die Check-in-Phase ausdrücklich**.
- Während der Check-in-Phase gibt es **keine** Gruppenergebnisse. Die Auslosung erfolgt erst nach dem Abschluss; jeder bekommt exakt eine Gruppe. Die Gruppengrößen unterscheiden sich um maximal eine Person.
- Bei einer ungeraden Teilnehmerzahl erhält **zufällig Gruppe 1 oder Gruppe 2** die zusätzliche Person. Die Eingangsreihenfolge ist irrelevant.
- Nach der Freigabe können Teilnehmende selbst das Rad drehen (mit denselben Ton-/Animationsmechanismen wie im Original). Wiederholte Drehungen bleiben bei derselben gespeicherten Gruppe.
- Lehreransicht: beide Gruppenlisten, CSV-Export, Drucken, Runde löschen.

## Technische Basis und wichtige Grenzen

Die Quellvorlage implementiert eine **Spark-Architektur ohne Cloud Functions**: Die Lehrer-Webanwendung berechnet die Auslosung mit `crypto.getRandomValues()` und publiziert die Ergebnismenge in einer Firestore-Transaktion. Sie wird **nicht unabhängig auf einem vertrauenswürdigen Server neu berechnet**. Die Firestore-Regeln begrenzen Schreibzugriff auf den Rundeneigentümer und verhindern das Lesen individueller Ergebnisse durch Schülerinnen/Schüler vor der Veröffentlichung. Ein Browser-Neuladen führt nicht zu einer neuen Zuordnung.

**Namenseingabe über einen gemeinsamen Link ist keine verifizierte Identität.** Mehrere Browser/Profile können verschiedene Namen registrieren, und fremde Namen können vorab beansprucht werden. Kontrolle durch die Lehrperson bleibt erforderlich. Für sichere Identitätsbindung wäre Moodle-OIDC/LTI oder eine personalisierte, backendgeprüfte Einladung nötig.

**Lehrerzugang:** Alle Google-Nutzer können grundsätzlich eigene, voneinander getrennte Runden anlegen. Es ist keine schulische Allowlist für Lehrpersonen eingerichtet. Keine Schülerdaten verwenden, bis Datenschutzfreigabe, Berechtigungsprüfung, Kontingent-/Missbrauchsbegrenzung und ein echter Mehrgeräte-Test erfolgreich sind.

Maximal **160** eingecheckte Personen pro Runde; bei Überschreitung verweigert die Auslosung den Abschluss. Verlorene anonyme Browseridentität kann Check-in/Ergebniszugriff verhindern. Browser-Sounds sind abhängig von Browserrechten; ohne lokale WAV-Dateien wird versucht, die öffentlichen Original-Töne des Gefühls-Rads zu laden.

## Einrichtung Schritt für Schritt

### 1. Bereits angelegtes Firebase-Projekt verwenden

Firebase-Projekt-ID aus der Benutzerkonfiguration: **`er-gruppen-rad`**.

- Authentifizierung: `https://console.firebase.google.com/project/er-gruppen-rad/authentication/providers` – **Google** und **Anonym** müssen aktiv sein.
- Firestore: `https://console.firebase.google.com/project/er-gruppen-rad/firestore` – Datenbank `(default)` muss existieren.
- Web-App-Konfiguration: `https://console.firebase.google.com/project/er-gruppen-rad/settings/general` – `web/config.js` wurde anhand der vom Nutzer bereitgestellten Firebase-Screenshot-Werte ausgefüllt. **API-Key bitte per Kopiersymbol aus der Konsole vergleichen.** Firebase-Webkonfigurationsdaten sind keine geheimen Admin-Zugangsdaten.
- **Keine** neuen Collections in der Konsole anlegen; das übernimmt die Anwendung.

### 2. Firestore-Sicherheitsregeln veröffentlichen (zwingend)

**Vor dem ersten Check-in** die Datei `firestore.rules` über die Firebase-Konsole oder CLI auf genau dieses Projekt übertragen:

- Online: `https://console.firebase.google.com/project/er-gruppen-rad/firestore/databases/-default-/rules` → Quelltext von `firestore.rules` vollständig übernehmen → **Veröffentlichen**.
- Oder mit installierter Firebase CLI im Projektordner: `firebase login` und `firebase deploy --project er-gruppen-rad --only firestore:rules`.

**Nicht** die offenen Testmodus-Regeln stehen lassen. Die Regeln gelten im Firebase-Projekt und müssen nicht nur im GitHub-Repository gespeichert werden.

### 3. Dateien zum eigenen GitHub-Repository hochladen

Eigenständiges Ziel: `https://github.com/Gamd25/2-er-Gruppen-Rad`

1. ZIP `2-er-Gruppen-Rad-v1.zip` auf dem Rechner **entpacken**.
2. Ins eigene Repository gehen und die **Dateien/Ordner des entpackten Pakets** hochladen, nicht das ZIP als Einzeldatei. Bewahren: `web/`, `.github/workflows/pages.yml`, `firebase.json`, `firestore.rules`, `README.md`, `tests/`, `package.json`.
3. Unter `Settings → Pages` als **Source: GitHub Actions** wählen.
4. Unter `Actions` erfolgreichen Workflow **2-er-Gruppen-Rad – GitHub Pages** kontrollieren.
5. Pages-Adresse unter `Settings → Pages` entnehmen. Sie lautet typischerweise `https://gamd25.github.io/2-er-Gruppen-Rad/` (Groß-/Kleinschreibung beachten).

GitHub Pages stellt ausschließlich den Ordner `web/` über `.github/workflows/pages.yml` bereit.

### 4. GitHub-Website in Firebase autorisieren

`https://console.firebase.google.com/project/er-gruppen-rad/authentication/settings` → **Autorisierte Domains** → `gamd25.github.io` hinzufügen (ohne `https://` und Pfad). Diese Domain ist erforderlich, damit die Google-Anmeldung der Lehrperson funktioniert.

### 5. Mit Testnamen prüfen

1. Pages-Startseite öffnen → **Lehrerbereich** → Google-Anmeldung.
2. Neue Runde z. B. „Test 2A“ erstellen → **Klassenlink kopieren**.
3. Link in **getrennten Browserprofilen/Geräten** öffnen. Nicht dieselbe anonyme Identität in mehreren Tabs für unterschiedliche Personen nutzen.
4. Mit fünf fiktiven Namen einchecken. Nach jeder Anmeldung müssen alle eingecheckten Geräte die gemeinsame Teilnehmerliste sehen.
5. Vor Lehrerabschluss darf keine Zuordnung angezeigt werden. Danach gibt es zwingend eine `3/2`-Verteilung. Bei vier Personen eine `2/2`-Verteilung.
6. Schüler-Rad drehen und Ergebnisse prüfen. Erneut drehen oder Browser neu laden darf keine neue Gruppe vergeben.
7. Lehrer-CSV exportieren, löschen nur in gesonderter Test-Runde prüfen.

**Achtung:** Es wurden Offline-Unit-/Statische-Tests durchgeführt. **Kein erfolgreicher Live-Firebase-/Security-Rules-Emulator-/Moodle-/Mehrgeräte-Test behauptet.** Vor Realbetrieb Tests und Datenschutzfreigabe nachholen.

## Lokale Offline-Prüfungen

Bei vorhandener Node.js-Installation aus dem Hauptverzeichnis:

```shell
npm test
npm run check
```

Kein npm-Build für GitHub Pages erforderlich. Für die Verwendung wird eine HTTPS-gehostete Website benötigt, nicht `file://`.

## Ordnerstruktur

- `web/index.html`, `web/style.css`: Schüler-/Lehreroberfläche.
- `web/app.js`: Firebase-Authentifizierung, Live-Check-in, Auslosungssteuerung, Animation.
- `web/config.js`: eigene Firebase-Webkonfiguration.
- `web/shared-backend.js`, `web/shared-logic.js`, `web/draw-logic.js`: Check-in, gruppenfixierte Auslosung, Firestore-Transaktionen.
- `web/episode-result.js`: historisch benannter interner Zuordnungshelfer (Firestore-Felder `episodeId`, `episodeLabel` werden zur kompatiblen Weiterverwendung der Quellvorlage intern beibehalten, enthalten aber ausschließlich `Gruppe 1` oder `Gruppe 2`).
- `web/checkin-status.js`, `web/wheel-*.js`: Check-in-Status, Drehbewegung, optionaler Ton.
- `firestore.rules`: Zugriffsschutz einschließlich gesperrter Gruppennamen.
- `.github/workflows/pages.yml`: GitHub Pages Veröffentlichung aus `web/`.
- `tests/`: Offline-Regressionen für Gruppenverteilung, Ausgabesperre, Projektstruktur und Radanimation.

Dieses Paket ändert weder `Gamd25/episoden-gluecksrad` noch dessen Firebase-Daten.
