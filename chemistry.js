'use strict';
// Illustrative cyclic water hexamer, with alternating free O-H bonds.
// Distances use angstroms. The contours are decorative, not a density calculation.
function mountCluster(canvas){
 const g=canvas.getContext('2d'),{cos,sin,PI,hypot}=Math;
 const sites=[],atoms=[],edges=[];
 const unit=v=>v.map(t=>t/hypot(...v));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const angle=104.5*PI/180;
 for(let i=0;i<6;i++){
  const t=(i+.13)*PI/3;
  sites.push([2.77*cos(t),2.77*sin(t),.13*(-1)**i])
 }
 sites.forEach((o,i)=>{
  const d=unit(sites[(i+1)%6].map((x,k)=>x-o[k]));
  const radial=unit(cross(d,[0,0,1])),normal=cross(radial,d);
  const tilt=(i%2?1:-1)*.63;
  const f=d.map((x,k)=>x*cos(angle)+sin(angle)*(radial[k]*cos(tilt)+normal[k]*sin(tilt)));
  atoms.push(o,o.map((x,k)=>x+.96*d[k]),o.map((x,k)=>x+.96*f[k]));
  edges.push([3*i,3*i+1],[3*i,3*i+2],[3*i+1,(3*i+3)%18,true])
 });
 let ax=-.58,ay=.14,drag,frame;
 function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  canvas.width=w*ratio;canvas.height=h*ratio;
  g.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2);
  const dark=document.documentElement.dataset.theme!=='light';
  const scale=Math.min(w/8.9,h/8.35);
  g.scale(scale,scale);
  const pts=atoms.map(([x,y,z])=>{
   const a=x*cos(ay)+z*sin(ay),b=z*cos(ay)-x*sin(ay),c=y*cos(ax)-b*sin(ax),d=y*sin(ax)+b*cos(ax);
   const p=1+.048*d;
   return {x:(a*.98-c*.2)*p,y:(c*.98+a*.2)*p,z:d,p}
  });
  // Nested contours suggest the sixfold symmetry of the cluster.
  g.save();g.rotate(.15);g.scale(1,.8);
  g.strokeStyle=dark?'#73d3de':'#287075';
  g.lineWidth=.014;
  for(let i=0;i<17;i++){
   g.globalAlpha=.16*(1-i/17);
   g.beginPath();
   for(let j=0;j<=180;j++){
    const t=j*PI/90,r=3.04+i*.115+.18*cos(6*t-.72)+.08*sin(4*t+i*.08);
    g.lineTo(r*cos(t),r*sin(t))
   }
   g.closePath();g.stroke()
  }
  g.restore();
  const layers=pts.map((p,i)=>({z:p.z,draw(){
   const O=i%3===0,r=(O?.48:.266)*p.p;
   const shade=g.createRadialGradient(p.x-r*.36,p.y-r*.45,0,p.x,p.y,r);
   const palette=O?['#ffe1cb','#fb9880','#e36053','#993842','#592d3b']:['#ffffff','#ebfafb','#b5d8e1','#7294ab','#45596c'];
   [0,.28,.61,.89,1].forEach((t,k)=>shade.addColorStop(t,palette[k]));
   g.fillStyle=shade;g.beginPath();g.arc(p.x,p.y,r,0,2*PI);g.fill()
  }}));
  for(const [a,b,weak] of edges){
   const u=pts[a],v=pts[b],dx=v.x-u.x,dy=v.y-u.y,len=hypot(dx,dy);
   if(len<.01)continue;
   layers.push({z:Math.min(u.z,v.z)-.001,draw(){
    g.save();g.translate(u.x,u.y);g.rotate(Math.atan2(dy,dx));
    if(weak){
     g.strokeStyle=dark?'#80cecfd9':'#338391cf';g.setLineDash([.1,.12]);g.lineWidth=.041
    }else{
     const gradient=g.createLinearGradient(0,-.093,0,.093);
     gradient.addColorStop(0,'#83a2ad');gradient.addColorStop(.33,'#e1eff0');gradient.addColorStop(1,'#577587');
     g.strokeStyle=gradient;g.lineWidth=.186
    }
    g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();g.restore()
   }})
  }
  layers.sort((a,b)=>a.z-b.z).forEach(item=>item.draw())
 }
 const draw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:ax,b:ay}
 };
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  ax=drag.a-(e.clientY-drag.y)*.012;ay=drag.b+(e.clientX-drag.x)*.012;draw()
 };
 canvas.onlostpointercapture=()=>drag=null;
 function reset(){ax=-.58;ay=.14;draw()}
 canvas.ondblclick=reset;
 canvas.onkeydown=e=>{
  if(e.key==='Home')reset();
  else if(e.key==='ArrowLeft')ay-=.16;
  else if(e.key==='ArrowRight')ay+=.16;
  else if(e.key==='ArrowUp')ax+=.16;
  else if(e.key==='ArrowDown')ax-=.16;
  else return;
  e.preventDefault();draw()
 };
 const observer=new ResizeObserver(draw);observer.observe(canvas);
 paint();
 return {draw,stop:()=>{cancelAnimationFrame(frame);observer.disconnect()}}
}

