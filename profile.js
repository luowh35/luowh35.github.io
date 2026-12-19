'use strict';
const links={
  scholar:'https://scholar.google.fr/citations?user=W5Z0FjgAAAAJ',
  ens:'https://cpcv.chimie.ens.fr/people/luo-wenhao',
  group:'https://cpcv.chimie.ens.fr/teams/theo',
  github:'https://github.com/luowh35',
  gpumd:'https://github.com/brucefan1983/GPUMD',
  team:'https://gpumd.cn/teams_en.html'
};
const papers=[
 {id:'water',year:2026,venue:'AIP Advances',issue:'16, 045202',
  keywords:'水蒸发 水分子 液面 NEP-MB-pol',
  title:'Water evaporation with machine learning interatomic potentials trained on MB-pol',
  by:'Wen-Hao Luo, Lei Zhang, Ke Chen, Kun Cao',
  url:'https://doi.org/10.1063/5.0311226'},
 {id:'alumina',year:2025,venue:'Physical Review Materials',issue:'9, 023801',pick:true,
  keywords:'氧化铝 晶体结构 能量景观',
  title:'Exploring the energy landscape of aluminas through machine learning interatomic potential',
  by:'Lei Zhang, Wenhao Luo, Renxi Liu, Mohan Chen, Zhongbo Yan, Kun Cao',
  url:'https://doi.org/10.1103/PhysRevMaterials.9.023801'},
 {id:'step',year:2026,venue:'arXiv',issue:'2607.17129',
  keywords:'自旋张量 等变势 磁性 势能面',
  title:'STEP: Spin Tensor Equivariant Potential for Data-Efficient Learning of Magnetic Potential Energy Surfaces',
  by:'Yuanqing Gao, Wen-Hao Luo, Lei Zhang, Jielong Zhang, Yan He, Kun Cao',
  url:'https://arxiv.org/abs/2607.17129'},
 {id:'spin',year:2026,venue:'arXiv',issue:'2601.20946',
  keywords:'自旋 角动量转移 爱因斯坦 德哈斯效应',
  title:'Spin angular momentum transfer in the Einstein-de Haas effect',
  by:'Xin Nie, Wenhao Luo, Kun Cao, Dao-Xin Yao',
  url:'https://arxiv.org/abs/2601.20946'}
];
const modulesMD=[
 {code:'gpumd_replica',name:['多副本动力学','Replica dynamics'],desc:['在 GPU 上并行模拟同一体系的多个副本，支持副本交换分子动力学（REMD）和并行副本动力学（PRD）。','Run multiple replicas on GPUs using replica exchange molecular dynamics (REMD) or parallel replica dynamics (PRD).'],url:'https://www.gpumd.org/gpumd-replica/index.html',pr:'https://github.com/brucefan1983/GPUMD/pull/1707'},
 {code:'ensemble qtb',name:['量子热浴','Quantum thermal bath'],desc:['在经典分子动力学中引入有色噪声，近似描述核量子效应。','Use frequency-dependent noise in classical molecular dynamics to approximate nuclear quantum effects.'],url:'https://www.gpumd.org/gpumd/input_parameters/ensemble_qtb.html'},
 {code:'ensemble ttm',name:['双温模型','Two-temperature model'],desc:['通过电子温度场与原子运动的耦合，模拟电子与晶格之间的能量交换。','Couple an electronic temperature field to atomic motion to simulate energy exchange between electrons and the lattice.'],url:'https://gpumd.org/gpumd/input_parameters/ensemble_ttm.html'}
];
const experiments=[
 {id:'angular',lesson:21,name:['球谐函数','Spherical harmonics'],desc:['拖动图形，比较球谐函数的相位分布和概率密度。','Rotate an orbital and compare its phase with its angular probability density.']},
 {id:'shooting',lesson:12,name:['打靶法','Shooting method'],desc:['把能量调高或调低一点，看看波函数在远处是衰减还是发散。','Tune the energy and follow the tail of the wavefunction.']},
 {id:'box',lesson:11,name:['无限深方势阱','Particle in a box'],desc:['能量取哪些值时，波函数在势阱两端都为零？','Find energies for which the wavefunction vanishes at both walls.']},
 {id:'ring',lesson:10,name:['圆环上的定态','Stationary states on a ring'],desc:['拖动时间轴，看看波函数的实部和概率密度各自怎么变。','Change the time to compare the real part of a wavefunction with its probability density.']},
 {id:'compton',lesson:3,name:['康普顿散射','Compton scattering'],desc:['改变光子的散射角，观察电子的反冲方向和动能。','Change the photon scattering angle to see how the electron recoils.']}
];
const labels={home:['首页','Home'],research:['论文','Research'],projects:['项目','Projects'],study:['学习笔记','Notes'],about:['关于我','About'],lab:['物理演示','Physics lab'],notes:['课程目录','Courses'],saved:['收藏','Bookmarks']};
const titleOf=k=>tr(...labels[k]);
function ext(url,label,icon='out'){return `<a class="external" href="${url}" target="_blank" rel="noopener noreferrer">${label} ${svg(icon,15)}</a>`}
function more(path,label){return `<a class="more" href="#${path}">${label} ${svg('arrow',15)}</a>`}
function pageIntro(id,desc=''){
 return `<div class="page-intro"><h1>${titleOf(id)}</h1>${desc?'<p>'+desc+'</p>':''}</div>`
}
function locationText(){
 return position&&active?esc([active.code,english?position.lesson:lessonLabel(position.lesson),english&&position.subtitle?position.subtitle:position.title].filter(Boolean).join(' · ')):tr('课程笔记与公式推导','Lecture notes and derivations')
}
function shortcut(icon,title,desc,path){
 return `<a class="shortcut" href="#${path}">${svg(icon,21)}<span><strong>${title}</strong><small ${path==='study'?'id="spot"':''}>${desc}</small></span>${svg('next',16)}</a>`
}
const bioZh = '我最近对界面水中的电荷转移很感兴趣。';
const bioEn = 'I’m interested in charge transfer at aqueous interfaces.';
function landing(){
 const features=papers.slice(0,2).map(p=>`<a class="featured" href="#research/${p.id}">
 <span class="byline">${p.year}<i></i>${p.venue}</span>
 <strong lang="en">${esc(p.title)}</strong>${svg('arrow',17)}</a>`).join('');
 return `<div class="landing">
 <section class="identity"><div class="bio">
 <div class="discipline">${tr('理论化学','Theoretical chemistry')}</div>
 <h1>Wenhao Luo</h1>
 <p class="role">${tr('博士生','PhD student')} <span>·</span> <a href="${links.ens}" target="_blank" rel="noopener">ENS Paris</a></p>
 <p class="bio-copy">${tr(bioZh,bioEn)}</p>
 <div class="net"><a href="${links.github}" target="_blank" rel="noopener">${svg('github',18)} GitHub ${svg('out',14)}</a><a href="${links.ens}" target="_blank" rel="noopener">${svg('university',18)} ${tr('ENS 个人主页','ENS profile')} ${svg('out',14)}</a></div>
 </div><div class="sculpture"><canvas id="cluster" width="460" height="330" tabindex="0" role="img" aria-label="${tr('水的气液界面。红球代表氧原子，白球代表氢原子，蓝色网格表示瞬时液面。拖动图形或按方向键旋转，双击或按 Home 键复位。','Liquid–vapor interface of water. Red oxygen and white hydrogen. The blue mesh marks the instantaneous interface. Drag or use arrow keys to rotate. Double-click or press Home to reset.')}"></canvas>
 <div class="water-views" role="group" aria-label="${tr('主图视图','Molecular view')}">
 <button type="button" aria-controls="cluster" aria-pressed="true" data-view="transfer" data-description="${tr('界面水分子间的电荷转移示意图。左侧氧原子的孤对电子向右侧水分子的 O–H 反键轨道贡献少量电子密度。','Schematic of charge transfer across one interfacial hydrogen bond. The oxygen lone pair on the left donates a small amount of electron density to the O–H antibonding orbital on the right.')}">${tr('电荷转移示意','Charge transfer diagram')}</button>
 <button type="button" aria-controls="cluster" aria-pressed="false" data-view="interface">${tr('气液界面','Interface')}</button>
 </div></div></section>
 <div class="landing-lists">
 <section>${sectionTitle(tr('代表性论文','Selected publications'),more('research',tr('全部论文','View all')))}${features}</section>
 <section>${sectionTitle(tr('项目与笔记','Projects & notes'))}
 ${shortcut('molecule','GPUMD',tr('开源分子动力学软件','Molecular dynamics on GPUs'),'projects')}
 ${shortcut('trace',titleOf('lab'),tr('量子力学 · 5 个演示','5 interactive demonstrations'),'lab')}
 ${shortcut('book',titleOf('study'),locationText(),'study')}</section>
 </div></div>`
}
function publication(p){
 const authors=esc(p.by).replace(/Wen-?Hao Luo|Wenhao Luo/gi,s=>'<b>'+s+'</b>');
 return `<article class="paper">
 <h2 lang="en"><a href="${p.url}" target="_blank" rel="noopener">${esc(p.title)} ${svg('out',17)}</a></h2>
 <p class="authors">${authors}</p>
 <div class="byline">${p.venue} ${p.issue} (${p.year})${p.pick?' <span>Editors’ Suggestion</span>':''}</div>
 </article>`
}
function research(){
 return `<div class="portfolio page"><div class="page-intro publication-heading"><h1>${titleOf('research')}</h1>
 ${ext(links.scholar+'&amp;hl='+tr('zh-CN','en'),'Google Scholar')}
 </div>
 ${sectionTitle(tr('期刊论文','Journal articles'))}${papers.slice(0,2).map(publication).join('')}
 ${sectionTitle(tr('预印本','Preprints'))}${papers.slice(2).map(publication).join('')}</div>`
}
function projects(){
 return `<div class="portfolio page">${pageIntro('projects')}
 ${sectionTitle('GPUMD',ext(links.gpumd,'GitHub'))}
 <p class="project-summary">${tr('GPUMD 是一款基于 GPU 的开源分子动力学软件。我参与了以下三个模块的开发。','GPUMD is an open-source package for molecular dynamics on GPUs. These are three modules I contributed to.')}</p>
 ${modulesMD.map(m=>`<article class="module" data-code="${m.code}"><div><h2>${tr(...m.name)}</h2><code>${m.code}</code></div><div><p>${tr(...m.desc)}</p><div class="references">${ext(m.url,tr('使用文档','Documentation'))} ${m.pr?ext(m.pr,'PR #1707'):''}</div></div></article>`).join('')}
 <div class="references">${ext(links.team,tr('GPUMD 开发团队','GPUMD contributors'))}</div>
 ${sectionTitle(titleOf('lab'),more('lab',tr('查看演示','Open lab')))}
 <p class="project-summary">${tr('学量子力学时，我给笔记配了几个互动演示。比如，改变光子的散射角，就能看到电子往哪个方向反冲。','Explore five interactive models from my quantum mechanics notes. Adjust the parameters to see what the equations predict.')}</p>
 <div class="lab-links">${experiments.map(x=>`<a href="#lab/${x.id}">${tr(...x.name)} ${svg('arrow',15)}</a>`).join('')}</div></div>`
}
function lab(id){
 const x=experiments.find(d=>d.id===id)||experiments[0];
 return `<section class="page portfolio lab">${pageIntro('lab',tr('选择演示主题，调节参数，观察图像的变化。','Select an experiment and adjust its controls.'))}
 <div class="lab-links">${experiments.map(d=>`<a href="#lab/${d.id}" ${d===x?'aria-current="page"':''}>${tr(...d.name)}</a>`).join('')}</div>
 <div class="labhead"><p>${tr(...x.desc)}</p><a class="more" href="#note/lec-${number(x.lesson)}">${lessonLabel(x.lesson)} ${svg('arrow',16)}</a></div>
 <div class="demo"><iframe data-demo="${x.id}.html" sandbox="allow-scripts" src="${demoSrc(x.id+'.html')}" title="${tr(...x.name)}" lang="${document.documentElement.lang}"></iframe></div></section>`
}
function about(){
 return `<div class="page portfolio about">${pageIntro('about')}
 <p>${tr(bioZh,bioEn)}</p>
 ${sectionTitle(tr('联系方式','Find me'))}
 <div class="contact-list">${ext(links.ens,tr('巴黎高师个人主页','ENS Paris · Profile and contact'))}${ext(links.group,tr('巴黎高师理论化学组','Theoretical chemistry group'))}${ext(links.github,'GitHub · luowh35')}</div>
 </div>`
}
