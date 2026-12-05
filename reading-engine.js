/* Local, deterministic reading recommendation engine. No external API or personal data. */
(function(root){
const moods=[
{id:'mystery',label:'I want a mystery',terms:['mystery','detective','crime','cybercrime','murder','investigation','whodunit','αστυνομ','μυστήρ'],reasons:'a mystery to unravel'},
{id:'suspense',label:'Keep me on edge',terms:['thriller','suspense','conspiracy','psychological','tension','dark','scary','tense','σασπένς','θρίλερ'],reasons:'tension and unanswered questions'},
{id:'wonder',label:'Take me somewhere impossible',terms:['fantasy','magic','supernatural','myth','space','time','universe','impossible','escape','other world','φαντασ','απόδρα'],reasons:'a departure from the familiar world'},
{id:'romance',label:'Make me fall in love',terms:['romance','love','romantic','relationship','heart','slow-burn','έρωτ','αγάπ'],reasons:'love and human connection'},
{id:'science',label:'Give me something to think about',terms:['science fiction','artificial intelligence','robot','technology','memory','physic','neural','consciousness','science','sci-fi','ai','think','future','ρομποτ','επιστήμ'],reasons:'speculative ideas and difficult questions'},
{id:'emotional',label:'Make me feel something',terms:['historical fiction','family','coming of age','loss','memory','existential','grief','sad','emotional','moving','nostalg','συγκίν','οικογέν'],reasons:'memory, relationships and human choices'}
];
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const contains=(text,term)=>{const a=normalize(text),b=normalize(term);return /^[a-z]+$/.test(b)&&b.length<=3?new RegExp('(?:^|[^a-z])'+b+'(?:$|[^a-z])').test(a):a.includes(b)};
function infer(text){return moods.map(m=>({id:m.id,n:m.terms.reduce((s,t)=>s+(contains(text,t)?1:0),0)})).filter(x=>x.n).sort((a,b)=>b.n-a.n).map(x=>x.id)}
function hasSynopsis(b){return b.description&&!/^(no synopsis|synopsis (and|not) supplied)/i.test(b.description)}
function rank(books,selection,text='',avoid=[],excluded=[]){const selected=[...new Set(selection)].map(id=>moods.find(m=>m.id===id)).filter(Boolean);const inferred=infer(text).map(id=>moods.find(m=>m.id===id));return books.filter(b=>hasSynopsis(b)&&!excluded.includes(b.title)&&!avoid.some(t=>contains(b.genre,t)||contains(b.description,t))).map(b=>{let score=0,matched=[];for(const m of [...new Set([...selected,...inferred])]){let n=0;for(const t of m.terms){if(contains(b.genre,t))n+=4;if(contains(b.collection,t))n+=2;if(contains(b.description,t))n+=1;}if(n){score+=Math.min(n,20)*(selected.includes(m)?2:1);matched.push(m.reasons)}}if(/book ii|book iii|book 2 of|book 3 of|second novel/i.test([b.title,b.series,b.seriesOrder].join(' ')))score-=12;return {book:b,score,reason:matched.join(' and ')||'a different direction from your usual reading'};}).sort((a,b)=>b.score-a.score||a.book.title.localeCompare(b.book.title));}
root.EmmaRecommender={moods,infer,rank,hasSynopsis};})(typeof window==='undefined'?globalThis:window);