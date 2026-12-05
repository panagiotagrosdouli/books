/* Catalogue exploration and accessible atlas controls. */
(function(){
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokens=s=>normalize(s).split(/\s+/).filter(Boolean);
function setupCatalogue(){
 const root=document.querySelector('.catalogue'),sort=$('catalogue-sort'),kind=$('catalogue-kind'),view=$('catalogue-view');
 let genreQuery='';
 function render(){
 const q=tokens($('query').value),genre=$('genre').value,collection=$('collection').value;
 let items=books.filter(b=>(!genreQuery||normalize(b.genre).includes(genreQuery))&&(!genre||b.genre===genre)&&(!collection||b.collection===collection)&&(!kind.value||(kind.value==='series'?!!group(b):!group(b)))&&q.every(t=>normalize([b.title,b.genre,b.series,b.collection,b.description,group(b)?.name].join(' ')).includes(t)));
 document.querySelectorAll('[data-genre-query]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.genreQuery===genreQuery)));if(sort.value!=='reading')items.sort((a,b)=>(sort.value==='za'?-1:1)*a.title.localeCompare(b.title));
 $('results').replaceChildren();$('status').textContent=items.length+' of '+books.length+' stories';
 if(!items.length){$('results').append(make('p','error','No matching stories. Try fewer filters.'));return;}
 if(sort.value==='reading'){
 for(const s of series){const found=s.titles.map(t=>items.find(b=>b.title===t)).filter(Boolean);if(found.length)$('results').append(world(s,found))}
 for(const c of new Set(items.map(b=>b.collection))){const found=items.filter(b=>b.collection===c&&!group(b));if(!found.length)continue;const section=make('section','collection'),grid=make('div','grid');section.append(make('h2','',c));found.forEach(b=>grid.append(card(b)));section.append(grid);$('results').append(section);}
 }else{const grid=make('div','grid');items.forEach(b=>grid.append(card(b)));$('results').append(grid);}
 }
 for(const id of ['query','genre','collection','catalogue-sort','catalogue-kind'])$(id).addEventListener(id==='query'?'input':'change',render);
 $('reset').addEventListener('click',()=>{sort.value='az';kind.value='';genreQuery='';render()});
 document.querySelectorAll('[data-genre-query]').forEach(x=>x.addEventListener('click',()=>{genreQuery=x.dataset.genreQuery;$('genre').value='';$('collection').value='';$('query').value='';kind.value='';render()}));$('genre').addEventListener('change',()=>{genreQuery='';render()});$('query').addEventListener('input',()=>{genreQuery='';render()});
 view.addEventListener('click',()=>{const on=root.classList.toggle('list-mode');view.setAttribute('aria-pressed',String(on));view.textContent=on?'Grid view':'List view'});
 document.addEventListener('author:route',e=>{if(e.detail==='books')render()});render();
}
function decorateDetail(){
 const b=books.find(x=>href(x)===location.hash);if(!b)return;
 const copy=$('detail-content').querySelector('.detail>div:last-child');if(!copy||copy.querySelector('.detail-tags'))return;
 const tags=make('div','detail-tags');for(const t of b.genre.split('·').map(x=>x.trim()).filter(Boolean)){const btn=make('button','',t);btn.type='button';btn.addEventListener('click',()=>{$('query').value=t;$('genre').value='';$('collection').value='';$('catalogue-kind').value='';location.hash='books'});tags.append(btn)}copy.insertBefore(tags,copy.querySelector('.synopsis-heading'));
 if(!$('detail-content').querySelector('.detail-related')){const related=books.filter(x=>x!==b&&(x.collection===b.collection||x.genre===b.genre)).slice(0,3);if(related.length){const section=make('section','detail-related'),grid=make('div','grid');section.append(make('h2','page-title','Explore similar themes'));related.forEach(x=>grid.append(card(x)));section.append(grid);$('detail-content').append(section)}}
 // Cover artwork is kept in its original colours; surrounding UI stays neutral.
}
let scale=1,dx=0,dy=0;function atlasControls(){
 const graph=$('atlas-graph');if(graph.querySelector('.atlas-plane'))return;const plane=make('div','atlas-plane');plane.append(...Array.from(graph.childNodes));graph.append(plane);scale=1;dx=dy=0;apply();
 function apply(){plane.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';$('atlas-zoom-label').textContent=Math.round(scale*100)+'%'}
 $('atlas-plus').onclick=()=>{scale=Math.min(2.5,scale+.25);apply()};$('atlas-minus').onclick=()=>{scale=Math.max(1,scale-.25);if(scale===1)dx=dy=0;apply()};$('atlas-reset').onclick=()=>{scale=1;dx=dy=0;apply()};
 let start=null;graph.onpointerdown=e=>{if(e.target.closest('button')||scale===1)return;start=[e.clientX-dx,e.clientY-dy];graph.setPointerCapture(e.pointerId)};graph.onpointermove=e=>{if(start){dx=e.clientX-start[0];dy=e.clientY-start[1];apply()}};graph.onpointerup=graph.onpointercancel=()=>{start=null};
 $('atlas-search').value='';$('atlas-search').oninput=()=>{const q=normalize($('atlas-search').value);plane.querySelectorAll('.atlas-node').forEach(n=>{n.hidden=!!q&&!normalize(n.textContent).includes(q)&&!books.some(b=>b.collection===n.dataset.collection&&normalize(b.title+' '+b.genre).includes(q))})};
}
document.addEventListener('author:ready',()=>{setupCatalogue();if(location.hash.startsWith('#book/'))decorateDetail();if(location.hash==='#atlas')atlasControls()});
document.addEventListener('author:route',e=>{if(e.detail==='detail'&&books.length)decorateDetail();if(e.detail==='atlas'&&books.length)atlasControls()});
})();