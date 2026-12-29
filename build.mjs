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

const cover = (id, root, sizes, eager) => {
  const b = data.books[id];
  return `<span class="cover"><img src="${root}covers/${id}.webp" srcset="${root}covers/${id}-s.webp 360w, ${root}covers/${id}.webp 720w" sizes="${sizes}" width="720" height="1125" alt="${esc(b.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async"></span>`;
};
const card = (id, root = '', sizes = '(max-width:48rem) 45vw, 22rem') => {
  const b = data.books[id];
  return `<li class="book"><a href="${root}books/${id}.html">${cover(id, root, sizes)}
<span class="text"><span class="place">${esc(b.place)}</span><strong>${esc(b.title)}</strong><span>${esc(b.short)}${b.synopsis.length ? '' : ' Synopsis coming soon.'}</span></span></a></li>`;
};
const footer = root => `<footer><p>Emma Lk</p><nav aria-label="Footer"><a href="${root}index.html#lattice">The Lattice</a><a href="${root}index.html#marlowe">Park Bench Murder</a><a href="${root}index.html#about">About</a><a href="${data.wattpad}">Wattpad</a></nav></footer>`;
const side = (s, size) => `<a class="side ${s.id}" href="#${s.id}"><img src="assets/scenes/${s.id}.webp" alt="" width="1024" height="${size}" fetchpriority="high"><span class="label"><strong>${esc(s.name)}</strong><span>${esc(s.intro)}</span></span></a>`;

const homeDescription = 'The novels of Emma Lk: the Lattice science-fiction series and the Park Bench Murder detective series.';
const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Emma Lk', jobTitle: 'Author', url: site, sameAs: [data.wattpad] };
fs.writeFileSync('index.html', page({
  title: 'Emma Lk, author', description: homeDescription, theme: 'home',
  head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>/* Old #book/... links keep working. */
(function(){var m={'the-architecture-of-restraint':1,'aris-origins':1,'lena-origins':1,'the-park-bench-murder':1,'the-last-witness':1,'book-ii-the-signal-beyond-the-lattice':'the-signal-beyond-the-lattice','book-ii-shadow-protocol':'shadow-protocol'},s=location.hash.replace('#book/','');if(location.hash.indexOf('#book/')===0&&Object.prototype.hasOwnProperty.call(m,s))location.replace('books/'+(m[s]===1?s:m[s])+'.html')})();</script>
`,
  body: `<header class="top"><nav aria-label="Main"><a href="#about">About</a><a href="${data.wattpad}">Wattpad</a></nav></header>
<main id="main" tabindex="-1">
<div class="hero">
<h1><span>Emma</span> <span>Lk</span></h1>
${side(lattice, 895)}
${side(marlowe, 1035)}
</div>
<section class="series lattice" id="lattice" aria-labelledby="lattice-title">
<h2 id="lattice-title">${esc(lattice.name)}</h2>
<ol class="books two">
${lattice.books.slice(0, 2).map(id => card(id)).join('\n')}
</ol>
<h3>Companion stories</h3>
<ul class="books small">
${lattice.books.slice(2).map(id => card(id, '', '12rem')).join('\n')}
</ul>
</section>
<figure class="doorway"><img src="assets/scenes/doorway.webp" alt="" width="982" height="930" loading="lazy"><blockquote>The Lattice was never just a prison. It was a doorway.<cite><a href="books/the-signal-beyond-the-lattice.html">The Signal Beyond the Lattice</a></cite></blockquote></figure>
<section class="series marlowe" id="marlowe" aria-labelledby="marlowe-title">
<h2 id="marlowe-title">${esc(marlowe.name)}</h2>
<ol class="books three">
${marlowe.books.map(id => card(id)).join('\n')}
</ol>
</section>
<section class="about" id="about" aria-labelledby="about-title">
<h2 id="about-title">About Emma</h2>
<p class="first">Imagine a quiet railway platform at midnight. A train arrives that does not appear on any timetable.</p>
<div>
<p>Somewhere inside, a passenger carries a memory of a life they have never lived. Nobody else seems to notice that anything is wrong.</p>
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
for (const s of data.series) for (const id of s.books) {
  const b = data.books[id], others = s.books.filter(x => x !== id);
  fs.writeFileSync(`books/${id}.html`, page({
    title: `${b.title} by Emma Lk`, description: b.short, path: `books/${id}.html`, root: '../', theme: s.id, image: `covers/${id}.webp`,
    body: `<div class="stage" style="background-image:url(../assets/scenes/${id}.webp)">
<header class="bar"><a class="brand" href="../index.html">Emma Lk</a><nav aria-label="Main"><a href="../index.html#lattice">The Lattice</a><a href="../index.html#marlowe">Park Bench Murder</a><a href="../index.html#about">About</a></nav></header>
<div class="lead">${cover(id, '../', '(max-width:48rem) 60vw, 24rem', true)}
<div>
<h1>${esc(b.title)}</h1>
<p class="place">${esc(b.place)}, ${esc(s.name)}${b.genre ? `<br>${esc(b.genre)}` : ''}</p>
<p class="quote">${esc(b.quote || b.short)}</p>
${b.synopsis.length ? '' : '<p>Synopsis coming soon.</p>\n'}<p><a class="button" href="${data.wattpad}">Find it on Wattpad</a></p>
</div></div>
</div>
<main id="main" tabindex="-1">
${b.synopsis.length ? `<section class="synopsis" aria-labelledby="synopsis-title">
<h2 id="synopsis-title">The story</h2>
<div>
${b.synopsis.map(p => `<p>${esc(p)}</p>`).join('\n')}
</div>
</section>
` : ''}<section class="more" aria-labelledby="more-title">
<h2 id="more-title">More in ${esc(s.name.replace(/^The/, 'the'))}</h2>
<ul class="books small">
${others.map(x => card(x, '../', '12rem')).join('\n')}
</ul>
</section>
</main>
${footer('../')}`
  }));
}

fs.writeFileSync('404.html', page({
  title: 'Page not found, Emma Lk', description: homeDescription, path: '404.html', root: '/books/', theme: 'marlowe',
  body: `<main id="main" class="missing marlowe"><h1>This page isn’t here</h1><p>The link may be old or mistyped. All of Emma’s books are on the home page.</p><p><a class="button" href="/books/">See the books</a></p></main>`
}));
const urls = ['', ...Object.keys(data.books).map(id => `books/${id}.html`)];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
