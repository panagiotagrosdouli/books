const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const data=require('../books.json');
const pages=()=>['index.html',...fs.readdirSync('books').map(f=>'books/'+f)];
test('every book has a cover, a page and exactly one place in a series',()=>{
  const listed=data.series.flatMap(s=>s.books);
  assert.deepEqual([...listed].sort(),Object.keys(data.books).sort());
  for(const id of listed){assert.ok(fs.existsSync(`covers/${id}.webp`),id);assert.ok(fs.existsSync(`books/${id}.html`),id);}
});
test('generated pages are up to date',()=>{
  const before=pages().map(p=>fs.readFileSync(p,'utf8'));
  execFileSync('node',['build.mjs']);
  assert.deepEqual(pages().map(p=>fs.readFileSync(p,'utf8')),before,'run node build.mjs');
});
test('local links and files resolve',()=>{
  for(const p of pages())for(const [,u] of fs.readFileSync(p,'utf8').matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^https?:/.test(u))continue;
    const [file,hash]=u.replace(/\?[^#]*/,'').split('#'),target=file?path.join(path.dirname(p),file):p;
    assert.ok(fs.existsSync(target),`${p}: ${u}`);
    if(hash)assert.ok(fs.readFileSync(target,'utf8').includes(`id="${hash}"`),`${p}: ${u}`);
  }
});
