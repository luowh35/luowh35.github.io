'use strict';
const $=s=>document.querySelector(s), root=$('#root'), finder=$('#finder');
const paths={
 molecule:'<circle cx="12" cy="8" r="4"/><circle cx="4" cy="17" r="2.5"/><circle cx="20" cy="17" r="2.5"/><path d="m6 15 3.3-4m5.4 0 3.3 4"/>',
 trace:'<path d="M2 12h4.5L9 4l5 16 3-10 1.5 2H22"/>',
 book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
 university:'<path d="M2 8l10-5 10 5H2Zm3 3v6m4.7-6v6m4.6-6v6m4.7-6v6M3 20h18"/>',
  search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.1 16.1 5 5"/>',
  sun:'<circle cx="12" cy="12" r="4.1"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M20.7 13a9 9 0 0 1-10-10 9.2 9.2 0 1 0 10 10Z"/>',
  github:'<path d="M9 22v-3.1C5 20.1 5 16.8 3.4 16M15 22v-3.8c0-1-.3-1.7-.9-2.1 3-.4 6.3-1.5 6.3-7.1 0-1.4-.5-2.6-1.4-3.5.2-.5.6-1.8-.1-3.5 0 0-1.1-.3-3.8 1.4a13.6 13.6 0 0 0-6.2 0C6.2 1.7 5.1 2 5.1 2c-.7 1.7-.3 3-.1 3.5C4.1 6.4 3.6 7.6 3.6 9c0 5.6 3.3 6.7 6.3 7.1-.6.4-.9 1.1-.9 2.1v2"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',
  out:'<path d="M6 18 18 6M6 6h12v12"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3" stroke-width="2"/>',
  file:'<path d="M14 2H5.5A1.5 1.5 0 0 0 4 3.5v17A1.5 1.5 0 0 0 5.5 22h13a1.5 1.5 0 0 0 1.5-1.5V8Z M14 2v6h6M8 12h8m-8 4h6"/>',
  save:'<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V22l-7-4.7L5 22V4.5A1.5 1.5 0 0 1 6.5 3Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  link:'<path d="m10 14 4-4M7 11 5 13a4.25 4.25 0 1 0 6 6l2-2m4-4 2-2a4.25 4.25 0 1 0-6-6l-2 2"/>'
};
const svg=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(x=>x.outerHTML=svg(x.dataset.icon,x.dataset.icon==='github'?21:17));
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const read=k=>{try{return localStorage.getItem('wn-'+k)}catch{return null}};
function persist(k,v){try{localStorage.setItem('wn-'+k,v);return true}catch{return false}}
const requestedLang=new URLSearchParams(location.search).get('lang');
let english=(['en','zh'].includes(requestedLang)?requestedLang:read('lang'))!=='zh';
const language=()=>english?'en':'zh';
const localTitle=item=>english&&item.titleEn?item.titleEn:item.title;
function languageURL(){
 const url=new URL(location.href);
 url.searchParams.set('lang',language());
 return url.href
}
const tr=(zh,en)=>english?en:zh;
const saved=new Set((read('saved')||'').split(',').filter(Boolean));
let notes=[],courses=[],progress,active,position,main,topics,notice,texLoaded;
const get=id=>notes.find(n=>n.id===id);
const getCourse=id=>courses.find(c=>c.id===id);
const openNote=n=>'#note/'+n.id;
function lessonLabel(value){
 const n=String(value),parts=n.match(/^(\d+)\.(\d+)$/);
 return tr(parts?'第 '+parts[1]+' 讲第 '+parts[2]+' 节':/^\d+$/.test(n)?'第 '+n+' 讲':n,'Lecture '+n)
}
function termLabel(term){
 if(!term||english)return term;
 return term.replace(/^(Spring|Fall) (\d{4})$/,(_,season,year)=>year+' 年'+(season==='Spring'?'春季':'秋季'))
}
const number=n=>String(n).padStart(2,'0');
const level=n=>parseInt(n.lesson,10);
const cmp=(a,b)=>a.lesson.localeCompare(b.lesson,'en',{numeric:true});
const sortDate=(a,b)=>b.date.localeCompare(a.date)||b.rank-a.rank;
function notify(s){clearTimeout(notice);$('#toast').textContent=s;notice=setTimeout(()=>$('#toast').textContent='',2100)}
function star(n){
 const on=saved.has(n.id),msg=tr((on?'取消收藏':'收藏')+'《'+n.title+'》',(on?'Remove bookmark for ':'Bookmark ')+n.title);
 return `<button data-save="${n.id}" class="icon bookmark" aria-pressed="${on}" aria-label="${esc(msg)}" title="${esc(msg)}">${svg('save',18)}</button>`
}
const light=()=>document.documentElement.dataset.theme==='light';
const demoSrc=file=>file+'?theme='+(light()?'light':'dark')+'&lang='+language();
function theme(redraw=true){
 const t=$('#theme');t.innerHTML=svg(light()?'moon':'sun',20);t.title=light()?tr('切换到深色','Dark mode'):tr('切换到浅色','Light mode');t.setAttribute('aria-label',t.title);
 if(!redraw)return;
 artist?.draw();
 document.querySelectorAll('iframe[data-demo]').forEach(i=>i.src=demoSrc(i.dataset.demo));
 drawWave();
}
$('#theme').onclick=()=>{document.documentElement.dataset.theme=light()?'dark':'light';persist('theme',document.documentElement.dataset.theme);theme()};
$('#up').onclick=()=>window.scrollTo(0,0);
// Static perspective plot. Repaint only when its display size or palette changes.
function drawWave(){
 const cv=$('#wave');if(!cv||!cv.offsetWidth)return;
 const W=cv.width=Math.round(cv.offsetWidth*Math.min(devicePixelRatio||1,2)),H=cv.height=Math.round(W*.51),g=cv.getContext('2d');
 g.scale(W/540,H/275.4);g.lineJoin='round';g.lineWidth=.98;
 const col=light()?'25,126,139':'102,207,220';
 const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
 const project=(u,v)=>{
   const x=u*.84-v*.54,y=u*.54+v*.84,r=Math.sqrt(x*x+y*y),k=1+.025*y;
   const h=Math.exp(-.15*r*r)*Math.cos(2.46*r)*40+89*Math.exp(-1.04*r*r);
   return [270+x*43*k,145+y*16.5*k-h*k]
 };
 const n=48;let last;
 for(let j=0;j<=n;j++){
   const line=[];
   for(let i=0;i<=n;i++)line.push(project(-4+8*i/n,-4+8*j/n));
   if(last){
    g.beginPath();line.forEach(([x,y])=>g.lineTo(x,y));for(let i=n;i>=0;i--)g.lineTo(...last[i]);g.closePath();g.fillStyle=bg;g.fill();
    g.beginPath();for(let i=0;i<=n;i++){g.moveTo(...line[i]);g.lineTo(...last[i])}
    g.strokeStyle=`rgba(${col},.53)`;g.stroke()
   }
   g.beginPath();line.forEach(([x,y])=>g.lineTo(x,y));g.strokeStyle=`rgba(${col},.72)`;g.stroke();last=line
 }
 g.globalCompositeOperation='destination-in';g.translate(270,144);g.scale(1,.73);
 const mask=g.createRadialGradient(0,0,45,0,0,257);mask.addColorStop(0,'#000');mask.addColorStop(.52,'rgba(0,0,0,.8)');mask.addColorStop(1,'transparent');g.fillStyle=mask;g.fillRect(-280,-280,560,560)
}
let af;window.addEventListener('resize',()=>{cancelAnimationFrame(af);af=requestAnimationFrame(drawWave)});
function sectionTitle(label,extra=''){return `<div class="section-title"><h2>${label}</h2>${extra}</div>`}
function row(n){
 const c=getCourse(n.course),p=level(n)>level(progress.positions[n.course]||{lesson:'0'});
 return `<div class="note-row"><a href="${openNote(n)}"><span class="doc">${svg('file',20)}</span><span class="note-desc"><strong>${esc(n.title)}</strong><small>${esc(c.code)} <span>·</span> ${esc(lessonLabel(n.lesson))}</small></span><time>${n.date?esc(n.date.replaceAll('-','.')):p?tr('预习','Preview'):n.sections?tr('课堂笔记','Lecture'):tr('专题','Topic')}</time></a>${star(n)}</div>`
}
function home(){
 const n=get(position.note)||main.find(x=>x.course===active.id&&level(x)===level(position)),L=level(position);
 const recents=notes.filter(x=>x.date).sort(sortDate).slice(0,4);
 const before=Math.max(1,Math.min(L-1,active.total-4));
 const nearby=main.filter(x=>x.course===active.id&&level(x)>=before&&level(x)<before+5);
 return `<section class="hero"><div class="intro">
 <div class="eyebrow"><em>${tr('当前课程','Studying')}</em><span>/</span> ${esc(active.code)} · ${esc(localTitle(active))}</div>
 <h1>${esc(english&&position.subtitle?position.subtitle:position.title)}</h1>
 <p>${esc(lessonLabel(position.lesson))}</p>
 <div class="actions"><a class="btn primary" href="${n?openNote(n):'#notes'}">${tr('继续学习','Continue')} ${svg('arrow',17)}</a><a class="btn" href="#notes">${svg('list',16)} ${tr('课程目录','Course index')}</a></div>
 </div><canvas id="wave" width="540" height="275" aria-hidden="true"></canvas></section>
 <div class="columns"><section>${sectionTitle(tr('最近笔记','Recent notes'),more('notes',tr('全部笔记','View all')))}
 ${recents.map(row).join('')}</section>
 <aside>${sectionTitle(tr('学习进度','Progress'))}
 <div class="meter"><div><strong>${esc(active.code)}</strong><span>${tr('第 <b>'+L+'</b> 讲，共 '+active.total+' 讲','Lecture <b>'+L+'</b> / '+active.total)}</span></div>
 <div class="steps" role="img" aria-label="${tr(`当前进度为第 ${L} 讲，共 ${active.total} 讲`,`Lecture ${L} of ${active.total}`)}">${Array.from({length:active.total},(_,i)=>`<i class="${i+1===L?'now':i<L?'past':''}"></i>`).join('')}</div></div>
 <div class="nearby">${nearby.map(v=>`<a href="${openNote(v)}" class="${level(v)===L?'current':''}"><small>L${number(v.lesson)}</small><span>${esc(v.title)}</span>${level(v)===L?'<i></i>':svg('next',15)}</a>`).join('')}</div>
 </aside></div>`
}

