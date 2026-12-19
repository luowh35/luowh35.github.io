'use strict';
// Gas-phase cage (H2O)6, O-H-H order, angstroms. Zaaiman (2023), Appendix II,
// Table S1(d), B3LYP/aug-cc-pVTZ/GD3. Geometry only. Artistic materials and radii.
// https://repository.up.ac.za/bitstream/handle/2263/94538/Zaaiman_Intermolecular_2023.pdf?sequence=3#page=187
const cageXYZ=[
 [-1.94631,3.400566,-.13021],[-1.36106,2.656298,.18339],[-2.20313,3.904851,.6459],
 [-.31777,1.343904,.324705],[-.46415,.917141,-.53487],[.574849,1.736918,.254909],
 [-1.03063,.889848,-2.44581],[-1.96973,1.183708,-2.40484],[-.99469,.138862,-3.04346],
 [-3.44244,2.052384,-1.98997],[-3.08293,2.621024,-1.2756],[-3.8108,2.649824,-2.64665],
 [1.914777,2.884791,-.28268],[1.429065,3.21633,-1.06895],[2.804892,2.673433,-.5743],
 [.09531,3.562716,-2.24463],[-.60099,3.831265,-1.62574],[-.18007,2.676437,-2.53071]
];
const cageLinks=[[1,3],[4,6],[5,12],[7,9],[10,0],[13,15],[16,0],[17,6]];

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
  const pearl=64+143*ramp(l,-.64,.86)+24*z;
  const curve=down+.19*side+.13*Math.cos(4*side);
  const inner=bell((curve-.49)/.19)*bell((side+.3)/.74);
  const catchLight=bell((curve-.62)/.052)*bell((side+.25)/.54);
  const spark=bell((z-.53)/.038)*bell((side+.17)/.38)*base;
  const lightBand=bell((x+.85+y*.12)/.048)*bell((y+.22)/.23);
  const accent=bell((side-.38)/.18)*bell((down-.765)/.052);
  const scatter=23*inner+39*catchLight+103*spark+107*lightBand+97*accent;
  const teal=42+90*sky+55*band+140*pool+59*lip;
  for(let h=0;h<2;h++){
   const k=((j*size+i)<<3)+4*h;
   const white=shine*(h?97:204)+refract*135+edge*155+scatter*(h?.19:.86);
   data[k]=white+rim*113+(h?pearl+28*lip:5+36*sky+5*band+40*pool+28*lip);
   data[k+1]=white+rim*177+(h?pearl+12+49*lip+26*base:teal);
   data[k+2]=white+rim*192+(h?pearl+20+54*lip+38*base:71+115*sky+70*band+125*pool+40*lip);
   data[k+3]=z*255
  }
 }
 return data
}

// The material lookup is independent of the model. Build it once, away
// from the input thread when workers are available, and reuse it on return.
const waterSource=typeof document==='undefined'?null:document.currentScript?.src;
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

