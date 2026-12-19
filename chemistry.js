'use strict';
// H-bond exchange illustration inspired by Laage & Hynes,
// doi:10.1016/j.cplett.2006.11.035, Fig. 2. Motion is schematic.

// A view-space material atlas: curved softbox reflections, a transmitted
// crescent and grazing-angle light. Reused for all orientations and sizes.
function waterAtlas(size){
 const data=new Uint8ClampedArray(size*size*8);
 const sat=t=>Math.max(0,Math.min(1,t));
 const ramp=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)};
 const bell=t=>Math.exp(-t*t);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=2*i/(size-1)-1,y=2*j/(size-1)-1;
  if(x*x+y*y>1.025)continue;
  const z=Math.sqrt(Math.max(0,1-x*x-y*y));
  const l=-x*.49-y*.74+z*.46;
  const down=y*.83+x*.56,side=x*.83-y*.56;
  const U=2*x*z,V=2*y*z,W=2*z*z-1;
  const key=-.46*U-.78*V+.42*W;
  const a=.87*U-.5*V,b=.21*U+.366*V+.906*W;
  const softbox=ramp(key,.8,.99)*ramp(Math.abs(a),.54,.34)*ramp(Math.abs(b+.09),.2,.085);
  const slit=bell((b-.16)/.032)*ramp(Math.abs(a),.49,.12)*ramp(key,.7,.84);
  const glint=bell((U+.67)/.067)*bell((V+.64)/.065)*ramp(W,.07,.29);
  const line=ramp(U,.43,.75)*bell((W-.08+.09*V)/.083)*ramp(Math.abs(V+.26),.65,.3);
  const edge=(1-z)**3,crest=bell((z-.25)/.105);
  const sky=ramp(l,.08,1),base=ramp(down,-.15,.88);
  const lip=bell((z-.46+side*.09)/.155)*base;
  const pool=bell((z-.555+side*.09)/.25)*ramp(down,.15,.87);
  const refract=bell((z-.36+side*.105)/.04)*base*bell((side-.03)/.58);
  const shine=softbox*.97+slit*.84+glint+line*.86+bell((key-1)/.14)*.26;
  const rim=crest*(.21+.53*ramp(l,.25,.95)+.36*ramp(x,.55,.95));
  const band=bell((y+.22+.23*x-.26*x*x)/.245);
  const pearl=81+142*ramp(l,-.64,.86)+24*z;
  const curve=down+.19*side+.13*Math.cos(4*side);
  const inner=bell((curve-.49)/.19)*bell((side+.3)/.74);
  const catchLight=bell((curve-.62)/.052)*bell((side+.25)/.54);
  const spark=bell((z-.53)/.038)*bell((side+.17)/.38)*base;
  const lightBand=bell((x+.85+y*.12)/.048)*bell((y+.22)/.23);
  const accent=bell((side-.38)/.18)*bell((down-.765)/.052);
  const scatter=23*inner+39*catchLight+103*spark+107*lightBand+97*accent;
  const ruby=123+101*sky+29*band+106*pool+56*lip;
  for(let h=0;h<2;h++){
   const k=((j*size+i)<<3)+4*h;
   const white=shine*(h?105:186)+refract*95+edge*109+scatter*(h?.16:.58);
   data[k]=white+rim*164+(h?pearl+30*lip:ruby);
   data[k+1]=white+rim*128+(h?pearl+7+45*lip+21*base:4+31*sky+20*band+55*pool+25*lip);
   data[k+2]=white+rim*126+(h?pearl+15+48*lip+33*base:11+25*sky+16*band+39*pool+13*lip);
   data[k+3]=z*255
  }
 }
 return data
}

// The material lookup is independent of the model. Build it once, away
// from the input thread when workers are available, and reuse it on return.
const waterSource=typeof document==='undefined'?null:document.currentScript?.src;
const waterSize=232;
let sharedWaterMaterial;
if(typeof document==='undefined'){
 self.onmessage=({data:size})=>{
  const atlas=waterAtlas(size);
  self.postMessage(atlas,[atlas.buffer])
 }
}
function prepareWaterMaterial(size){
 if(!sharedWaterMaterial)sharedWaterMaterial=new Promise(resolve=>{
  let worker,timer,done=false;
  const finish=atlas=>{
   if(done)return;
   done=true;worker?.terminate();clearTimeout(timer);
   resolve(atlas||waterAtlas(size))
  };
  if(!waterSource||typeof Worker==='undefined'){finish();return}
  try{
   worker=new Worker(waterSource);
   worker.onmessage=e=>finish(e.data);
   worker.onerror=()=>finish();
   timer=setTimeout(()=>finish(),2200);
   worker.postMessage(size)
  }catch{finish()}
 });
 return sharedWaterMaterial
}

