// Generates index.html, 404.html, books/*.html and sitemap.xml from books.json.
// Run: node build.mjs
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync('books.json', 'utf8'));
const site = 'https://panagiotagrosdouli.github.io/books/';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const [lattice, marlowe] = data.series;

const page = ({ title, description, path = '', root = '', theme, body, image = 'assets/share.png', head = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Emma Lk">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site}${path}">
<meta property="og:image" content="${site}${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/favicon.svg">
<link rel="preload" href="${root}assets/fonts/forum.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/style.css">
${head}</head>
<body class="${theme}">
<a class="skip" href="#main">Skip to content</a>
${body}
</body>
</html>
`;

const cover = (id, root, eager) => {
  const b = data.books[id];
  return `<img src="${root}covers/${id}.webp" width="256" height="400" alt="${esc(b.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
};
const card = id => {
  const b = data.books[id];
  return `<li class="book"><a href="books/${id}.html">${cover(id, '', true)}
<div><h3>${esc(b.title)}</h3><p class="place">${esc(b.place)}</p><p>${esc(b.short)}</p></div></a></li>`;
};
const half = (s, main, extra = []) => `<section class="half ${s.id}" id="${s.id}" aria-labelledby="${s.id}-title">
<div class="inner">
<h2 id="${s.id}-title">${esc(s.name)}</h2>
<p class="intro">${esc(s.intro)}</p>
<ol class="books">
${main.map(card).join('\n')}
</ol>${extra.length ? `
<ul class="books pair" aria-label="Companion stories">
${extra.map(card).join('\n')}
</ul>` : ''}
</div>
</section>`;
const footer = root => `<footer><p>Emma Lk</p><nav aria-label="Footer"><a href="${root}index.html#lattice">Lattice series</a><a href="${root}index.html#marlowe">Park Bench Murder series</a><a href="${root}index.html#about">About</a><a href="${data.wattpad}">Wattpad</a></nav></footer>`;

const homeDescription = 'The novels of Emma Lk: the Lattice science-fiction series and the Park Bench Murder detective series.';
const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Emma Lk', jobTitle: 'Author', url: site, sameAs: [data.wattpad] };
fs.writeFileSync('index.html', page({
  title: 'Emma Lk, author', description: homeDescription, theme: 'home',
  head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>/* Old #book/... links keep working. */
(function(){var m={'the-architecture-of-restraint':1,'aris-origins':1,'lena-origins':1,'the-park-bench-murder':1,'the-last-witness':1,'book-ii-the-signal-beyond-the-lattice':'the-signal-beyond-the-lattice','book-ii-shadow-protocol':'shadow-protocol'},s=location.hash.replace('#book/','');if(location.hash.indexOf('#book/')===0&&Object.prototype.hasOwnProperty.call(m,s))location.replace('books/'+(m[s]===1?s:m[s])+'.html')})();</script>
`,
  body: `<header class="top"><nav aria-label="Main"><a href="#lattice">Lattice series</a><a href="#marlowe">Park Bench Murder series</a><a href="#about">About</a><a href="${data.wattpad}">Wattpad</a></nav></header>
<main id="main" tabindex="-1">
<h1><span>Emma</span> <span>Lk</span></h1>
<div class="halves">
${half(lattice, lattice.books.slice(0, 2), lattice.books.slice(2))}
${half(marlowe, marlowe.books)}
</div>
<section class="about" id="about" aria-labelledby="about-title">
<h2 id="about-title">About Emma</h2>
<div>
<p>Imagine a quiet railway platform at midnight. A train arrives that does not appear on any timetable. Somewhere inside, a passenger carries a memory of a life they have never lived. Nobody else seems to notice that anything is wrong.</p>
<p>That is the kind of moment that makes me want to write. I want to know who gets on the train, who decides to stay behind, and what happens when someone discovers that the world is not quite what they believed it to be.</p>
<p>What draws me back to my stories is the people inside those worlds and the choices they make when everything familiar begins to change.</p>
<p>I’m Emma, and if you have ever finished a book only to find that a little part of you was still living inside its pages, I hope you find something here that stays with you, too.</p>
<p><a class="button" href="${data.wattpad}">Follow Emma on Wattpad</a></p>
</div>
</section>
</main>
${footer('')}`
}));

fs.rmSync('books', { recursive: true, force: true });
fs.mkdirSync('books');
for (const s of data.series) s.books.forEach((id, i) => {
  const b = data.books[id], prev = s.books[i - 1], next = s.books[i + 1];
  const step = (x, label) => x ? `<a href="${x}.html">${cover(x, '../')}<span><small>${label}</small>${esc(data.books[x].title)}</span></a>` : '<span></span>';
  fs.writeFileSync(`books/${id}.html`, page({
    title: `${b.title} by Emma Lk`, description: b.short, path: `books/${id}.html`, root: '../', theme: s.id, image: `covers/${id}.webp`,
    body: `<header class="bar"><a class="brand" href="../index.html">Emma Lk</a><nav aria-label="Main"><a href="../index.html#lattice">Lattice series</a><a href="../index.html#marlowe">Park Bench Murder series</a><a href="../index.html#about">About</a></nav></header>
<main id="main" tabindex="-1">
<article class="detail">
<div class="art">${cover(id, '../', true)}</div>
<div class="copy">
<h1>${esc(b.title)}</h1>
<p class="place">${esc(b.place)}, <a href="../index.html#${s.id}">${esc(s.name)}</a>${b.genre ? `<br>${esc(b.genre)}` : ''}</p>
<p><a class="button" href="${data.wattpad}">Find it on Wattpad</a></p>
<div class="synopsis">
${b.synopsis.length ? b.synopsis.map(p => `<p>${esc(p)}</p>`).join('\n') : '<p>The synopsis for this book is coming soon. Follow Emma on Wattpad to hear when it is ready.</p>'}
</div>
</div>
</article>
<nav class="steps" aria-label="More in this series">${step(prev, 'Previous')}${step(next, 'Next')}</nav>
</main>
${footer('../')}`
  }));
});

fs.writeFileSync('404.html', page({
  title: 'Page not found, Emma Lk', description: homeDescription, path: '404.html', root: '/books/', theme: 'marlowe',
  body: `<main id="main" class="missing"><h1>This page isn’t here</h1><p>The link may be old or mistyped. All of Emma’s books are on the home page.</p><p><a class="button" href="/books/">See the books</a></p></main>`
}));
const urls = ['', ...Object.keys(data.books).map(id => `books/${id}.html`)];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