// A schematic hydration layer. Only the neighborhood of a moving pointer is redrawn.
function mountWater(){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)return;
 canvas.id='water-field';canvas.setAttribute('aria-hidden','true');
 document.body.prepend(canvas);
 const toggle=document.createElement('button');
 toggle.id='water-toggle';$('#src').before(toggle);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const half=104.5*Math.PI/360;
 let enabled=read('water')!=='off',W,H,radius,sites=[],frame=0,last=0;
 let x=0,y=0,tx=0,ty=0,power=0,target=0,dirty=null;
 function label(){
  toggle.textContent=enabled?tr('背景 · 开','Background on'):tr('背景 · 关','Background off');
  toggle.title=tr('水分子背景','Water molecules');
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-pressed',String(enabled))
 }
 function layout(){
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const gap=Math.max(W<680?60:68,Math.sqrt(W*H/265));
  // Keep the layer irregular without crowding the atoms together.
  const count=Math.ceil((W+64)*(H+64)/gap**2),minDistance=(gap*.69)**2;
  sites=[];
  for(let i=0;i<8*count&&sites.length<count;i++){
   const X=rand()*(W+64)-32,Y=rand()*(H+64)-32;
   if(sites.some(a=>(a.X-X)**2+(a.Y-Y)**2<minDistance))continue;
   const nearEdge=Math.min(X,W-X);
   const margin=Math.max(0,Math.min(1,(Math.max(W*.1,(W-1080)/2)+58-nearEdge)/108));
   sites.push({X,Y,x:X,y:Y,scale: .77+.48*rand(),base:(.055+.18*margin)*(.65+.45*rand()),angle:rand()*Math.PI*2,links:[]})
  }
  for(const a of sites){
   for(const b of sites){
    if(a===b||Math.abs(a.X-b.X)>110)continue;
    const dx=b.X-a.X,dy=b.Y-a.Y,d=Math.hypot(dx,dy);
    if(d<105)a.links.push({b,d,angle:Math.atan2(dy,dx)})
   }
   a.links.sort((a,b)=>a.d-b.d);
   if(a.links.length&&rand()<.86)a.angle=a.links[0].angle+(rand()<.5?half:-half)+(rand()-.5)*.4
  }
 }
 function paint(full){
  const dark=!light(),ink=dark?'#81d7db':'#126b7a',oxygen=dark?'#ff9684':'#a83d35',hydrogen=dark?'#bde8fc':'#2e6b74';
  const r=radius+148;
  const box=[x-r,y-r,x+r,y+r],prev=dirty||box;
  const left=full?0:Math.floor(Math.min(box[0],prev[0])),top=full?0:Math.floor(Math.min(box[1],prev[1]));
  const right=full?W:Math.ceil(Math.max(box[2],prev[2])),bottom=full?H:Math.ceil(Math.max(box[3],prev[3]));
  dirty=power?box:null;
  g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();g.clearRect(left,top,right-left,bottom-top);
  const near=[];
  for(const a of sites){
   if(a.X<left-132||a.X>right+132||a.Y<top-132||a.Y>bottom+132)continue;
   near.push(a);
   const dx=x-a.X,dy=y-a.Y,d=Math.hypot(dx,dy);
   const weight=power*Math.max(0,1-d/radius)**1.65;
   const turn=Math.atan2(dy,dx)-a.angle;
   a.rot=a.angle+1.35*weight*Math.sin(turn);
   a.x=a.X-34*weight*dx/(d+18);a.y=a.Y-34*weight*dy/(d+18);
   a.alpha=(a.base+weight*.52)*(dark?1:.8)
  }
  g.lineWidth=1;g.strokeStyle=ink;g.setLineDash([2.5,4]);
  for(const a of near){
   for(const link of a.links){
    const b=link.b,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    const diff=Math.atan2(dy,dx)-a.rot;
    const align=Math.max(Math.cos(diff+half),Math.cos(diff-half));
    if(align<.82||d<28||d>106)continue;
    g.globalAlpha=a.alpha*(align-.82)*4*Math.min(1,(106-d)/22);
    g.beginPath();g.moveTo(a.x+dx*16/d,a.y+dy*16/d);g.lineTo(b.x-dx*6/d,b.y-dy*6/d);g.stroke()
   }
  }
  g.setLineDash([]);
  for(const a of near){
   g.save();g.translate(a.x,a.y);g.rotate(a.rot);g.scale(a.scale,a.scale);
   g.globalAlpha=a.alpha;g.strokeStyle=ink;g.lineWidth=1.2;
   g.beginPath();g.moveTo(8,-10.3);g.lineTo(0,0);g.lineTo(8,10.3);g.stroke();
   g.fillStyle=hydrogen;
   for(const h of [-10.3,10.3]){g.beginPath();g.arc(8,h,2.4,0,Math.PI*2);g.fill()}
   g.fillStyle=oxygen;g.beginPath();g.arc(0,0,4.7,0,Math.PI*2);g.fill();
   g.restore()
  }
  g.restore()
 }
 function animate(t){
  frame=0;
  if(!enabled||document.hidden||reduced.matches)return;
  const elapsed=t-last;
  if(elapsed<14){wake();return}
  last=t;
  const k=1-Math.exp(-Math.min(elapsed,34)/74);
  x+=(tx-x)*k;y+=(ty-y)*k;power+=(target-power)*k;
  if(Math.abs(power-target)<.006)power=target;
  if(Math.hypot(tx-x,ty-y)<.6){x=tx;y=ty}
  paint(false);
  if(power!==target||x!==tx||y!==ty)wake()
 }
 function wake(){if(!frame&&enabled&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate)}
 function reset(){
  cancelAnimationFrame(frame);frame=0;dirty=null;power=target=0;
  canvas.hidden=!enabled;
  if(!enabled||document.hidden)return;
  W=canvas.clientWidth;H=canvas.clientHeight;
  const scale=Math.min(devicePixelRatio||1,1.5,Math.sqrt(3000000/(W*H)));
  canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale);
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  radius=W<680?148:222;layout();paint(true)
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
 window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()},{passive:true});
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

