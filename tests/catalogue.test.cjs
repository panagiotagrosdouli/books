const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const books=require('../books.json');
require('../reading-engine.js');
test('catalogue has unique titles and existing cover files',()=>{
 const ids=books.map(b=>b.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
 assert.equal(new Set(ids).size,books.length);
 for(const b of books){assert.ok(b.title);assert.ok(b.genre);assert.ok(b.collection);assert.ok(fs.existsSync(b.cover),b.cover);if(b.verifiedOnWattpad)assert.match(b.wattpadStoryUrl,/^https:\/\/(www\.)?wattpad\.com\//);}
});
test('recommendation engine returns catalogue records and respects exclusions',()=>{
 const results=globalThis.EmmaRecommender.rank(books,['science'],'science fiction',[],[books[0].title]);
 assert.ok(results.length);assert.ok(results.every(r=>books.includes(r.book)&&r.book.title!==books[0].title));assert.ok(results.every((r,i)=>!i||results[i-1].score>=r.score));
});
test('HTML ids are unique and referenced scripts exist',()=>{
 const html=fs.readFileSync('index.html','utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const m of html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g))assert.ok(fs.existsSync(m[1]),m[1]);
});
