# Cap Mechanics

Static NBA/NFL salary cap site deployed by Vercel from `public/`.

- Site source: `src/app.html`; data in `data/`; build with `python3 scripts/build.py`.
- Never edit anything in `public/` by hand; `scripts/build.py` generates it (one HTML file per page, e.g. `public/nfl/miami-dolphins.html`, plus sitemap.xml and robots.txt).
- Data refreshes follow `REFRESH.md` exactly, and only publish when `scripts/validate.py` passes.
- Team-page "short version" summaries and the glossary come from `scripts/explain.py` (run by build.py), so they update with every data refresh.
- Each data refresh saves its report to `reports/YYYY-MM-DD.md`; read those to see what recent runs did.
- Google Analytics: put the Measurement ID (G-XXXXXXX) in `site.json` → `ga_measurement_id`; build.py injects the tag (blank = none). Google's tag counts the first page view on load; `route()` sends a page_view only for later in-site navigation (GA's "browser history events" option is off, so nothing is counted twice).
- Build output: shared league data and app code go to `public/assets/data.<hash>.js` and `app.<hash>.js` (cached for a year; new hash each build). `scripts/prerender.py` (run by build.py) renders every page in headless Chromium and writes the finished HTML into each page, so crawlers see full content; sitemap `lastmod` comes from `data/_lastmod.json` (changes only when a page's content changes).
- Icons and the web manifest live in `src/static/` and are copied to `public/` by build.py.