function mountCluster(canvas){
 const g=canvas.getContext('2d',{alpha:true});
 if(!g)return {draw(){},stop(){}};
 const {cos,sin,hypot}=Math;
 const basis=[[-0.69629, -0.16944, -0.69748], [0.706, 0.01356, -0.70809], [-0.12944, 0.98545, -0.11019]];
 const sites=cageXYZ.map(([X,Y,Z])=>{
  const x=X+.5038,y=Y-2.0219,z=Z+1.0993;
  return basis.map(m=>x*m[0]+y*m[1]+z*m[2])
 });
 let ax=0,ay=0,drag,frame,settle,atlas,buffer,depth;
 const size=232;
 let disposed=false;
 function paint(fast=false){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=fast?Math.min(1.25,405/w):Math.min(2.5,Math.max(1.75,devicePixelRatio||1));
  const W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(!atlas)return;
  if(!buffer||W!==canvas.width||H!==canvas.height){
   canvas.width=W;canvas.height=H;
   buffer=g.createImageData(W,H);depth=new Float32Array(W*H)
  }
  const pixels=buffer.data;
  pixels.fill(0);depth.fill(-Infinity);
  const dark=document.documentElement.dataset.theme!=='light';
  const cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay);
  const atoms=sites.map(([x,y,z],i)=>{
   const u=x*cy+z*sy,b=z*cy-x*sy,v=y*cx-b*sx,d=y*sx+b*cx,p=17/(17-d);
   return {x:u*p,y:v*p,z:d,r:(i%3?.396:.721)*p}
  });
  const min=axis=>Math.min(...atoms.map(p=>p[axis]-p.r));
  const max=axis=>Math.max(...atoms.map(p=>p[axis]+p.r));
  const scale=Math.min(W/7.87,H/5.96,.92*H/(max('y')-min('y')),.94*W/(max('x')-min('x')));
  const ox=(W-scale*(max('x')+min('x')))/2,oy=(H-scale*(max('y')+min('y')))/2;
  for(const a of atoms){
   a.x=ox+a.x*scale;a.y=oy+a.y*scale;a.z*=scale;a.r*=scale
  }
  // Rasterize each sphere inside its own bounding box. The depth test also
  // handles partially buried H atoms when rotating through a grazing angle.
  for(let i=0;i<atoms.length;i++){
   const a=atoms[i],r=a.r,h=i%3!==0;
   const turn=(.113*a.z+.064*(a.x-W/2)+.052*(a.y-H/2))/scale;
   const ct=cos(turn),st=sin(turn);
   const loX=Math.max(0,Math.floor(a.x-r)),hiX=Math.min(W-1,Math.ceil(a.x+r));
   const loY=Math.max(0,Math.floor(a.y-r)),hiY=Math.min(H-1,Math.ceil(a.y+r));
   const neighbors=[];
   for(const b of atoms){
    if(a===b)continue;
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    if(d>2.42*(r+b.r))continue;
    neighbors.push({x:dx/d,y:dy/d,z:dz/d,s:b.r*b.r/(d*d),q:r/d})
   }
   const haze=Math.min(.33,Math.max(0,.048-a.z/scale*.098));
   for(let j=loY;j<=hiY;j++){
    const y=(j-a.y)/r,y2=1-y*y;

    for(let k=loX;k<=hiX;k++){
     const x=(k-a.x)/r,z2=y2-x*x;
     if(z2<0)continue;
     const z=Math.sqrt(z2),pz=a.z+z*r,idx=j*W+k;
     if(pz<=depth[idx])continue;
     depth[idx]=pz;
     const id=(Math.round((y*ct+x*st+1)*(size-1)/2)*size+Math.round((x*ct-y*st+1)*(size-1)/2))*8+(h?4:0);
     let visibility=1;
     for(let q=0;q<neighbors.length;q++){
      const n=neighbors[q],dot=x*n.x+y*n.y+z*n.z;
      const t=dot-n.q+.16;
      if(t<=0)continue;
      const inv=1/(1+n.q*n.q-2*n.q*dot);
      visibility*=1-Math.min(.74,n.s*t*inv*(.86+.25*inv))
     }
     const v=visibility*(1-haze),pos=idx*4;
     const bounce=(1-visibility)*.4;
     pixels[pos]=atlas[id]*v+haze*(dark?25:177)+bounce*(h?3:65);
     pixels[pos+1]=atlas[id+1]*v+haze*(dark?62:205)+bounce*(h?100:156);
     pixels[pos+2]=atlas[id+2]*v+haze*(dark?95:230)+bounce*(h?160:185);
     pixels[pos+3]=Math.max(pixels[pos+3],Math.min(255,z2*r*135))
    }
   }
  }
  g.putImageData(buffer,0,0);
  // Dotted hydrogen bonds. Hide the dots that are behind a sphere.
  for(const [a,b] of cageLinks){
   const u=atoms[a],v=atoms[b],dx=v.x-u.x,dy=v.y-u.y,dz=v.z-u.z;
   const d=hypot(dx,dy,dz),steps=Math.max(2,Math.round((d-u.r-v.r)/(.146*scale)));
   for(let j=0;j<steps;j++){
    const f=(u.r+(d-u.r-v.r)*(j+.5)/steps)/d;
    const x=u.x+dx*f,y=u.y+dy*f,z=u.z+dz*f;
    if(z<depth[Math.round(y)*W+Math.round(x)])continue;
    g.globalAlpha=Math.max(.31,Math.min(1,.68+z/scale*.133));
    g.fillStyle=dark?'#adf5fa':'#1c7d91';
    g.beginPath();g.arc(x,y,Math.max(.7,.026*scale),0,Math.PI*2);g.fill()
   }
  }
  g.globalAlpha=1
 }
 const draw=()=>{
  cancelAnimationFrame(frame);clearTimeout(settle);
  frame=requestAnimationFrame(()=>{
   paint(!!drag);
   if(drag)settle=setTimeout(()=>paint(false),130)
  })
 };
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:ax,b:ay}
 };
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  ax=drag.a-(e.clientY-drag.y)*.012;ay=drag.b+(e.clientX-drag.x)*.012;draw()
 };
 canvas.onlostpointercapture=()=>{drag=null;draw()};
 function reset(){ax=0;ay=0;draw()}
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
 prepareWaterMaterial(size).then(data=>{
  if(!disposed){atlas=data;draw()}
 });
 const observer=new ResizeObserver(draw);observer.observe(canvas);
 return {draw,stop:()=>{disposed=true;cancelAnimationFrame(frame);clearTimeout(settle);observer.disconnect()}}
}

