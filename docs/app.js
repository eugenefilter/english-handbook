"use strict";
const $=id=>document.getElementById(id);
const byId=new Map(topics.map(t=>[t.id,t]));
const groupMap=new Map(groups.map(g=>[g.id,g]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=id=>'#'+encodeURIComponent(id);
const state={id:'home',open:new Set(['tenses'])};
const icons={clock:'◷',branch:'⌘',layers:'▤',message:'◫',book:'Aa',check:'✓'};
function nav(){ $('nav').innerHTML='<a class="nav-home '+(state.id==='home'?'active':'')+'" href="#home" '+(state.id==='home'?'aria-current="page"':'')+'>⌂ &nbsp; Обзор</a>'+ '<a class="nav-home '+(state.id==='review'?'active':'')+'" href="#review">↻ &nbsp; Повторение</a>'+groups.map(g=>{
const ts=topics.filter(t=>t.group===g.id);const active=state.open.has(g.id);
return '<div><button class="nav-group" data-group="'+g.id+'" aria-expanded="'+active+'">'+esc(g.title)+'<span class="chevron">⌄</span></button><div class="nav-links" '+(!active?'hidden':'')+'><a class="nav-link '+(state.id===g.id?'active':'')+'" href="'+hash(g.id)+'">Все темы</a>'+ts.map(t=>'<a class="nav-link '+(state.id===t.id?'active':'')+'" href="'+hash(t.id)+'" '+(state.id===t.id?'aria-current="page"':'')+'>'+esc(t.title)+'</a>').join('')+'</div></div>';
}).join('');
$('nav').querySelectorAll('button[data-group]').forEach(b=>b.onclick=()=>{const id=b.dataset.group;state.open.has(id)?state.open.delete(id):state.open.add(id);nav();$('nav').querySelector('[data-group="'+id+'"]').focus()});
}
function listLink(t){return '<a class="quick-link" href="'+hash(t.id)+'"><span>'+esc(t.title)+'<small>'+esc(t.meaning)+'</small></span><span class="chevron-next" aria-hidden="true">›</span></a>'}
function section(id,title,inner){return '<section class="section" id="sec-'+id+'"><h2>'+esc(title)+'</h2>'+inner+'</section>'}
function crumbs(group,title=''){return '<div class="breadcrumb"><a href="#home">Справочник</a><span> / </span>'+(group?(title?'<a href="'+hash(group.id)+'">'+esc(group.title)+'</a><span> / </span>':esc(group.title)):'')+esc(title)+'</div>'}
function pluralTopics(n){return n%100>=11&&n%100<=14?'тем':n%10===1?'тема':n%10>=2&&n%10<=4?'темы':'тем'}
function showHome(){
$('article').innerHTML='<div class="hero"><h1>Английский A2–B1</h1><p class="subtitle">Справочник по пройденным темам: правила, короткие примеры с переводом и разбор ошибок. Найди нужную конструкцию и освежи знания.</p></div>'+
section('groups','Разделы','<div class="group-grid">'+groups.map(g=>'<a class="group-card" href="'+hash(g.id)+'"><div class="group-icon" aria-hidden="true">'+icons[g.icon]+'</div><h3>'+esc(g.title)+'</h3><p>'+esc(g.description)+'</p><small>'+topics.filter(t=>t.group===g.id).length+' '+pluralTopics(topics.filter(t=>t.group===g.id).length)+'</small></a>').join('')+'</div>')+
section('review','Стоит повторить','<div class="quick-list">'+['perfect-vs-past','conditionals-compare','used-to','figure-out','manage-to','mistake-bass'].map(id=>listLink(byId.get(id))).join('')+'</div>');
}

function showReview(){
 $('article').innerHTML=crumbs(null,'Повторение')+'<h1>Повторение</h1><p class="subtitle">Выбери урок и проверь себя. Нажми на карточку, чтобы увидеть значение и пример.</p><div class="review-filters" style="display:flex;flex-wrap:wrap;gap:12px"><label>Урок <select id="reviewLesson"><option value="">Все уроки</option>'+reviewLessons.slice().reverse().map(l=>'<option value="'+l.id+'">Lesson '+l.id+' — '+esc(l.title)+'</option>').join('')+'</select></label><label>Период <select id="reviewDate"><option value="">Все даты</option><option value="1">Сегодня</option><option value="7">7 дней</option><option value="30">30 дней</option></select></label><label>Тип <select id="reviewType"><option value="">Всё</option><option value="vocab">Слова</option><option value="phrases">Выражения</option><option value="grammar">Грамматика</option></select></label></div><p id="reviewCount" aria-live="polite"></p><div id="reviewList" class="example-list"></div>';
 const render=()=>{
 const lesson=$('reviewLesson').value,period=Number($('reviewDate').value),type=$('reviewType').value;
 const now=new Date();const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const selected=reviewLessons.filter(l=>{const d=new Date(l.date+'T00:00:00');const days=Math.round((today-d)/86400000);return (!lesson||String(l.id)===lesson)&&(!period||(days>=0&&days<period))});
 const ids=[...new Set(selected.flatMap(l=>l.topics))];
 const ts=ids.map(id=>byId.get(id)).filter(t=>t&&(!type||(type==='grammar'?!['vocab','phrases'].includes(t.group):t.group===type)));
 $('reviewCount').textContent=ts.length+' '+pluralTopics(ts.length);
 $('reviewList').innerHTML=ts.length?ts.map(t=>'<div class="example"><details><summary style="cursor:pointer;font-weight:650" lang="en">'+esc(t.title)+'</summary><p class="example-ru">'+esc(t.meaning)+'</p><p class="example-en" lang="en">'+esc(t.examples[0]?.[0]||t.rule)+'</p><p class="example-ru">'+esc(t.examples[0]?.[1]||'')+'</p></details><a style="color:var(--accent);font-size:.85rem" href="'+hash(t.id)+'">Открыть статью →</a></div>').join(''):'<p class="empty">Нет материала для выбранных фильтров.</p>';
 };
 ['reviewLesson','reviewDate','reviewType'].forEach(id=>{$(id).style.cssText='font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:6px;max-width:100%';$(id).onchange=render});
 if(reviewLessons.length)$('reviewLesson').value=String(reviewLessons[reviewLessons.length-1].id);
 render();
}

function showGroup(g){$('article').innerHTML=crumbs(g)+'<h1>'+esc(g.title)+'</h1><p class="subtitle">'+esc(g.description)+'</p>'+section('topics','Все темы','<div class="topic-list">'+topics.filter(t=>t.group===g.id).map(listLink).join('')+'</div>')}
function showTopic(t){
const g=groupMap.get(t.group),i=topics.indexOf(t);
$('article').innerHTML=crumbs(g,t.title)+'<h1>'+esc(t.title)+'</h1>'+(t.ipa?'<p class="ipa" lang="en" style="font-size:1.04rem;color:var(--muted);margin:0 0 .4rem" title="American English IPA">'+esc(t.ipa)+'</p>':'')+'<p class="subtitle">'+esc(t.meaning)+'</p><div class="formula" id="sec-formula"><span class="formula-label">Формула</span><code>'+esc(t.rule)+'</code></div>'+
section('usage','Когда использовать','<ul class="notes">'+t.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>')+
section('examples','Примеры','<div class="example-list">'+t.examples.map(([en,ru])=>'<div class="example"><div class="example-en" lang="en">'+esc(en)+'</div><div class="example-ru">'+esc(ru)+'</div></div>').join('')+'</div>')+
(t.mistake?section('mistakes','На что обратить внимание','<div class="mistake"><strong>Ошибка / различие</strong><p>'+esc(t.mistake)+'</p></div>'):'')+
(t.related.length?section('related','Связанные темы','<div class="related">'+t.related.map(id=>byId.get(id)).filter(Boolean).map(r=>'<a href="'+hash(r.id)+'">'+esc(r.title)+'</a>').join('')+'</div>'):'')+
'<div class="article-pager">'+(i>0?'<a href="'+hash(topics[i-1].id)+'"><small>Предыдущая тема</small>'+esc(topics[i-1].title)+'</a>':'<span></span>')+(i<topics.length-1?'<a href="'+hash(topics[i+1].id)+'"><small>Следующая тема</small>'+esc(topics[i+1].title)+'</a>':'<a href="#home"><small>Все разделы</small>Обзор</a>')+'</div>';
}
function setToc(){const sections=Array.from($('article').querySelectorAll('[id^="sec-"]'));$('toc').innerHTML=sections.length?'<strong>На этой странице</strong>'+sections.map(s=>'<a href="#" data-section="'+s.id+'">'+esc(s.querySelector('h2,.formula-label').textContent)+'</a>').join(''):'';$('toc').querySelectorAll('[data-section]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.dataset.section).scrollIntoView({block:'start'})})}
function closeMenu(){ $('sidebar').classList.remove('open');$('overlay').hidden=true;$('menuToggle').setAttribute('aria-expanded','false')}
function route(){let id;try{id=decodeURIComponent(location.hash.slice(1))||'home'}catch{id='home'};if(id!=='review'&&!byId.has(id)&&!groupMap.has(id))id='home';state.id=id;
if(id==='review'){showReview();document.title='Повторение — English Handbook'}else if(byId.has(id)){const t=byId.get(id);state.open.add(t.group);showTopic(t);document.title=t.title+' — English Handbook'}else if(groupMap.has(id)){state.open.add(id);showGroup(groupMap.get(id));document.title=groupMap.get(id).title+' — English Handbook'}else{showHome();document.title='English Handbook — A2–B1'}
nav();setToc();closeMenu();window.scrollTo(0,0);
const active=$('nav').querySelector('.nav-link.active');if(active){const sb=$('sidebar');if(active.offsetTop<sb.scrollTop||active.offsetTop>sb.scrollTop+sb.clientHeight-45)sb.scrollTop=Math.max(0,active.offsetTop-130)}
}
const normalize=s=>String(s??'').toLowerCase().replace(/ё/g,'е').replace(/[’‘]/g,"'").replace(/[^a-zа-я0-9'\s]/g,' ').replace(/\s+/g,' ').trim();
const words=s=>normalize(s).split(' ').filter(Boolean);
const stopWords=new Set('я ты он она оно мы вы они меня тебя его ее нас вас их мой моя мои твой наш ваш это этот эта эти тот та те той того такой как что кто чем к с со в во на по у от до за из для о об при через и или а но же ли бы не ни be am is are was were the a an of in on at for and or to i you he she we they it my your our their'.split(' '));
const commonPrefix=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i};
function tokenWeight(term,token){
 if(term===token)return 1;
 if(term.length>=3&&token.startsWith(term))return .88;
 if(/^[а-я]+$/.test(term)&&/^[а-я]+$/.test(token)){
   const shared=commonPrefix(term,token);
   if(shared>=5&&shared>=Math.ceil(Math.min(term.length,token.length)*.60))return .75;
 }
 return 0;
}
const index=topics.map(t=>{
 const primary=normalize(t.title+' '+t.meaning), detail=normalize([t.rule,...t.notes,...t.examples.flat(),t.mistake,groupMap.get(t.group).title].join(' '));
 return {t,title:normalize(t.title),primary,detail,pWords:words(primary),dWords:words(detail)};
});
function rankTopics(raw){
 const q=normalize(raw);if(!q)return [];
 const all=words(q),significant=[...new Set(all.filter(w=>!stopWords.has(w)))];
 const terms=significant.length?significant:all;
 const hasConditional=/(?:^|\s)(?:если бы|(?:я|ты|он|она|мы|вы|они) бы(?: не)?|бы не)(?:\s|$)/.test(q);
 const hasPast=/(?:^|\s)(?:вчера|раньше|утром|назад|прошл[а-я]*)(?:\s|$)/.test(q);
 const pastConditional=hasConditional&&hasPast;
 return index.map(({t,title,primary,detail,pWords,dWords})=>{
   let score=0, matched=0;
   for(const term of terms){
     let p=0,d=0;
     for(const token of pWords)p=Math.max(p,tokenWeight(term,token));
     for(const token of dWords)d=Math.max(d,tokenWeight(term,token));
     if(p||d){matched++;score+=p?18*p:4*d}
   }
   if(title===q)score+=100;
   else if(title.includes(q))score+=35;
   if(primary.includes(q))score+=28;
   else if((' '+detail+' ').includes(' '+q+' '))score+=15;
   if(hasConditional){
     if(t.id==='third-conditional')score+=pastConditional?25:10;
     if(t.id==='second-conditional')score+=pastConditional?5:10;
     if(t.id==='conditionals-compare')score+=pastConditional?10:12;
   }
   if(!significant.length&&!hasConditional&&!primary.includes(q)&&!detail.includes(q))return null;
   if(!matched&&!score)return null;
   // For multiword queries, prefer relevant lexical matches without requiring every word in one article.
   score+=matched/terms.length*6;
   return {t,score,matched};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||b.matched-a.matched).slice(0,24);
}
function search(){
const q=normalize($('query').value);if(!q){$('results').innerHTML='<p class="empty">Введи слово или фразу. Например: <b>Past Perfect</b>, <b>привыкнуть</b>, <b>мы бы не столкнулись</b>.</p>';return}
const matches=rankTopics(q);
$('results').innerHTML=matches.length?matches.map(({t})=>'<a class="result" href="'+hash(t.id)+'"><b>'+esc(t.title)+'</b><small>'+esc(t.meaning)+' · '+esc(groupMap.get(t.group).title)+'</small></a>').join(''):'<p class="empty">Ничего не найдено. Попробуй другое слово или более короткую фразу.</p>';
}
function openSearch(){if(!$('searchDialog').open)$('searchDialog').showModal();$('query').focus();search()}
$('searchTrigger').addEventListener('click',openSearch);$('closeSearch').onclick=()=>$('searchDialog').close();$('query').oninput=search;
$('results').onclick=e=>{if(e.target.closest('a'))$('searchDialog').close()};
$('query').onkeydown=e=>{if(e.key==='Enter'){const a=$('results').querySelector('a');if(a){e.preventDefault();a.click()}}else if(e.key==='ArrowDown'){const a=$('results').querySelector('a');if(a){e.preventDefault();a.focus()}}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}else if(e.key==='Escape')closeMenu()});
$('searchDialog').addEventListener('click',e=>{if(e.target===$('searchDialog'))$('searchDialog').close()});
$('menuToggle').onclick=()=>{const open=!$('sidebar').classList.contains('open');if(open){$('sidebar').classList.add('open');$('overlay').hidden=false;$('menuToggle').setAttribute('aria-expanded','true')}else closeMenu()};$('overlay').onclick=closeMenu;
function setTheme(theme){document.documentElement.dataset.theme=theme;$('theme').setAttribute('aria-label',theme==='dark'?'Включить светлую тему':'Включить тёмную тему');try{localStorage.setItem('handbook-theme',theme)}catch{}}
let saved;try{saved=localStorage.getItem('handbook-theme')}catch{}setTheme(saved==='dark'||saved==='light'?saved:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
window.addEventListener('hashchange',route);route();
