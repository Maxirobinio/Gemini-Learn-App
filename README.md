# LernOS

Modulare Lern-Webapp für deutsche Schulfächer und Jahrgangsstufen (Grundschule bis Abitur) – ohne Bundler, ohne Dummy-Daten und mit flacher Root-Dateistruktur für GitHub.

## Dateien im Hauptverzeichnis
- `index.html` – Grundgerüst, Theme-Bootstrap und Mount-Punkte
- `style.css` – Design-Tokens (60-30-10 Dark/Light Mode), Typografie, Animationen
- `main.css` – Layout, kollabierbare Sidebar, iPad-/Smartphone-Ergonomie, Komponenten
- `config.js` – Fächer, Schulformen, Sprachen, Storage-Keys, Feature-Schalter
- `state.js` – Zentraler State mit `localStorage`-Persistenz, Export & Reset
- `device.js` – Geräte-, Touch- und Orientierungs-Erkennung
- `aiService.js` – Anbieter-unabhängige KI-Schnittstelle (ohne API-Keys)
- `authService.js` – Schnittstelle für späteres Backend-Login und Sync
- `router.js` – Ansichten- und Hash-Router
- `sidebar.js` – Sidebar- und Drawer-Steuerung
- `modes.js` – Grundgerüste für Karteikarten (3D), Quiz, Lückentext, Freitext, Spickzettel, Streaks & Einstellungen
- `app.js` – Einstiegspunkt und Event-Steuerung

## Starten
- **GitHub Pages:** Repository aktivieren, Branch wählen und fertig.
- **Lokal:** Einen kleinen HTTP-Server starten (ES-Module laufen nicht über `file://`), z. B.:
  ```bash
  python3 -m http.server 8000