function mountWater(){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)return;
 canvas.id='water-field';canvas.setAttribute('aria-hidden','true');
 document.body.prepend(canvas);
 const toggle=document.createElement('button');
 toggle.id='water-toggle';$('#src').before(toggle);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let sparks=[];
 let enabled=read('water')!=='off',W,H,radius,sites=[],frame=0,last=0;
 let x=0,y=0,tx=0,ty=0,power=0,target=0,dirty=null;
 function label(){
  toggle.textContent=enabled?tr('背景 · 开','Background on'):tr('背景 · 关','Background off');
  toggle.title=tr('水面波纹背景','Water surface background');
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-pressed',String(enabled))
 }
 // A family of gently folded water interfaces. The narrow highlights occur
 // where adjacent contours converge. Compute the static geometry on resize.
 function layout(){
  const {sin,cos,PI}=Math;
  const height=Math.min(980,H),n=Math.ceil(W/(W<720?3.5:6)),step=W/n;
  let seed=585;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  sites=[];
  function surface(u,t,index){
   const f=u*2*PI;
   const crest=.37+.083*sin(1.33*f+1.6)+.046*sin(2.93*f+.61)+.029*cos(4.1*f+2.6);
   const shift=.156*cos(1.74*f-.4)+.04*sin(3*f+.1);
   const v=crest+shift*t+.076*t*t*sin(1.48*f+.3)+.023*sin(3.55*f+2*t+.2)+.012*t;
   if(index===0)return v;
   if(index===1)return .39+.14*cos(f*1.26-.2)+.07*sin(f*2.7+.3)+.055*t*t+.06*t*sin(f*2.2+1.3)+.018*cos(f*3.1+2*t);
   return .86+.09*sin(f*1.43+.9)+.03*cos(3*f+1.8)+.065*t*cos(2*f+.1)+.022*t*t
  }
  for(const [index,count,alpha] of [[0,40,.24],[1,21,.15],[2,25,.11]]){
   for(let j=0;j<count;j++){
    const t=j/(count-1)*2-1,line=[];
    for(let i=0;i<=n;i++)line.push(surface(i/n,t,index)*height);
    sites.push({line,step,alpha:alpha*(.22+.78*(1-t*t))*(.5+.7*rand()),width:j%9===1?1.2:.67})
   }
  }
  sparks=Array.from({length:Math.min(1000,Math.round(W*H/1150))},()=>{
   const X=rand()*W;
   const Y=rand()<.72?surface(X/W,2*rand()-1,rand()<.8?0:1)*height+height*.145*(rand()-.5):rand()*H;
   return {X,Y,r:.25+rand()**3*1.2,alpha:.045+rand()**2*.48}
  })
 }
 function paint(full){
  const dark=!light(),w=radius+30;
  const box=[x-w,y-w,x+w,y+w],prev=dirty||box;
  const left=full?0:Math.floor(Math.min(box[0],prev[0])),top=full?0:Math.floor(Math.min(box[1],prev[1]));
  const right=full?W:Math.ceil(Math.max(box[2],prev[2])),bottom=full?H:Math.ceil(Math.max(box[3],prev[3]));
  dirty=power?box:null;
  g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();g.clearRect(left,top,right-left,bottom-top);
  const sx=W<680?.18:Math.max(.13,(W-1080)/(W*2));
  function tones(k){
   const tone=g.createLinearGradient(0,0,W,0);
   const rgb=dark?'124,227,234':'29,118,150';
   for(const [pos,a] of [[0,1],[sx*.7,.75],[sx+.11,.12],[.5,.085],[.76,.32],[1-sx*.35,1],[1,.78]]){
    tone.addColorStop(pos,'rgba('+rgb+','+a*k+')')
   }
   return tone
  }
  // Moving the pointer bends the local interface without a continuous timer.
  const wave=(dx,dy)=>{
   const q=(dx*dx+dy*dy)/(radius*radius);
   if(q>=1||!power)return 0;
   return power*(1-q)**3*Math.cos(9*q)
  };
  if(power){
   const glow=g.createRadialGradient(x,y,0,x,y,radius);
   glow.addColorStop(0,dark?'rgba(75,194,225,.09)':'rgba(88,185,196,.12)');
   glow.addColorStop(1,'rgba(39,162,183,0)');
   g.globalAlpha=power;g.fillStyle=glow;g.fillRect(left,top,right-left,bottom-top)
  }
  g.strokeStyle=tones(dark?.85:.78);
  for(const {line,step,alpha,width} of sites){
   g.beginPath();g.lineWidth=width;g.globalAlpha=alpha;
   const start=Math.max(0,Math.floor(left/step)-4),end=Math.min(line.length-1,Math.ceil(right/step)+4);
   for(let i=start;i<=end;i++){
    const X=i*step,Y=line[i],dx=X-x,dy=Y-y,k=wave(dx,dy);
    g.lineTo(X+k*dx*.12,Y+k*(dy*.35-16))
   }
   g.stroke()
  }
  const tone=tones(.98);
  for(const s of sparks){
   if(s.X<left-10||s.Y<top-12||s.X>right+10||s.Y>bottom+12)continue;
   const dx=s.X-x,dy=s.Y-y,k=wave(dx,dy),a=Math.abs(k);
   g.fillStyle=a>.12?(dark?'#bbfaff':'#0a768b'):tone;
   g.globalAlpha=s.alpha*(.84+.16*a);
   g.beginPath();g.arc(s.X+k*dx*.15,s.Y+k*(dy*.35-16),s.r*(1+a*.48),0,2*Math.PI);g.fill()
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
  radius=W<680?122:182;layout();paint(true)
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