// The background is a slow schematic of H-bond exchange. Molecules drift
// through a periodic strip, rock in their local environment and redirect
// the same OH from an outgoing acceptor to an incoming oxygen.
function mountWater(){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:true});
 if(!g)return;
 canvas.id='water-field';canvas.setAttribute('aria-hidden','true');
 document.body.prepend(canvas);
 const toggle=document.createElement('button');
 toggle.id='water-toggle';$('#src').before(toggle);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,hypot,PI,atan2,abs,min,max}=Math;
 const bend=104.52*PI/180,turn=a=>atan2(sin(a),cos(a));
 const sat=t=>min(1,max(0,t));
 const smooth=t=>(t=sat(t),t*t*(3-2*t));
 let enabled=read('water')!=='off',W,H,period,gap,sites=[],frame=0,last=0,time=0;
 let x=0,y=0,tx=0,ty=0,power=0,target=0,radius,tiles;
 function label(){
  toggle.textContent=enabled?tr('背景 · 开','Background on'):tr('背景 · 关','Background off');
  toggle.title=tr('水分子振动与氢键交换示意','Water motion and hydrogen-bond exchange illustration');
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-pressed',String(enabled))
 }
 // Reuse the hero's spherical shading. Only three small blits per water;
 // material textures are cached independently of the changing OH geometry.
 function texture(data,h){
  const n=waterSize,c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d'),im=ctx.createImageData(n,n);
  for(let i=0;i<n*n;i++){
   const k=i*8+(h?4:0),p=4*i;
   if(!data[k+3])continue;
   im.data[p]=data[k];im.data[p+1]=data[k+1];im.data[p+2]=data[k+2];
   im.data[p+3]=min(255,data[k+3]*6)
  }
  ctx.putImageData(im,0,0);
  // Downsample once for the small atoms used throughout the field.
  const icon=document.createElement('canvas');icon.height=icon.width=56;
  const brush=icon.getContext('2d');brush.imageSmoothingQuality='high';
  brush.drawImage(c,0,0,56,56);
  return icon
 }
 function layout(){
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  gap=max(W<680?60:80,Math.sqrt(W*H/217));
  period=W+gap*2;
  const count=Math.ceil(period*(H+gap)/gap**2),spacing=(gap*.717)**2;
  sites=[];
  for(let i=0;i<14*count&&sites.length<count;i++){
   const X=rand()*period,Y=rand()*(H+gap)-gap/2;
   if(sites.some(a=>{
    const d=abs(a.X-X);return min(d,period-d)**2+(a.Y-Y)**2<spacing
   }))continue;
   const p=2*PI*rand(),r=(W<680?9.8:12.9)*(.74+.50*rand());
   sites.push({X,Y,p,r,freq:.49+.38*rand(),side:rand()<.5?1:-1,near:[]})
  }
  // Choose competing neighbors separated by roughly a 60-degree jump.
  // Reserve each exchanging triplet so a single water isn't being pulled
  // along multiple reaction coordinates at once.
  for(const a of sites){
   for(const b of sites){
    if(a===b)continue;
    const dx=b.X-a.X-period*Math.round((b.X-a.X)/period),dy=b.Y-a.Y,d=hypot(dx,dy);
    if(d<1.46*gap)a.near.push({b,d,angle:atan2(dy,dx)})
   }
   a.near.sort((l,r)=>l.d-r.d)
  }
  for(const a of sites){
   if(a.busy)continue;
   let score=Infinity;
   for(const u of a.near)for(const v of a.near){
    if(u===v||u.b.busy||v.b.busy)continue;
    const sep=abs(turn(v.angle-u.angle));
    if(sep<.78||sep>1.55)continue;
    const cost=abs(PI/3-sep)+abs(u.d-v.d)/gap+(u.d+v.d)/gap*.35;
    if(cost<score){a.pair=[u,v];score=cost}
   }
   if(a.pair){a.busy=true;for(const {b} of a.pair)b.busy=true}
  }
  for(const a of sites){
   a.friend=a.pair?null:a.near.find(l=>!l.b.pair?.some(e=>e.b===a)&&l.b.friend?.b!==a);
   if(a.friend)a.base=a.friend.angle;else a.base=a.p;
   if(a.pair)a.side=turn(a.pair[1].angle-a.pair[0].angle)>0?-1:1
  }
  sites.sort((a,b)=>a.r-b.r)
 }
 // Smooth advection + small independent librations. The wrapping seam is
 // outside the visible viewport, even while the cursor displaces molecules.
 function positions(t){
  const onLight=light();
  for(const a of sites){
   const {X,Y,p,freq}=a;
   const drift=t*8.6+22*sin(.011*Y+.44*t)+12*cos(.012*X+.32*t);
   const cx=((X+drift)%period+period)%period-gap;
   const cy=Y+15*sin(.008*X-.51*t)+7*cos(.012*Y+.78*t);
   const dx=cx-x,dy=cy-y,d=hypot(dx,dy);
   const focus=power*smooth(1-d/radius),push=25*focus/(d+25);
   a.x=cx+dx*push+3.1*sin(freq*1.6*t+p)+.8*sin(9*t+p);
   a.y=cy+dy*push+3.4*cos(freq*1.34*t-p)+.64*cos(11.7*t-p);
   a.focus=focus
  }
  for(const a of sites){
   if(!a.pair)continue;
   const mode=sin(t*a.freq+a.p);
   a.exchange=smooth(.5+2.95*mode);
   const approach=smooth(.5+1.24*mode);
   for(let j=0;j<2;j++){
    const {b,angle,d}=a.pair[j];
    const change=gap*(j?1-approach:approach)*.15-gap*.075+(gap*.98-d)*.37;
    b.x+=change*cos(angle);b.y+=change*sin(angle)
   }
  }
  // Keep the cores apart when the pointer or a current compresses a region.
  for(const a of sites)for(const {b} of a.near){
   if(a.X>=b.X)continue;
   const dx=b.x-a.x,dy=b.y-a.y,limit=(a.r+b.r)*1.44;
   const d2=dx*dx+dy*dy;
   if(d2>=limit*limit||!d2)continue;
   const push=.5*(limit/Math.sqrt(d2)-1);
   a.x-=dx*push;a.y-=dy*push;b.x+=dx*push;b.y+=dy*push
  }
  for(const a of sites){
   const {p,freq,focus,pair}=a;
   let phi=a.base;
   for(const l of a.near){
    const dx=l.b.x-a.x,dy=l.b.y-a.y;
    l.current=hypot(dx,dy);
    l.dir=l.current>period/2?l.angle:atan2(dy,dx)
   }
   if(pair)phi=pair[0].dir+turn(pair[1].dir-pair[0].dir)*a.exchange;
   else if(a.friend)phi=a.friend.dir;
   else phi+=t*.35;
   const phase=2*p+t*freq;
   const angle=phi+.109*sin(phase*3.1)+.045*sin(t*10+p)+focus*.42*cos(phase*3);
   const opening=bend+.046*cos(14.5*t+2*p)+.027*sin(18.5*t+p);
   a.h1=angle;a.h2=angle+a.side*opening;
   a.oh1=a.r*(1.045+.032*cos(18*t+p));
   a.oh2=a.r*(1.045+.034*sin(16.5*t-2*p));
   const margin=max(.07*W,(W-1080)*.5);
   const edge=smooth((margin+55-min(a.x,W-a.x))/100);
   const depth=sat((a.r-6)/8.5);
   a.fade=(.033+edge*.33+focus*(.15+.38*edge))*(.61+.44*depth)*(onLight?.91:1)
  }
 }
 function paint(){
  positions(time);
  g.clearRect(0,0,W,H);
  g.strokeStyle=light()?'#247d8a':'#abecf1';g.lineCap='round';
  g.lineWidth=1.22;g.setLineDash([1.45,4.2]);
  function bond(a,l,angle,oh,strength){
   const {b,dir,current:d}=l;
   if(d>gap*1.51||d<oh+a.r*.65+b.r+3)return;
   const align=smooth((cos(angle-dir)-.71)/.23),range=smooth((1.51-d/gap)/.38);
   const alpha=(a.fade+b.fade)*.58*strength*align*range;
   if(alpha<.009)return;
   const u=a.x+oh*cos(angle),v=a.y+oh*sin(angle);
   const X=b.x-u,Y=b.y-v,r=hypot(X,Y),s=(a.r*.65+1.5)/r,e=(b.r+1.5)/r;
   g.globalAlpha=min(1,alpha);g.beginPath();g.moveTo(u+X*s,v+Y*s);g.lineTo(b.x-X*e,b.y-Y*e);g.stroke()
  }
  for(const a of sites){
   if(a.pair){
    bond(a,a.pair[0],a.h1,a.oh1,1-a.exchange);
    bond(a,a.pair[1],a.h1,a.oh1,a.exchange)
   }else if(a.friend)bond(a,a.friend,a.h1,a.oh1,.74);
   for(const l of a.near){
    if(l.b===a.friend?.b||a.pair?.includes(l)||l.current>1.32*gap)continue;
    if(l.b.friend?.b===a||l.b.pair?.some(e=>e.b===a))continue;
    if(cos(a.h2-l.dir)>.89){bond(a,l,a.h2,a.oh2,.61);break}
   }
  }
  g.setLineDash([]);
  function sphere(tex,X,Y,r){g.drawImage(tex,X-r,Y-r,2*r,2*r)}
  for(const a of sites){
   const {x:X,y:Y,r,h1,h2,oh1,oh2}=a;
   if(X<-r*2||X>W+2*r||Y<-r*2||Y>H+2*r)continue;
   g.globalAlpha=min(1,a.fade);
   const fore=cos(a.p)>.04;
   if(!fore)sphere(tiles.h,X+oh2*cos(h2),Y+oh2*sin(h2),r*.62);
   sphere(tiles.o,X,Y,r);
   sphere(tiles.h,X+oh1*cos(h1),Y+oh1*sin(h1),r*.65);
   if(fore)sphere(tiles.h,X+oh2*cos(h2),Y+oh2*sin(h2),r*.63)
  }
  g.globalAlpha=1
 }
 function animate(t){
  frame=0;
  if(!enabled||document.hidden||reduced.matches||!tiles)return;
  const elapsed=t-last;
  const moving=abs(power-target)>.01||(target&&abs(tx-x)+abs(ty-y)>1);
  if(elapsed>=(moving?14:W<700?39:31)){
   const dt=min(elapsed,64);last=t;
   const k=1-Math.exp(-dt/86);
   x+=(tx-x)*k;y+=(ty-y)*k;power+=(target-power)*k;
   if(abs(power-target)<.004)power=target;
   time+=dt*.001;paint()
  }
  wake()
 }
 function wake(){
  if(!frame&&enabled&&tiles&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate)
 }
 function reset(){
  cancelAnimationFrame(frame);frame=0;power=target=0;
  canvas.hidden=!enabled;
  if(!enabled||document.hidden)return;
  if(!tiles){
   prepareWaterMaterial(waterSize).then(data=>{
    if(!tiles){tiles={o:texture(data,false),h:texture(data,true)};reset()}
   });
   return
  }
  if(!canvas.clientWidth||!canvas.clientHeight)return;
  if(canvas.clientWidth!==W||canvas.clientHeight!==H){
   W=canvas.clientWidth;H=canvas.clientHeight;
   const scale=min(devicePixelRatio||1,1.32,Math.sqrt(2050000/(W*H)));
   canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale);
   g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   radius=W<680?135:201;layout()
  }
  paint();wake()
 }
 function move(e){
  if(!enabled||reduced.matches||document.hidden||e.buttons&&e.type==='pointermove')return;
  tx=e.clientX;ty=e.clientY;
  if(!power){x=tx;y=ty}
  target=1;wake()
 }
 function release(){target=0;wake()}
 window.addEventListener('pointermove',move,{passive:true});
 window.addEventListener('pointerdown',move,{passive:true});
 window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release();else wake()},{passive:true});
 window.addEventListener('pointercancel',release);
 document.documentElement.addEventListener('pointerleave',release);
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',reset);
 reduced.addEventListener('change',reset);
 new ResizeObserver(reset).observe(canvas);
 toggle.onclick=()=>{enabled=!enabled;persist('water',enabled?'on':'off');label();reset()};
 $('#lang').addEventListener('click',label);
 $('#theme').addEventListener('click',reset);
 label();reset()
}
