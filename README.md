# Emma Lk — Author & Fiction Writer

Static, English-language author website deployed through GitHub Pages. The catalogue currently contains 43 records across 6 collections. All records remain in books.json, the source of truth.

## Runtime architecture

- index.html: semantic page shell and hash routes
- author-v4.js: catalogue loading, rendering, routing
- author-experience.js: saved books, atlas, motion controls
- reading-engine.js: deterministic catalogue-based recommendations
- reading-room.js: reading guide interaction
- catalogue-experience.js: catalogue sort/filter/view, detail enrichment, atlas controls
- design-system.css: shared final visual identity and component styles
- Other CSS files: existing base and component styles
- site-source/public: original cover assets

## Local development

Run `python -m http.server 8000` from the repository root, then open http://localhost:8000. Do not open index.html via file:// because the catalogue is loaded using fetch.

## Publishing and content

GitHub Pages: main branch, root folder. Preserve unique title slugs and existing cover paths. Verify Wattpad story URLs before marking records verified. Unverified records link to the author profile, not invented story URLs. Journal entries and excerpts require author-supplied content. Contact currently uses the public Wattpad profile.

## Verification

Run the repository checks using `node --test tests/catalogue.test.cjs`. These tests cover data integrity and the recommendation engine, not visual/browser quality. The site uses local storage for reading lists and has no external AI API or secret keys. Lighthouse targets, WCAG conformance, cross-browser behaviour and live deployment require independent browser testing. Hash routes are not separate crawlable HTML documents; the sitemap lists the canonical root. The original source under site-source is retained but root files are the currently maintained deployed implementation.
