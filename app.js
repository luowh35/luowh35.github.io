'use strict';
const $=s=>document.querySelector(s), root=$('#root'), finder=$('#finder');
const paths={
 code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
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
let english=read('lang')==='en';
const tr=(zh,en)=>english?en:zh;
const saved=new Set((read('saved')||'').split(',').filter(Boolean));
let notes=[],courses=[],progress,active,position,main,topics,course,part='all',mode='lecture',notice,texLoaded;
const get=id=>notes.find(n=>n.id===id);
const getCourse=id=>courses.find(c=>c.id===id);
const openNote=n=>'#note/'+n.id;
const number=n=>String(n).padStart(2,'0');
const level=n=>parseInt(n.lesson,10);
const cmp=(a,b)=>a.lesson.localeCompare(b.lesson,'en',{numeric:true});
const sortDate=(a,b)=>b.date.localeCompare(a.date)||b.rank-a.rank;
function notify(s){clearTimeout(notice);$('#toast').textContent=s;notice=setTimeout(()=>$('#toast').textContent='',2100)}
function star(n){
 const on=saved.has(n.id),msg=(on?'取消收藏':'收藏')+'《'+n.title+'》';
 return `<button data-save="${n.id}" class="icon bookmark" aria-pressed="${on}" aria-label="${esc(msg)}" title="${esc(msg)}">${svg('save',18)}</button>`
}
const light=()=>document.documentElement.dataset.theme==='light';
function theme(redraw=true){
 const t=$('#theme');t.innerHTML=svg(light()?'moon':'sun',20);t.title=light()?tr('切换到深色','Dark mode'):tr('切换到浅色','Light mode');t.setAttribute('aria-label',t.title);
 if(!redraw)return;
 artist?.draw();
 document.querySelectorAll('iframe[data-demo]').forEach(i=>i.src=i.dataset.demo+'?theme='+(light()?'light':'dark'));
 drawWave();
}
$('#theme').onclick=()=>{document.documentElement.dataset.theme=light()?'dark':'light';persist('theme',document.documentElement.dataset.theme);theme()};
$('#up').onclick=()=>window.scrollTo(0,0);
// Static perspective plot. Repaint only when its display size or palette changes.
function drawWave(){
 const cv=$('#wave');if(!cv||!cv.offsetWidth)return;
 const W=cv.width=Math.round(cv.offsetWidth*Math.min(devicePixelRatio||1,2)),H=cv.height=Math.round(W*.51),g=cv.getContext('2d');
 g.scale(W/540,H/275.4);g.lineJoin='round';g.lineWidth=.98;
 const col=light()?'27,132,72':'111,247,146';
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
function sectionTitle(label,extra=''){return `<div class="section-title"><h2><b>#</b> ${label}</h2>${extra}</div>`}
function row(n){
 const c=getCourse(n.course),p=level(n)>level(progress.positions[n.course]||{lesson:'0'});
 return `<div class="note-row"><a href="${openNote(n)}"><span class="doc">${svg('file',20)}</span><span class="note-desc"><strong>${esc(n.title)}</strong><small>${esc(c.code)} <span>/</span> Lecture ${esc(n.lesson)}</small></span><time>${n.date?esc(n.date.replaceAll('-','.')):p?'预习':n.sections?'整讲':'专题'}</time></a>${star(n)}</div>`
}
function home(){
 const n=get(position.note)||main.find(x=>x.course===active.id&&level(x)===level(position)),L=level(position);
 const recents=notes.filter(x=>x.date).sort(sortDate).slice(0,4);
 const before=Math.max(1,Math.min(L-1,active.total-4));
 const nearby=main.filter(x=>x.course===active.id&&level(x)>=before&&level(x)<before+5);
 return `<section class="hero"><div class="intro">
 <div class="eyebrow"><em>正在学习</em><span>/</span> ${esc(active.code)} · ${esc(active.title)}</div>
 <h1>${esc(position.title)}<i class="cursor" aria-hidden="true"></i></h1>
 <p>Lecture ${esc(position.lesson)}${position.subtitle?' <span>·</span> '+esc(position.subtitle):''}</p>
 <div class="actions"><a class="btn primary" href="${n?openNote(n):'#notes'}">继续学习 ${svg('arrow',17)}</a><a class="btn" href="#notes">${svg('list',16)} 课程目录</a></div>
 </div><canvas id="wave" width="540" height="275" aria-hidden="true"></canvas></section>
 <div class="columns"><section>${sectionTitle('最近笔记','<a class="more" href="#notes">全部笔记 '+svg('arrow',15)+'</a>')}
 ${recents.map(row).join('')}</section>
 <aside>${sectionTitle('学习进度')}
 <div class="meter"><div><strong>${esc(active.code)}</strong><span>Lecture <b>${L}</b> / ${active.total}</span></div>
 <div class="steps" role="img" aria-label="当前学习位置第 ${L} 讲，共 ${active.total} 讲">${Array.from({length:active.total},(_,i)=>`<i class="${i+1===L?'now':i<L?'past':''}"></i>`).join('')}</div></div>
 <div class="nearby">${nearby.map(v=>`<a href="${openNote(v)}" class="${level(v)===L?'current':''}"><small>L${number(v.lesson)}</small><span>${esc(v.title)}</span>${level(v)===L?'<i></i>':svg('next',15)}</a>`).join('')}</div>
 </aside></div>`
}

function library(){
 const c=getCourse(course),lectures=main.filter(n=>n.course===course),extras=topics.filter(n=>n.course===course),here=progress.positions[course];
 const parts=c.parts||[{from:1,to:c.total,title:c.title}];
 const groups=parts.flatMap((p,i)=>{
 if(part!=='all'&&Number(part)!==i)return [];
 const arr=lectures.filter(n=>level(n)>=p.from&&level(n)<=p.to);
 if(!arr.length)return [];
 return `<section class="group"><h2><b>Part ${i+1}</b> ${esc(p.title)}</h2>${arr.map(n=>`<div class="lecture"><a href="${openNote(n)}"><span>L${number(n.lesson)}</span><strong>${esc(n.title)}${here&&level(n)===level(here)?'<em>当前</em>':here&&level(n)>level(here)?'<small>预习</small>':''}</strong><small>${n.sections.length} 节</small></a>${star(n)}</div>`).join('')}</section>`
 }).join('');
 const tab=(v,s)=>`<button data-mode="${v}" aria-pressed="${mode===v}">${s}</button>`;
 return `<div class="page listpage"><div class="crumb"><a href="#study">学习笔记</a> / 笔记库</div>
 <div class="titleline"><h1>${esc(c.title)}</h1>${courses.length>1?'<select id="course" aria-label="选择课程">'+courses.map(x=>`<option value="${x.id}" ${course===x.id?'selected':''}>${esc(x.code||x.title)}</option>`).join('')+'</select>':''}</div>
 <p class="meta">${[c.code,c.term,c.teacher].filter(Boolean).map(esc).join(' · ')}</p>
 <div class="filters">${tab('lecture','整讲笔记 '+lectures.length)}${tab('topics','专题笔记 '+extras.length)}
 ${mode==='lecture'&&parts.length>1?`<select aria-label="按课程部分筛选" id="part"><option value="all">全部章节</option>${parts.map((p,i)=>`<option value="${i}" ${String(i)===part?'selected':''}>Part ${i+1} · ${esc(p.title)}</option>`).join('')}</select>`:''}</div>
 ${mode==='lecture'?groups||'<p class="empty">暂时没有整讲笔记。</p>':extras.map(row).join('')||'<p class="empty">暂无专题笔记。</p>'}</div>`
}
function favorites(){
 const arr=notes.filter(n=>saved.has(n.id));
 return `<section class="page listpage"><div class="crumb"><a href="#study">学习笔记</a> / 收藏</div><h1>我的收藏</h1><p class="meta">共 ${arr.length} 篇 · 仅保存在当前浏览器</p>${arr.map(row).join('')||'<p class="empty">点击笔记旁的书签，即可在这里找到它。</p><a class="btn" href="#notes">浏览笔记库 '+svg('arrow')+'</a>'}</section>`
}
const demos={
 'lec-03':['compton','调整散射角，观察光子与电子的动量变化'],
 'lec-10':['ring','圆环定态的相位与概率密度'],
 'lec-11':['box','移动能量，寻找满足边界条件的波'],
 'lec-12':['shooting','打靶法与无穷远处的边界条件'],
 'lec-21':['angular','旋转球谐函数，比较相位与角概率密度']
};
demos['qm-21-1']=demos['qm-21-2']=demos['lec-21'];demos['qm-03']=demos['lec-03'];
function inline(s){
 return s.split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((w,i)=>{
  if(!(i%2))return esc(w);
  if(w[0]==='$')return '<span data-tex>'+esc(w.slice(1,-1))+'</span>&#8288;';
  return w[0]==='*'?'<strong>'+esc(w.slice(2,-2))+'</strong>':'<code>'+esc(w.slice(1,-1))+'</code>'
 }).join('')
}
function prose(body){
 let i=0;
 return body.trim().split(/(\$\$[\s\S]+?\$\$)|\n\s*\n/).filter(Boolean).map(s=>{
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
 })}).catch(()=>notify('公式加载失败，暂时显示 LaTeX 源码'))
}
function video(url,txt){return /^https:\/\/ocw\.mit\.edu\//.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener" title="在 MIT OCW 打开视频">${txt} ${svg('out',15)}</a>`:''}
function reader(n){
 const c=getCourse(n.course),whole=!!n.sections;
 const series=(whole?main:topics).filter(x=>x.course===n.course),index=series.indexOf(n),demo=demos[n.id];
 const related=notes.filter(x=>x.course===n.course&&level(x)===level(n)&&x!==n);
 const prev=series[index-1],next=series[index+1],p=progress.positions[n.course];
 const headings=[...n.body.matchAll(/^##\s+(.+)$/gm)].map(x=>x[1]);
 const toc=`<div class="toc"><h3>本篇目录</h3>${headings.map((txt,i)=>`<button data-go="s${i}">${inline(txt)}</button>`).join('')}</div>`;
 const title=whole?c.code+'｜Lecture '+n.lesson+' 知识梳理':c.code+' / Lecture '+n.lesson;
 return `<div class="page reading"><div class="crumb"><a href="#study">学习笔记</a> / <a href="#notes" data-catalog="${whole?'lecture':'topics'}">笔记库</a> / ${esc(c.title)}</div>
 <div class="readgrid"><article><div class="articlelabel">${esc(title)}${p&&level(n)>level(p)?' · 预习':''}</div><h1>${esc(n.title)}</h1>
 <div class="articleactions"><span>${whole?n.sections.length+' 个小节':'专题笔记'}${n.date?' · '+esc(n.date):''}</span>
 ${star(n)}<button class="icon" id="share" aria-label="复制笔记链接" title="复制笔记链接">${svg('link')}</button><button class="icon" id="download" aria-label="下载 Markdown" title="下载 Markdown">${svg('download')}</button></div>
 <p class="lead">${inline(n.summary)}</p>
 <details class="mobiletoc"><summary>本篇目录</summary>${toc}</details>
 ${demo?`<details class="demo"><summary>${svg('next',16)} 互动演示 · ${demo[1]}</summary></details>`:''}
 <div class="prose">${prose(n.body)}</div>
 <section class="resources">${sectionTitle('原课视频')}${whole?n.sections.map(s=>video(s.url,`<span>${esc(s.no)}</span>${esc(s.name)}`)).join(''):video(n.source,'MIT OCW · '+esc(n.lesson)+' '+esc(n.title))}</section>
 ${related.length?`<section class="resources">${sectionTitle('同讲笔记')}${related.sort(cmp).map(x=>`<a href="${openNote(x)}"><span>${esc(x.lesson)}</span>${esc(x.title)} ${svg('arrow',15)}</a>`).join('')}</section>`:''}
 <div class="neighbors">${prev?`<a href="${openNote(prev)}">← ${esc(prev.lesson)}<strong>${esc(prev.title)}</strong></a>`:'<span></span>'}${next?`<a href="${openNote(next)}">${esc(next.lesson)} →<strong>${esc(next.title)}</strong></a>`:''}</div></article>
 <aside>${toc}<a class="toc-video" href="#notes" data-catalog="lecture">${svg('list',15)} 课程目录</a></aside></div></div>`
}

function initReader(n){
 renderMath();
 $('#download').onclick=()=>{
  const text='# '+n.title+'\n\n'+n.summary+'\n\n'+n.body+'\n\n## 原课视频\n\n'+(n.sections||[{no:n.lesson,name:n.title,url:n.source}]).map(s=>'- ['+s.no+' '+s.name+']('+s.url+')').join('\n')+'\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));a.download=n.id+'-'+n.title+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
 $('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notify('已复制笔记链接')}catch{prompt('复制笔记链接',location.href)}};
 const d=$('.demo');
 if(d)d.ontoggle=()=>{
   if(!d.open){d.querySelector('iframe')?.remove();return}
   const [key,title]=demos[n.id],i=document.createElement('iframe');i.title=title;i.dataset.demo=key+'.html';i.src=i.dataset.demo+'?theme='+(light()?'light':'dark');i.setAttribute('sandbox','allow-scripts');d.append(i)
 };
}
window.addEventListener('message',e=>{
 const i=$('.demo iframe');if(i&&i.contentWindow===e.source&&Number.isFinite(e.data?.size))i.style.height=Math.min(1800,Math.max(100,e.data.size+3))+'px'
});
function current(){return location.hash.slice(1)||'home'}
function here(){return current().startsWith('note/')?get(current().slice(5)):undefined}
let artist=null, loadingNotes, loadError=false;
const progressReady=fetchJSON('progress.json',{cache:'no-cache'}).then(data=>{
 courses=data.courses;progress=data;course=data.active;active=getCourse(course);position=data.positions[course];
 const spot=$('#spot');if(spot)spot.textContent=locationText()
}).catch(()=>{progress=null});
function needNotes(){
 if(!loadingNotes)loadingNotes=Promise.all([fetchJSON('notes.json'),progressReady]).then(async ([base])=>{
  if(!progress){
   const data=await fetchJSON('progress.json',{cache:'reload'});
   courses=data.courses;progress=data;course=data.active;active=getCourse(course);position=data.positions[course]
  }
  notes=[...new Map([...base,...progress.updates].map(n=>[n.id,n])).values()];
  notes.forEach(n=>{
   if(progress.published?.[n.id]) n.date=progress.published[n.id];
   const c=getCourse(n.course);n.text=[c.code,c.title,n.title,n.summary,n.body,'lecture '+n.lesson,'l'+n.lesson,'第'+n.lesson+'讲',...(n.sections||[]).map(s=>s.name)].join(' ').toLowerCase()});
  main=notes.filter(n=>n.sections).sort(cmp);topics=notes.filter(n=>!n.sections).sort(cmp);
  loadError=false
 }).catch(err=>{loadError=true;loadingNotes=null;console.warn(err)});
 return loadingNotes
}
function noteMenu(p){
 return `<div class="study-menu"><div>${['study','notes','saved'].map((k,i)=>`<a href="#${k}" ${p===k?'aria-current="page"':''}>${i===0?tr('学习进度','Overview'):titleOf(k)}</a>`).join('')}</div>${english?'<small>Notes in Chinese</small>':''}</div>`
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
 $('#up').textContent=tr('回到顶部 ↑','Top ↑');$('#src').textContent=tr('网站源码 ↗','Source ↗');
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
   root.innerHTML=loadError?`<section class="page"><p>${tr('笔记暂时无法载入。','Could not load notes.')}</p><button class="btn" id="retry">${tr('重试','Retry')}</button></section>`:`<p class="loading">${tr('正在读取笔记…','Loading notes…')}</p>`;
   if(loadError)$('#retry').onclick=()=>{loadError=false;render()};
   else needNotes().then(()=>{if(p===current())render(false)});
   return
 }
 const n=here(),paper=key==='research'&&papers.find(x=>x.id===id);
 document.title=key==='home'?'Wenhao Luo · '+tr('理论化学与分子模拟','Theoretical chemistry & molecular simulation'):(n?.title||paper&&tr(...paper.name)||labels[key]&&titleOf(key)||'404')+' · Wenhao Luo';
 root.lang=isNotes?'zh-CN':document.documentElement.lang;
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
 if(key==='study')drawWave();
 if(key==='home'){
   const canvas=$('#knot');canvas.title=canvas.getAttribute('aria-label');
   artist=mountKnot(canvas)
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
$('#lang').onclick=()=>{english=!english;persist('lang',english?'en':'zh');chromeText();render(false);theme(false)};
window.addEventListener('hashchange',()=>render());
document.addEventListener('click',e=>{
 const link=e.target.closest('a'),b=e.target.closest('button');
 if(link){
  if(link.dataset.catalog){mode=link.dataset.catalog;course=here()?.course||course;part='all'}
  else if(link.hash==='#notes'&&!link.dataset.catalog){part='all';mode='lecture';course=active?.id}
  if(link.hash&&link.hash===location.hash){finder.close();render()}
 }
 if(!b)return;
 if(b.dataset.save){
  const id=b.dataset.save;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  const ok=persist('saved',[...saved].join(','));
  if(current()==='saved')render(false);
  else{b.outerHTML=star(get(id));root.querySelector('[data-save="'+id+'"]')?.focus({preventScroll:true})}
  notify(ok?(saved.has(id)?'已收藏到当前浏览器':'已取消收藏'):'仅本次打开有效，浏览器禁用了本地存储')
 }
 if(b.dataset.mode){mode=b.dataset.mode;part='all';render(false)}
 if(b.dataset.go){$('.mobiletoc').open=false;document.getElementById(b.dataset.go)?.scrollIntoView()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='part'){part=e.target.value;render(false)}
 if(e.target.id==='course'){course=e.target.value;part='all';mode='lecture';render(false)}
});
let selected=0;
function search(){
 const v=$('#query').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const records=[],add=(label,kind,href,info='')=>records.push({label,kind,href,info});
 for(const key of ['research','projects','lab','study','about','notes','saved'])add(titleOf(key),tr('栏目','Page'),'#'+key,labels[key].join(' ')+(key==='projects'?' GPUMD 开源':''));
 if(v.length){
   papers.forEach(p=>add(tr(...p.name),titleOf('research'),'#research/'+p.id,[...p.name,p.title,p.by,p.year,p.venue,...p.desc].join(' ')));
   modulesMD.forEach(m=>add(m.code+' · '+tr(...m.name),'GPUMD','#projects/'+m.code.replaceAll(' ','-'),[...m.name,...m.desc].join(' ')));
   experiments.forEach(d=>add(tr(...d.name),titleOf('lab'),'#lab/'+d.id,[...d.name,...d.desc].join(' ')));
   notes.forEach(n=>add(n.title,getCourse(n.course).code+' · '+n.lesson,openNote(n),n.text));
 }
 const matches=records.filter(x=>{const s=(x.label+' '+x.kind+' '+x.info).toLowerCase();return v.every(w=>s.includes(w))});
 const score=x=>v.reduce((r,w)=>r+Number(x.label.toLowerCase().includes(w)),0);
 if(v.length)matches.sort((a,b)=>score(b)-score(a));
 $('#results').innerHTML='<small>'+(v.length?matches.length+tr(' 条结果',' results'):tr('前往','Jump to'))+'</small>'+matches.slice(0,100).map(x=>`<a href="${esc(x.href)}"><span>${esc(x.label)}</span><small>${esc(x.kind)}</small></a>`).join('')+(v.length&&!main?`<small>${loadError?tr('笔记暂时无法加载','Notes unavailable'):tr('正在检索笔记…','Searching notes…')}</small>`:'');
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
 if(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();showSearch()}
 else if(e.key==='Escape'&&here()){location.hash='notes'}
});
async function fetchJSON(url,options){const res=await fetch(url,options);if(!res.ok)throw Error('读取失败');return res.json()}
chromeText();theme(false);render();
