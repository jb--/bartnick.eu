# bartnick.eu

Statische Website, gehostet über GitHub Pages.

## Struktur

- `public/` — die gesamte Site (wird 1:1 als Pages-Root ausgeliefert)
  - `index.html` — Startseite
  - `ben/`, `lio/` — Lernapps der Kinder
  - `spanisch/` — Spanisch-Verbtrainer (offline-fähige Web-App)
  - `redact/`, `highlight/` — client-side Screenshot-Tools
  - `flug/` — Kalender-Generator für die Flugvorbereitung (`.ics` mit Anfahrt,
    Gepäckabgabe, Security, Boarding). Logik in `app.js`, Oberfläche in `ui.js`;
    beide ohne Abhängigkeiten. `app.js` ist auch in Node ladbar, für schnelle Checks:
    `node -e "const F=require('./public/flug/app.js'); console.log(F.computePlan({dp:'CGN',ar:'TFS',dd:'2026-09-12',dt:'13:10'},'x').events.map(e=>e.key))"`
  - `CNAME` — Custom Domain für GitHub Pages

## Deployment

Push auf `main` → der Workflow `.github/workflows/deploy.yml` lädt `public/`
als Artifact hoch und deployed es nach GitHub Pages. Kein Build-Schritt, reine
statische Dateien.
