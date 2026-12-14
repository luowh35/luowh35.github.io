'use strict';
const links={
  ens:'https://cpcv.chimie.ens.fr/people/luo-wenhao',
  group:'https://cpcv.chimie.ens.fr/teams/theo',
  github:'https://github.com/luowh35',
  gpumd:'https://github.com/brucefan1983/GPUMD',
  team:'https://gpumd.cn/teams_en.html'
};
const papers=[
 {id:'water',year:2026,venue:'AIP Advances',issue:'16, 045202',
  name:['水分子怎样离开液面？','How does a water molecule escape the surface?'],
  title:'Water evaporation with machine learning interatomic potentials trained on MB-pol',
  by:'Wen-Hao Luo, Lei Zhang, Ke Chen, Kun Cao',
  desc:['我们用 MB-pol 数据训练机器学习势，追踪水分子从液面进入气相的过程。','We trained a potential on MB-pol data to follow water molecules as they leave the liquid surface and enter the vapor.'],
  url:'https://doi.org/10.1063/5.0311226'},
 {id:'alumina',year:2025,venue:'Physical Review Materials',issue:'9, 023801',pick:true,
  name:['氧化铝的晶体结构与能量景观','Mapping the energy landscape of alumina'],
  title:'Exploring the energy landscape of aluminas through machine learning interatomic potential',
  by:'Lei Zhang, Wenhao Luo, Renxi Liu, Mohan Chen, Zhongbo Yan, Kun Cao',
  desc:['同一种化学成分能形成多种晶体。我们用机器学习势搜索氧化铝的候选结构，比较它们在不同温度和压力下的稳定性。','We used a machine-learned potential to search for crystal structures of alumina and compare their stability across temperatures and pressures.'],
  url:'https://doi.org/10.1103/PhysRevMaterials.9.023801'},
 {id:'step',year:2026,venue:'arXiv',issue:'2607.17129',
  name:['用自旋张量学习磁性势能面','Learning magnetic energy surfaces with spin tensors'],
  title:'STEP: Spin Tensor Equivariant Potential for Data-Efficient Learning of Magnetic Potential Energy Surfaces',
  by:'Yuanqing Gao, Wen-Hao Luo, Lei Zhang, Jielong Zhang, Yan He, Kun Cao',
  desc:['原子位置不变时，自旋转向也会改变能量。STEP 把自旋和局部原子环境一起编码，研究怎样用更少的训练数据学习这种关系。','Rotating a spin can change the energy even when the atoms stay fixed. STEP encodes spins together with their local environments to learn this dependence from fewer examples.'],
  url:'https://arxiv.org/abs/2607.17129'},
 {id:'spin',year:2026,venue:'arXiv',issue:'2601.20946',
  name:['自旋角动量去了哪里？','Where does spin angular momentum go?'],
  title:'Spin angular momentum transfer in the Einstein-de Haas effect',
  by:'Xin Nie, Wenhao Luo, Kun Cao, Dao-Xin Yao',
  desc:['把晶格振动和晶体整体转动分开，就能分别追踪它们在爱因斯坦–德哈斯效应中获得的角动量与动能。','Separating lattice vibrations from the overall rotation of a crystal lets us track the angular momentum and kinetic energy each receives in the Einstein–de Haas effect.'],
  url:'https://arxiv.org/abs/2601.20946'}
];
const modulesMD=[
 {code:'gpumd_replica',name:['多副本动力学','Replica dynamics'],desc:['让多个体系在 GPU 上并行演化，支持副本交换分子动力学（REMD）和并行副本动力学（PRD）。','Run multiple replicas on GPUs using replica exchange molecular dynamics (REMD) or parallel replica dynamics (PRD).'],url:'https://www.gpumd.org/gpumd-replica/index.html',pr:'https://github.com/brucefan1983/GPUMD/pull/1707'},
 {code:'ensemble qtb',name:['量子热浴','Quantum thermal bath'],desc:['给不同频率的振动分配不同强度的噪声，在经典分子动力学中近似考虑核量子效应。','Use frequency-dependent noise in classical molecular dynamics to approximate nuclear quantum effects.'],url:'https://www.gpumd.org/gpumd/input_parameters/ensemble_qtb.html'},
 {code:'ensemble ttm',name:['双温模型','Two-temperature model'],desc:['把电子温度场与原子运动耦合，模拟电子和晶格之间的能量交换。','Couple an electronic temperature field to atomic motion to simulate energy exchange between electrons and the lattice.'],url:'https://gpumd.org/gpumd/input_parameters/ensemble_ttm.html'}
];
const experiments=[
 {id:'angular',lesson:21,name:['球谐函数','Spherical harmonics'],desc:['旋转波函数，比较空间相位与角概率密度。','Rotate an orbital and compare its phase with its angular probability density.']},
 {id:'shooting',lesson:12,name:['打靶法','Shooting method'],desc:['微调能量，观察波函数在远处发散或衰减。','Tune the energy and follow the tail of the wavefunction.']},
 {id:'box',lesson:11,name:['无限深方势阱','Particle in a box'],desc:['寻找让波函数在两面墙上都归零的能量。','Find energies for which the wavefunction vanishes at both walls.']},
 {id:'ring',lesson:10,name:['圆环上的定态','Stationary states on a ring'],desc:['改变时间，比较波函数实部和概率密度。','Change the time to compare the real part of a wavefunction with its probability density.']},
 {id:'compton',lesson:3,name:['康普顿散射','Compton scattering'],desc:['改变光子的散射角，观察电子如何反冲。','Change the photon scattering angle to see how the electron recoils.']}
];
const labels={home:['首页','Home'],research:['研究','Research'],projects:['项目','Projects'],study:['学习笔记','Notes'],about:['关于','About'],lab:['交互实验室','Physics lab'],notes:['笔记库','Library'],saved:['收藏','Bookmarks']};
const titleOf=k=>tr(...labels[k]);
function ext(url,label,icon='out'){return `<a class="external" href="${url}" target="_blank" rel="noopener noreferrer">${label} ${svg(icon,15)}</a>`}
function more(path,label){return `<a class="more" href="#${path}">${label} ${svg('arrow',15)}</a>`}
function pageIntro(id,desc=''){
 return `<div class="page-intro"><div class="path"><a href="#home">~</a> / ${id}</div><h1>${titleOf(id)}</h1>${desc?'<p>'+desc+'</p>':''}</div>`
}
function locationText(){
 return position&&active?esc([active.code,position.lesson,english&&position.subtitle?position.subtitle:position.title].filter(Boolean).join(' · ')):tr('课程笔记与公式推导','Lecture notes and derivations')
}
function shortcut(icon,title,desc,path){
 return `<a class="shortcut" href="#${path}">${svg(icon,21)}<span><strong>${title}</strong><small ${path==='study'?'id="spot"':''}>${desc}</small></span>${svg('next',16)}</a>`
}
function landing(){
 const features=papers.slice(0,2).map(p=>`<a class="featured" href="#research/${p.id}">
 <span class="byline">${p.year}<i></i>${p.venue}</span>
 <strong>${tr(...p.name)}</strong>${svg('arrow',17)}</a>`).join('');
 return `<div class="landing">
 <section class="identity"><div class="bio">
 <div class="prompt"><span>$</span> whoami</div>
 <h1>Wenhao Luo<i class="cursor" aria-hidden="true"></i></h1>
 <p class="role">${tr('理论化学博士生','PhD student in theoretical chemistry')} <span>@</span> <a href="${links.ens}" target="_blank" rel="noopener">ENS Paris</a></p>
 <p class="bio-copy">${tr('我用分子模拟和机器学习研究水与材料的微观结构，也为分子动力学软件 GPUMD 写代码。','I study water and materials using molecular simulations and machine learning. I also contribute to GPUMD, an open-source molecular dynamics package.')}</p>
 <div class="net"><a href="${links.github}" target="_blank" rel="noopener">${svg('github',18)} GitHub ${svg('out',14)}</a><a href="${links.ens}" target="_blank" rel="noopener">${svg('university',18)} ${tr('ENS 主页','ENS profile')} ${svg('out',14)}</a></div>
 </div><div class="sculpture"><canvas id="knot" width="460" height="330" tabindex="0" role="img" aria-label="${tr('三叶结。拖动或按方向键旋转，双击或按 Home 键复位。','Trefoil knot. Drag or use arrow keys to rotate. Double-click or press Home to reset.')}"></canvas></div></section>
 <div class="landing-lists">
 <section>${sectionTitle(tr('精选研究','Selected research'),more('research',tr('全部研究','View all')))}${features}</section>
 <section>${sectionTitle(tr('项目与笔记','Projects & notes'))}
 ${shortcut('code','GPUMD',tr('开源分子动力学软件','Molecular dynamics on GPUs'),'projects')}
 ${shortcut('trace',titleOf('lab'),tr('5 个物理演示','5 interactive demonstrations'),'lab')}
 ${shortcut('book',titleOf('study'),locationText(),'study')}</section>
 </div></div>`
}
function publication(p){
 const authors=esc(p.by).replace(/Wen-?Hao Luo|Wenhao Luo/gi,s=>'<b>'+s+'</b>');
 return `<article class="paper">
 <div class="byline">${p.year} <i></i> ${p.venue} ${p.issue}${p.pick?' <span>Editors’ Suggestion</span>':''}</div>
 <h2><a href="${p.url}" target="_blank" rel="noopener">${esc(p.title)} ${svg('out',19)}</a></h2>
 <p class="authors">${authors}</p>
 <p class="explain">${tr(...p.desc)}</p>
 </article>`
}
function research(){
 return `<div class="portfolio page">${pageIntro('research')}
 ${sectionTitle(tr('期刊论文','Journal articles'))}${papers.slice(0,2).map(publication).join('')}
 ${sectionTitle(tr('预印本','Preprints'))}${papers.slice(2).map(publication).join('')}</div>`
}
function projects(){
 return `<div class="portfolio page">${pageIntro('projects')}
 ${sectionTitle('GPUMD',ext(links.gpumd,'GitHub'))}
 <p class="project-summary">${tr('GPUMD 是在 GPU 上运行的开源分子动力学软件。下面是我参与开发的三个模块。','GPUMD is an open-source package for molecular dynamics on GPUs. These are three modules I contributed to.')}</p>
 ${modulesMD.map(m=>`<article class="module" data-code="${m.code}"><div><h2>${tr(...m.name)}</h2><code>${m.code}</code></div><div><p>${tr(...m.desc)}</p><div class="references">${ext(m.url,tr('使用文档','Documentation'))} ${m.pr?ext(m.pr,'PR #1707'):''}</div></div></article>`).join('')}
 <div class="references">${ext(links.team,tr('GPUMD 开发团队','GPUMD contributors'))}</div>
 ${sectionTitle(titleOf('lab'),more('lab',tr('打开实验室','Open lab')))}
 <p class="project-summary">${tr('从康普顿散射到球谐函数，把量子力学笔记中的公式做成可以调参数、换视角的交互演示。','Explore five interactive models from my quantum mechanics notes. Adjust the parameters to see what the equations predict.')}</p>
 <div class="lab-links">${experiments.map(x=>`<a href="#lab/${x.id}">${tr(...x.name)} ${svg('arrow',15)}</a>`).join('')}</div></div>`
}
function lab(id){
 const x=experiments.find(d=>d.id===id)||experiments[0];
 return `<section class="page portfolio lab">${pageIntro('lab',tr('选择一个实验，在下方调整参数。','Select an experiment and adjust its controls. The interactive labels and lecture notes are in Chinese.'))}
 <div class="lab-links">${experiments.map(d=>`<a href="#lab/${d.id}" ${d===x?'aria-current="page"':''}>${tr(...d.name)}</a>`).join('')}</div>
 <div class="labhead"><p>${tr(...x.desc)}</p><a class="more" href="#note/lec-${number(x.lesson)}">Lecture ${x.lesson} ${svg('arrow',16)}</a></div>
 <div class="demo"><iframe data-demo="${x.id}.html" sandbox="allow-scripts" src="${x.id}.html?theme=${light()?'light':'dark'}" title="${tr(...x.name)}" lang="zh-CN"></iframe></div></section>`
}
function about(){
 return `<div class="page portfolio about">${pageIntro('about')}
 <p>${tr('我是 Wenhao Luo，在巴黎高等师范学院（ENS Paris）攻读理论化学博士，之前在中山大学学习凝聚态物理。','I’m Wenhao Luo, a PhD student in theoretical chemistry at École normale supérieure in Paris. I previously studied condensed matter physics at Sun Yat-sen University.')}</p>
 <p>${tr('水分子怎样离开液面？同样的铝原子和氧原子，为什么会排成不同的晶体？我用分子动力学模拟追踪原子怎样运动，用机器学习势计算原子之间的相互作用。','How does a water molecule leave the liquid surface? Why can the same aluminum and oxygen atoms form different crystals? I use molecular dynamics to follow atomic motion and machine learning to model the forces between atoms.')}</p>
 <p>${tr('做模拟时，我也会写代码解决计算上的问题。这个网站收录了我参与的开源项目、论文和学习过程中整理的中文笔记。','I also write simulation software. This site collects my open-source contributions, research papers, and study notes. The notes are written in Chinese.')}</p>
 ${sectionTitle(tr('找到我','Find me'))}
 <div class="contact-list">${ext(links.ens,tr('ENS Paris · 个人主页与联系方式','ENS Paris · Profile and contact'))}${ext(links.group,tr('巴黎高师理论化学组','Theoretical chemistry group'))}${ext(links.github,'GitHub · @luowh35')}</div>
 </div>`
}
