# WAFA Umrah Taxi site

Standalone Umrah taxi website (three design variants):

- `demo101/index.html` — WAFA MRA TAXI | Premium Umrah Transportation
- `demo102/index.html` — WAFA Umrah Taxi | وفاء تاكسي العمرة
- `demo103/index.html` — WAFA Umrah Taxi | وافا تاكسي العمرة

Each folder is a complete, independent static page. Images and fonts are loaded from remote URLs inside the HTML; no local asset folders are required.

To preview locally, open `demo101/index.html` in a browser, or serve the folder with any static server (`python3 -m http.server`). To deploy, copy one of the demo folders to a Firebase Hosting `public` directory (or add it under the main `dist/` folder) and run `firebase deploy --only hosting`.