// Course illustrations share the thin wireframe style of the home page.
function courseMark(id){
 let figure='';
 if(id==='qm2'){
  for(let i=1;i<=5;i++)figure+='<ellipse cx="60" cy="60" rx="'+(i*7)+'" ry="41"/>';
  for(let i=-3;i<=3;i++)figure+='<ellipse cx="60" cy="'+(60+i*10)+'" rx="'+Math.sqrt(41**2-(i*10)**2).toFixed(2)+'" ry="8"/>';
  figure='<g transform="rotate(18 60 60)" opacity=".53">'+figure+'<circle cx="60" cy="60" r="41"/><path d="M60 4v112 M6 60h108" stroke-dasharray="3 4"/></g><path stroke-width="2" d="M60 60 99 23l-4 12m4-12-12 3"/><circle fill="currentColor" cx="60" cy="60" r="3"/>';
 }else if(id==='gt'){
  for(let i=0;i<8;i++)figure+='<path opacity="'+(i===0?1:.45)+'" transform="rotate('+i*7.5+' 60 60)" d="M60 13 101 36.5v47L60 107 19 83.5v-47Z"/>';
  figure+='<path d="M60 13v94M19 36.5l82 47M19 83.5l82-47M60 13l41 70.5H19ZM60 107l41-70.5H19Z"/>';
 }else{
  for(let i=-10;i<=10;i++){
   let line='';
   for(let j=-22;j<=22;j++){
    const x=j*2.7,y=i*2.7,v=59+y*.94+Math.cos(x*.13+y*.066)*Math.exp(-x*x/1500-y*y/1000)*33;
    line+=(j===-22?'M':' ')+(60+x).toFixed(1)+' '+v.toFixed(1);
   }
   figure+='<path d="'+line+'"/>';
  }
  figure='<g transform="rotate(-18 60 60)">'+figure+'</g>';
 }
 return '<svg class="course-art" aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width=".92">'+figure+'</svg>'
}
// Reading groups, independent of the number of source videos in a lecture.
const qm2Parts=[
 [1,2,'波动力学','Wave mechanics'],[3,4,'斯特恩–盖拉赫实验与自旋','Stern–Gerlach and spin'],
 [5,11,'向量空间、算符与测量','Vector spaces, operators and measurement'],
 [12,17,'动力学与二能级系统','Dynamics and two-level systems'],
 [18,20,'多粒子系统与张量积','Many particles and tensor products'],
 [21,26,'角动量及其耦合','Angular momentum and coupling']
].map(([from,to,title,titleEn])=>({from,to,title,titleEn}));
const courseURL=(id,tab='lecture')=>'#notes/'+encodeURIComponent(id)+(tab==='topics'?'/topics':'');
let filterText='',filterKey='';
function library(){
 const [,id,kind]=current().split('/');
 const c=courses.find(x=>encodeURIComponent(x.id)===id)||active;
 const tab=kind==='topics'?'topics':'lecture',spot=progress.positions[c.id];
 const lectures=main.filter(n=>n.course===c.id),extras=topics.filter(n=>n.course===c.id);
 const focus=spot&&get(spot.note),complete=!!spot?.completed;
 // A published note or a planned lesson never counts as watched.
 const done=complete?Number(c.total):Number(spot?.completedThrough);
 const tally=Number.isFinite(done)&&c.total>0;
 const parts=c.parts?.length?c.parts:c.id==='qm2'?qm2Parts:[];
 const key=c.id;
 if(filterKey!==key){filterKey=key;filterText=''}
 const cards=courses.map(item=>{
  const count=main.filter(n=>n.course===item.id).length;
  return `<a class="course-card" aria-label="${esc(item.code+' · '+localTitle(item))}" href="${courseURL(item.id)}" ${item===c?'aria-current="true"':''}>
   ${courseMark(item.id)}<span>${esc(item.code)}</span><strong>${esc(localTitle(item))}</strong>
   <small>${tr('已收录 '+count+' 讲',count+(count===1?' lecture':' lectures'))}</small></a>`
 }).join('');
 const item=n=>{
  const isTopic=!n.sections,now=!complete&&spot?.note===n.id;
  const seen=!isTopic&&tally&&(complete||level(n)<=done);
  const numberText=isTopic?n.lesson:number(n.lesson);
  const label=now?tr(/待看$/.test(spot.title)?'下一讲':'当前进度','Current'):seen?tr('已看完','Watched'):'';
  const size=n.sections?.length;
  return `<div class="entry${now?' at-position':''}" data-entry="${esc(n.id)}">
   <a href="${openNote(n)}"><span class="entry-no">L${esc(numberText)}</span>
    <span class="entry-title"><strong>${esc(n.title)}</strong>
    ${label?`<small class="entry-status">${seen?'✓ ':''}${label}</small>`:''}</span>
    ${demos[n.id]?'<span class="has-lab" title="'+tr('含互动演示','Interactive demo')+'">'+svg('trace',18)+'</span>':''}
    ${size>1?'<small class="size">'+size+tr(' 节',' sections')+'</small>':''}
   </a>${star(n)}</div>`
 };
 const remaining=new Set(lectures);
 const groups=parts.map((p,i)=>{
  const arr=lectures.filter(n=>remaining.has(n)&&level(n)>=p.from&&level(n)<=p.to);
  arr.forEach(n=>remaining.delete(n));
  if(!arr.length)return '';
  return `<details class="unit" open><summary><span>${number(i+1)}</span><strong>${esc(localTitle(p))}</strong>${svg('next',16)}</summary>${arr.map(item).join('')}</details>`
 }).join('')+[...remaining].map(item).join('');
 const button=(which,title,count)=>`<a data-scope="${which}" href="${courseURL(c.id,which)}" ${tab===which?'aria-current="page"':''}>${title} <span>${count}</span></a>`;
 const searchLabel=tr('搜索本课程的笔记','Search this course');
 const list=tab==='lecture'?groups:extras.map(item).join('');
 return `<div class="catalog">
  <div class="catalog-heading"><h1>${tr('课程目录','Course index')}</h1>
   <label class="catalog-search">${svg('search',16)}<input type="search" id="catalog-query" autocomplete="off" placeholder="${searchLabel}" aria-label="${searchLabel}" value="${esc(filterText)}"></label></div>
  <div class="course-shelf">${cards}</div>
  <div class="catalog-layout" data-course="${esc(c.id)}">
   <aside class="course-info">
    <div class="course-context">${esc(localTitle(c))}</div>
    <div class="course-by">${[c.teacher,termLabel(c.term)].filter(Boolean).map(esc).join(' · ')}</div>
    ${spot?`<div class="course-progress">
     <div>${complete?tr('已学完','Completed'):tally?tr('已看完','Watched'):tr('当前进度','Position')}<b>${tally?done+' / '+c.total:'L'+esc(number(spot.lesson))}</b></div>
     ${tally?`<div class="segments" aria-hidden="true">${Array.from({length:Math.min(100,c.total)},(_,i)=>'<i class="'+(i<done?'filled':'')+'"></i>').join('')}</div>`:''}
    </div>`:''}
    ${focus?`<a class="resume" href="${openNote(focus)}">${complete?tr('回顾','Review'):tr('继续学习','Continue')} · L${esc(number(focus.lesson))} ${svg('arrow',16)}</a>`:''}
   </aside>
   <section class="course-entries">
    <div class="catalog-tabs">${button('lecture',tr('课程笔记','Lectures'),lectures.length)}${button('topics',tr('专题笔记','Topics'),extras.length)}
     ${tab==='lecture'&&groups.includes('<details')?`<button id="fold-units"></button>`:''}</div>
    <div id="catalog-list">${list}</div>
    <p id="catalog-empty" role="status" hidden></p>
   </section>
  </div></div>`
}
function initLibrary(){
 const field=$('#catalog-query'),empty=$('#catalog-empty'),fold=$('#fold-units');
 const groups=[...root.querySelectorAll('.unit')];
 const id=$('.catalog-layout').dataset.course;
 const scopes=[...root.querySelectorAll('[data-scope]')].map(el=>[el.querySelector('span'),(el.dataset.scope==='lecture'?main:topics).filter(n=>n.course===id)]);
 const rows=[...root.querySelectorAll('[data-entry]')].map(el=>[el,get(el.dataset.entry)]);
 const updateFold=()=>{
  if(!fold)return;
  fold.hidden=!groups.some(g=>!g.hidden);
  fold.textContent=groups.some(g=>!g.hidden&&g.open)?tr('全部收起','Collapse all'):tr('全部展开','Expand all')
 };
 if(fold)fold.onclick=()=>{
  const open=!groups.some(g=>!g.hidden&&g.open);
  groups.forEach(g=>{if(!g.hidden)g.open=open});updateFold()
 };
 groups.forEach(g=>g.ontoggle=updateFold);
 function filter(){
  filterText=field.value;
  const terms=filterText.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches=n=>terms.every(t=>/^l0?\d+(?:\.\d+)?$/.test(t)?Number(t.slice(1))===Number(n.lesson):n.text.includes(t));
  for(const [el,n] of rows)el.hidden=!matches(n);
  for(const [badge,items] of scopes)badge.textContent=items.filter(matches).length;
  for(const g of groups){
   g.hidden=!g.querySelector('[data-entry]:not([hidden])');
   if(terms.length&&!g.hidden)g.open=true
  }
  empty.hidden=rows.some(([el])=>!el.hidden);
  empty.textContent=rows.length?tr('没找到相关笔记，换个关键词试试。','No matches. Try another keyword.'):tr('这里还没有笔记。','No notes in this section yet.');
  updateFold()
 }
 field.oninput=filter;filter()
}
function favorites(){
 const arr=notes.filter(n=>saved.has(n.id));
 return `<section class="page listpage"><div class="crumb"><a href="#study">${titleOf('study')}</a> · ${titleOf('saved')}</div><h1>${tr('我的收藏','Bookmarks')}</h1><p class="meta">${tr('共 '+arr.length+' 篇',arr.length+(arr.length===1?' note':' notes'))} · ${tr('仅保存在当前浏览器','Saved in this browser only')}</p>${arr.map(row).join('')||'<p class="empty">'+tr('点击笔记旁的书签图标，就能把笔记收藏到这里。','Use the bookmark icon next to a note to save it here.')+'</p><a class="btn" href="#notes">'+tr('浏览课程目录','Browse notes')+' '+svg('arrow')+'</a>'}</section>`
}
const demos={
 'gt-lec-00':['rotations','旋转顺序与自旋态','Swap two rotations and explore a spin-½ state'],
 'lec-03':['compton','光子的散射角与电子的反冲方向','Change the scattering angle and follow the recoil'],
 'lec-10':['ring','圆环定态的相位与概率密度','Phase and probability density on a ring'],
 'lec-11':['box','调节能量，观察波函数如何变化','Find the energies that fit between the walls'],
 'lec-12':['shooting','打靶法与无穷远处的边界条件','Vary the trial energy and watch the tail'],
 'lec-21':['angular','球谐函数的相位与概率密度','Rotate a spherical harmonic and compare phase with density']
};
demos['qm-21-1']=demos['qm-21-2']=demos['lec-21'];demos['qm-03']=demos['lec-03'];
function inline(s){
 return s.split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((w,i)=>{
  if(!(i%2))return esc(w);
  if(w[0]==='$')return '<span data-tex>'+esc(w.slice(1,-1))+'</span>&#8288;';
  return w[0]==='*'?'<strong>'+esc(w.slice(2,-2))+'</strong>':'<code>'+esc(w.slice(1,-1))+'</code>'
 }).join('')
}
// Older notes sometimes put a single dollar sign on its own line.
function displayMath(body){return body.replace(/^\$\r?$/gm,()=>'$$')}
function prose(body){
 let i=0;
 return displayMath(body).trim().split(/(\$\$[\s\S]+?\$\$)|\n\s*\n/).filter(Boolean).map(s=>{
 const t=s.trim();if(!t)return '';
 if(t.startsWith('$$'))return '<div class="eq" data-tex>'+esc(t.slice(2,-2))+'</div>';
 if(/^#+\s/.test(t))return `<h2 id="s${i++}">${inline(t.replace(/^#+\s*/,''))}</h2>`;
 if(/^[-*] /.test(t))return '<ul>'+t.replace(/^[-*] /,'').split(/\n[-*] /).map(x=>'<li>'+inline(x)+'</li>').join('')+'</ul>';
 return '<p>'+inline(t)+'</p>'
 }).join('')
}
function renderMath(){
 if(!texLoaded)texLoaded=new Promise((resolve,reject)=>{
  const css=document.createElement('link'),s=document.createElement('script');
  css.rel='stylesheet';css.href='math/katex.min.css';s.src='math/katex.min.js';s.onload=resolve;s.onerror=()=>{texLoaded=null;reject()};document.head.append(css,s)
 });
 texLoaded.then(()=>{document.querySelectorAll('[data-tex]').forEach(x=>{const value=x.textContent;delete x.dataset.tex;
 try{window.katex.render(value,x,{displayMode:x.tagName==='DIV',strict:'ignore',throwOnError:false,trust:false,maxExpand:500,maxSize:10})}catch{x.textContent=value}
 })}).catch(()=>notify(tr('公式加载失败，暂时显示 LaTeX 源码','Could not load equations. Showing LaTeX source.')))
}
function video(url,txt){return /^https:\/\/ocw\.mit\.edu\//.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener" title="${tr('前往 MIT 公开课观看','Watch on MIT OCW')}">${txt} ${svg('out',15)}</a>`:''}
const resourceTitle=n=>n.readings?tr('参考资料','References'):tr('课程视频','MIT lecture videos');
function resources(n){
 if(n.readings)return n.readings.filter(s=>/^https:\/\//.test(s.url)).map(s=>
  `<a href="${esc(s.url)}" target="_blank" rel="noopener"><span>[${esc(s.no)}]</span>${esc(s.name)} ${svg('out',15)}</a>`).join('');
 return n.sections?n.sections.map(s=>video(s.url,`<span>${esc(s.no)}</span>${esc(s.name)}`)).join(''):video(n.source,'MIT OCW · '+esc(n.lesson)+' '+esc(n.title))
}
function reader(n){
 const c=getCourse(n.course),whole=!!n.sections;
 const series=(whole?main:topics).filter(x=>x.course===n.course),index=series.indexOf(n),demo=demos[n.id];
 const related=notes.filter(x=>x.course===n.course&&level(x)===level(n)&&x!==n);
 const prev=series[index-1],next=series[index+1],p=progress.positions[n.course];
 const headings=[...n.body.matchAll(/^##\s+(.+)$/gm)].map(x=>x[1]);
 const toc=`<div class="toc"><h3>${tr('本页目录','On this page')}</h3>${headings.map((txt,i)=>`<button data-go="s${i}">${inline(txt)}</button>`).join('')}</div>`;
 const title=whole?c.code+tr('｜Lecture '+n.lesson+' 知识梳理',' · Lecture '+n.lesson):c.code+tr('｜'+lessonLabel(n.lesson),' / Lecture '+n.lesson);
 const shareLabel=tr('复制笔记链接','Copy note link'),downloadLabel=tr('下载 Markdown','Download Markdown');
 return `<div class="page reading"><div class="crumb"><a href="#study">${titleOf('study')}</a> · <a href="${courseURL(n.course,whole?'lecture':'topics')}">${titleOf('notes')}</a> · ${esc(localTitle(c))}</div>
 <div class="readgrid"><article><div class="articlelabel">${esc(title)}${p&&level(n)>level(p)?tr(' · 预习',' · Preview'):''}</div><h1>${esc(n.title)}</h1>
 <div class="articleactions"><span>${whole?n.sections.length+tr(' 个小节',n.sections.length===1?' section':' sections'):tr('专题笔记','Topic note')}${n.date?' · '+esc(n.date):''}</span>
 ${star(n)}<button class="icon" id="share" aria-label="${shareLabel}" title="${shareLabel}">${svg('link')}</button><button class="icon" id="download" aria-label="${downloadLabel}" title="${downloadLabel}">${svg('download')}</button></div>
 ${n.originalOnly?'<p class="meta">This note is available in Chinese.</p>':''}
 <p class="lead" lang="${n.originalOnly?'zh-CN':root.lang}">${inline(n.summary)}</p>
 <details class="mobiletoc"><summary>${tr('本页目录','On this page')}</summary>${toc}</details>
 ${demo?`<details class="demo"><summary>${svg('next',16)} ${tr('互动演示','Interactive')} · ${tr(demo[1],demo[2])}</summary></details>`:''}
 <div class="prose" lang="${n.originalOnly?'zh-CN':root.lang}">${prose(n.body)}</div>
 <section class="resources">${sectionTitle(resourceTitle(n))}${resources(n)}</section>
 ${related.length?`<section class="resources">${sectionTitle(tr('本讲相关笔记','Related notes'))}${related.sort(cmp).map(x=>`<a href="${openNote(x)}"><span>${esc(x.lesson)}</span>${esc(x.title)} ${svg('arrow',15)}</a>`).join('')}</section>`:''}
 <div class="neighbors">${prev?`<a href="${openNote(prev)}">← ${esc(prev.lesson)}<strong>${esc(prev.title)}</strong></a>`:'<span></span>'}${next?`<a href="${openNote(next)}">${esc(next.lesson)} →<strong>${esc(next.title)}</strong></a>`:''}</div></article>
 <aside>${toc}<a class="toc-video" href="${courseURL(n.course)}">${svg('list',15)} ${tr('课程目录','Course index')}</a></aside></div></div>`
}

function initReader(n){
 renderMath();
 $('#download').onclick=()=>{
  const text='# '+n.title+'\n\n'+n.summary+'\n\n'+displayMath(n.body)+'\n\n## '+resourceTitle(n)+'\n\n'+(n.readings||n.sections||[{no:n.lesson,name:n.title,url:n.source}]).map(s=>'- ['+s.no+' '+s.name+']('+s.url+')').join('\n')+'\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));a.download=n.id+'-'+n.title.replace(/[\\/:*?"<>|]/g,'-')+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
 $('#share').onclick=async()=>{try{await navigator.clipboard.writeText(languageURL());notify(tr('笔记链接已复制','Note link copied'))}catch{prompt(tr('复制笔记链接','Copy note link'),languageURL())}};
 const d=$('.demo');
 if(d)d.ontoggle=()=>{
   if(!d.open){d.querySelector('iframe')?.remove();return}
   const [key,zh,en]=demos[n.id],i=document.createElement('iframe');i.title=tr(zh,en);i.lang=document.documentElement.lang;i.dataset.demo=key+'.html';i.src=demoSrc(i.dataset.demo);i.setAttribute('sandbox','allow-scripts');d.append(i)
 };
}
window.addEventListener('message',e=>{
 const i=$('.demo iframe');if(i&&i.contentWindow===e.source&&Number.isFinite(e.data?.size))i.style.height=Math.min(1800,Math.max(100,e.data.size+3))+'px'
});
function current(){return location.hash.slice(1)||'home'}
function here(){return current().startsWith('note/')?get(current().slice(5)):undefined}
let artist=null, loadingNotes, loadError=false;
const progressReady=fetchJSON('progress.json',{cache:'no-cache'}).then(data=>{
 courses=data.courses;progress=data;active=getCourse(data.active);position=data.positions[data.active];
 const spot=$('#spot');if(spot)spot.textContent=locationText()
}).catch(()=>{progress=null});
// Keep links, publication dates, progress and bookmark IDs common to both languages.
let editions;
function selectEdition(){
 if(!editions)return;
 if(!editions[language()]){
  main=topics=undefined;notes=[];loadingNotes=null;return
 }
 notes=editions[language()];
 main=notes.filter(n=>n.sections).sort(cmp);
 topics=notes.filter(n=>!n.sections).sort(cmp)
}
function indexNotes(base,translations){
 const all=new Map(base.map(n=>[n.id,n]));
 for(const n of progress.updates||[])all.set(n.id,n);
 editions={zh:[],en:[]};
 for(const n of all.values()){
   const t=n.en||translations?.[n.id],c=getCourse(n.course);
   const sections=n.sections?.map((s,i)=>({...s,name:t?.sections?.[i]||s.name}));
   const translated=t?{...n,title:t.title,summary:t.summary,body:t.body,sections}:n;
   const text=[c.code,c.title,c.titleEn,'lecture '+n.lesson,'l'+n.lesson,'第'+n.lesson+'讲',
     ...[n,translated].flatMap(x=>[x.title,x.summary,x.body,...(x.sections||[]).map(s=>s.name)])].join(' ').toLowerCase();
   const date=progress.published?.[n.id]||n.date;
   editions.zh.push({...n,date,text});
   editions.en.push({...translated,date,text,originalOnly:!t})
 }
 if(!translations)editions.en=null;
 selectEdition()
}
function needNotes(){
 if(!loadingNotes)loadingNotes=Promise.all([fetchJSON('notes.json',{cache:'no-cache'}),fetchJSON('notes.en.json').catch(()=>null),progressReady]).then(async ([base,translations])=>{
  if(!progress){
   const data=await fetchJSON('progress.json',{cache:'reload'});
   courses=data.courses;progress=data;active=getCourse(data.active);position=data.positions[data.active]
  }
  if(!translations&&english)throw Error('English notes unavailable');
  indexNotes(base,translations);
  loadError=false
 }).catch(err=>{loadError=true;loadingNotes=null;console.warn(err)});
 return loadingNotes
}
function noteMenu(p){
 return `<div class="study-menu"><div>${['study','notes','saved'].map((k,i)=>`<a href="#${k}" ${p===k?'aria-current="page"':''}>${i===0?tr('学习进度','Overview'):titleOf(k)}</a>`).join('')}</div></div>`
}
function chromeText(){
 const lang=$('#lang'),s=$('#search');
 document.documentElement.lang=english?'en':'zh-CN';
 lang.textContent=tr('EN','中');lang.title=tr('Switch to English','切换至中文');lang.setAttribute('aria-label',lang.title);
 s.title=tr('全站搜索','Search')+' (/ · ⌘ K)';s.setAttribute('aria-label',tr('全站搜索','Search'));
 $('#query').placeholder=tr('搜索论文、项目和笔记','Search papers, projects and notes');
 $('#query').setAttribute('aria-label',tr('关键词','Keywords'));
 $('#finder').setAttribute('aria-label',tr('全站搜索','Search'));
 $('#cancel').setAttribute('aria-label',tr('关闭搜索','Close search'));
 $('#up').textContent=tr('回到顶部 ↑','Top ↑');$('#src').textContent=tr('本站源码 ↗','Source ↗');
 $('nav').setAttribute('aria-label',tr('主导航','Navigation'));
 document.querySelectorAll('nav a').forEach(a=>a.textContent=titleOf(a.hash.slice(1)));
}
function render(reset=true){
 if(artist){artist.stop();artist=null}
 finder.close();
 const p=current(),[key,id]=p.split('/'),isNotes=['note','study','saved','notes'].includes(key);
 const nav=isNotes?'study':key==='lab'?'projects':key;
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(reset)window.scrollTo(0,0);
 if(isNotes&&!main){
   root.innerHTML=loadError?`<section class="page"><p>${tr('暂时无法加载笔记。','Could not load notes.')}</p><button class="btn" id="retry">${tr('重试','Retry')}</button></section>`:`<p class="loading">${tr('正在加载笔记…','Loading notes…')}</p>`;
   if(loadError)$('#retry').onclick=()=>{loadError=false;render()};
   else needNotes().then(()=>{if(p===current())render(false)});
   return
 }
 const n=here(),paper=key==='research'&&papers.find(x=>x.id===id);
 document.title=key==='home'?'Wenhao Luo · '+tr('理论化学与分子模拟','Theoretical chemistry & molecular simulation'):(n?.title||paper?.title||labels[key]&&titleOf(key)||'404')+' · Wenhao Luo';
 root.lang=document.documentElement.lang;
 let page;
 if(key==='home')page=landing();
 else if(key==='about')page=about();
 else if(key==='research')page=research();
 else if(key==='projects')page=projects();
 else if(key==='lab')page=lab(id);
 else if(n)page=reader(n);
 else if(key==='study')page=noteMenu(key)+home();
 else if(key==='notes')page=noteMenu(key)+library();
 else if(key==='saved')page=noteMenu(key)+favorites();
 else page=`<div class="page"><h1>404</h1><a href="#home">← ${titleOf('home')}</a></div>`;
 root.innerHTML=page;
 if(n)initReader(n);
 if(key==='notes')initLibrary();
 if(key==='study')drawWave();
 if(key==='home'){
   const canvas=$('#cluster');canvas.title=canvas.getAttribute('aria-label');
   artist=mountCluster(canvas)
 }
 if(key==='projects'&&id){
   const item=[...document.querySelectorAll('.module')].find(x=>x.dataset.code.replaceAll(' ','-')===id);
   if(item){item.classList.add('focus-module');item.scrollIntoView({block:'center'})}
 }
 if(paper){
   const item=document.querySelectorAll('.paper')[papers.indexOf(paper)];
   item.classList.add('focus-paper');item.scrollIntoView({block:'center'})
 }
}
$('#lang').onclick=()=>{
 const openDemo=$('.demo[open]'),openToc=$('.mobiletoc[open]');
 english=!english;
 persist('lang',language());
 history.replaceState(history.state,'',languageURL());
 selectEdition();loadError=false;
 chromeText();render(false);theme(false);
 if(openDemo&&$('.demo'))$('.demo').open=true;
 if(openToc&&$('.mobiletoc'))$('.mobiletoc').open=true
};
window.addEventListener('hashchange',()=>render());
document.addEventListener('click',e=>{
 const link=e.target.closest('a'),b=e.target.closest('button');
 if(link){
  if(link.hash&&link.hash===location.hash){finder.close();render()}
 }
 if(!b)return;
 if(b.dataset.save){
  const id=b.dataset.save;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  const ok=persist('saved',[...saved].join(','));
  if(current()==='saved')render(false);
  else{b.outerHTML=star(get(id));root.querySelector('[data-save="'+id+'"]')?.focus({preventScroll:true})}
  notify(ok?(saved.has(id)?tr('已收藏','Bookmark saved'):tr('已取消收藏','Bookmark removed')):tr('浏览器已禁用本地存储，关闭页面后收藏将丢失。','Storage disabled. Saved for this session only.'))
 }

 if(b.dataset.go){$('.mobiletoc').open=false;document.getElementById(b.dataset.go)?.scrollIntoView()}
});
let selected=0;
function search(){
 const v=$('#query').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const records=[],add=(label,kind,href,info='')=>records.push({label,kind,href,info});
 for(const key of ['research','projects','lab','study','about','notes','saved'])add(titleOf(key),tr('栏目','Page'),'#'+key,labels[key].join(' ')+(key==='projects'?' GPUMD 开源':''));
 if(v.length){
   papers.forEach(p=>add(p.title,titleOf('research'),'#research/'+p.id,[p.keywords,p.by,p.year,p.venue,p.issue,p.url].join(' ')));
   modulesMD.forEach(m=>add(m.code+' · '+tr(...m.name),'GPUMD','#projects/'+m.code.replaceAll(' ','-'),[...m.name,...m.desc].join(' ')));
   experiments.forEach(d=>add(tr(...d.name),titleOf('lab'),'#lab/'+d.id,[...d.name,...d.desc].join(' ')));
   notes.forEach(n=>add(n.title,getCourse(n.course).code+' · '+n.lesson,openNote(n),n.text));
 }
 const matches=records.filter(x=>{const s=(x.label+' '+x.kind+' '+x.info).toLowerCase();return v.every(w=>s.includes(w))});
 const score=x=>v.reduce((r,w)=>r+Number(x.label.toLowerCase().includes(w)),0);
 if(v.length)matches.sort((a,b)=>score(b)-score(a));
 $('#results').innerHTML='<small>'+(v.length?matches.length+tr(' 条结果',matches.length===1?' result':' results'):tr('快速访问','Jump to'))+'</small>'+matches.slice(0,100).map(x=>`<a href="${esc(x.href)}"><span>${esc(x.label)}</span><small>${esc(x.kind)}</small></a>`).join('')+(v.length&&!main?`<small>${loadError?tr('笔记暂时无法加载','Notes unavailable'):tr('正在搜索笔记…','Searching notes…')}</small>`:'');
 selected=0;selectMatch(0)
}
function selectMatch(delta){
 const options=finder.querySelectorAll('#results a');if(!options.length)return;selected=(selected+delta+options.length)%options.length;
 options.forEach((a,i)=>a.classList.toggle('selected',i===selected));if(delta)options[selected].scrollIntoView({block:'nearest'});else $('#results').scrollTop=0
}
function showSearch(){$('#query').value='';search();finder.showModal();$('#query').focus();if(!main)needNotes().then(()=>{if(finder.open)search()})}
$('#search').onclick=showSearch;$('#cancel').onclick=()=>finder.close();
finder.onclick=e=>{if(e.target===finder||e.target.closest('a'))finder.close()};
$('#query').oninput=search;
document.addEventListener('keydown',e=>{
 if(finder.open){
  if(e.target===$('#query')){
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selectMatch(e.key==='ArrowDown'?1:-1)}
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#results a.selected')?.click()}
  }
  return
 }
 if(e.target.id==='catalog-query'&&!(e.metaKey||e.ctrlKey)){
  if(e.key==='Escape'){e.preventDefault();e.target.value='';e.target.oninput()}
  return
 }
 if(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();showSearch()}
 else if(e.key==='Escape'&&here()){location.hash=courseURL(here().course,here().sections?'lecture':'topics')}
});
async function fetchJSON(url,options){const res=await fetch(url,options);if(!res.ok)throw Error(tr('读取失败','Could not load data'));return res.json()}
chromeText();theme(false);render();

mountWater();
