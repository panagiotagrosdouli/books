# Emma Lk, author website

Static site for GitHub Pages (main branch, root folder). It shows seven books in two series.

- `books.json`: the books, their order and their texts. Edit this file to change the site.
- `build.mjs`: writes `index.html`, `404.html`, `books/*.html` and `sitemap.xml`. Run `node build.mjs` after every edit.
- `assets/`: styles, fonts (Forum and Literata, SIL Open Font License), share image and icon.
- `covers/`: cover images, named after the book ids.
- `archive/all-books.json`: the full earlier catalogue of 43 books. The site does not use it.
- `site-source/`: the original source, with all original cover files. The site does not use it.

To add a book: put its cover in `covers/<id>.webp`, add it under `books` and to a series in `books.json`, then run the build.

Checks: `node --test tests/site.test.cjs`. Preview: `python3 -m http.server 8000`.
