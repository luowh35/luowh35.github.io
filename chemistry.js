'use strict';
// A schematic liquid-vapor slice. Oxygen positions and two O-H displacement
// vectors (angstroms) from a small locally generated rigid-water Monte Carlo
// model. The grid samples the height at half the smoothed liquid density.
// Visual references: de la Puente & Laage, doi:10.1063/5.0210884, Fig. 1,
// and Laage & Hynes, doi:10.1016/j.cplett.2006.11.035, Fig. 2.
// All artwork is original. Motion is illustrative, not a trajectory.
const waterCut={"w":18.64,"d":13.45,"surface":[[0.72,0.73,0.39,-0.18,-0.61,-0.69,-0.58,-0.47,-0.38,-0.19,0.17],
 [0.56,0.68,0.49,0.01,-0.41,-0.52,-0.46,-0.42,-0.36,-0.19,0.11],
 [0.29,0.49,0.52,0.26,-0.08,-0.24,-0.31,-0.39,-0.38,-0.22,0.0],
 [-0.06,0.17,0.45,0.46,0.24,0.01,-0.21,-0.43,-0.47,-0.3,-0.15],
 [-0.48,-0.26,0.25,0.53,0.43,0.13,-0.24,-0.57,-0.66,-0.47,-0.37],
 [-0.91,-0.71,-0.1,0.43,0.42,0.08,-0.37,-0.78,-0.92,-0.76,-0.7],
 [-1.25,-1.07,-0.49,0.11,0.21,-0.1,-0.54,-0.96,-1.15,-1.07,-1.06],
 [-1.49,-1.31,-0.82,-0.31,-0.13,-0.32,-0.68,-1.03,-1.22,-1.24,-1.31],
 [-1.61,-1.44,-1.05,-0.64,-0.43,-0.51,-0.75,-1.0,-1.13,-1.21,-1.39],
 [-1.61,-1.49,-1.19,-0.87,-0.64,-0.63,-0.78,-0.92,-0.95,-1.03,-1.29],
 [-1.49,-1.47,-1.28,-1.04,-0.83,-0.76,-0.85,-0.9,-0.82,-0.81,-1.08],
 [-1.25,-1.34,-1.29,-1.17,-1.0,-0.92,-0.97,-0.99,-0.84,-0.7,-0.84],
 [-0.87,-1.06,-1.19,-1.21,-1.11,-1.04,-1.1,-1.14,-1.0,-0.73,-0.64],
 [-0.43,-0.67,-0.96,-1.11,-1.1,-1.06,-1.13,-1.2,-1.11,-0.79,-0.48],
 [-0.03,-0.26,-0.66,-0.91,-0.96,-0.96,-1.03,-1.12,-1.07,-0.76,-0.33],
 [0.29,0.09,-0.33,-0.66,-0.79,-0.83,-0.86,-0.9,-0.86,-0.6,-0.14],
 [0.55,0.4,-0.02,-0.44,-0.68,-0.75,-0.72,-0.67,-0.61,-0.39,0.04],
 [0.71,0.63,0.23,-0.3,-0.66,-0.73,-0.64,-0.53,-0.44,-0.24,0.16],
 [0.71,0.73,0.4,-0.17,-0.6,-0.68,-0.57,-0.46,-0.38,-0.19,0.17]],
 "slab":[[4.362,3.772,4.681,0.634,0.702,0.145,0.384,-0.763,0.432],
 [8.439,5.381,-5.428,0.592,-0.214,-0.721,-0.006,0.957,0.03],
 [7.058,4.095,0.177,-0.263,0.842,0.371,-0.712,-0.233,-0.595],
 [7.284,2.102,-4.43,-0.561,0.546,-0.551,0.832,-0.041,-0.471],
 [-6.645,2.907,0.209,0.809,-0.118,0.498,-0.001,0.927,-0.24],
 [-8.096,3.578,-4.624,-0.082,-0.415,0.859,-0.619,0.729,0.026],
 [-6.752,5.624,-0.536,-0.939,-0.013,-0.185,0.404,0.263,-0.827],
 [-5.003,5.433,1.651,-0.501,0.167,0.798,-0.551,0.339,-0.705],
 [-6.993,1.778,5.256,0.666,0.355,0.589,0.486,-0.571,-0.595],
 [-5.314,3.459,-4.708,0.121,-0.379,0.87,-0.949,0.072,-0.101],
 [-6.328,6.214,3.876,0.316,0.799,0.423,-0.512,-0.443,0.676],
 [-8.415,4.528,5.127,-0.546,0.104,-0.78,0.258,-0.922,-0.009],
 [-2.432,6.266,-0.14,-0.08,0.691,-0.658,-0.882,-0.091,0.361],
 [-1.776,0.818,-5.071,-0.812,-0.481,0.159,0.491,-0.552,-0.608],
 [-1.446,1.018,0.335,0.084,-0.033,-0.953,0.855,-0.282,0.326],
 [-5.342,0.48,3.236,0.193,0.483,-0.804,0.708,-0.641,0.071],
 [-2.766,-0.736,4.121,0.704,-0.523,0.384,0.311,0.903,0.062],
 [-0.231,3.557,-3.023,-0.049,-0.928,0.229,-0.172,0.459,0.822],
 [-3.899,2.075,1.039,0.586,0.539,0.531,0.576,-0.639,-0.42],
 [-3.496,4.421,4.851,-0.822,-0.348,0.347,0.556,0.115,0.771],
 [-0.488,0.796,-2.587,0.785,-0.547,-0.032,-0.284,0.064,-0.912],
 [-4.865,2.445,-2.001,0.87,-0.322,0.235,-0.594,-0.462,0.591],
 [1.478,1.166,1.433,0.547,0.318,-0.719,0.604,-0.479,0.567],
 [-0.052,4.873,-0.416,-0.946,0.076,0.125,0.362,0.032,0.885],
 [-2.684,4.163,2.255,-0.218,0.085,0.928,-0.791,0.283,-0.459],
 [-0.656,1.099,3.192,0.841,-0.149,-0.432,-0.499,0.53,-0.622],
 [1.371,3.302,-5.555,-0.863,0.042,0.413,0.102,0.849,-0.43],
 [-1.894,6.015,-4.877,0.701,0.614,-0.219,-0.709,0.218,-0.605],
 [3.405,2.719,-3.542,-0.597,0.22,-0.715,-0.387,-0.776,0.405],
 [2.477,0.251,-3.109,0.141,-0.175,0.93,0.529,-0.658,-0.451],
 [5.526,1.043,1.804,-0.637,-0.384,0.602,-0.2,0.936,0.004],
 [3.31,-0.048,3.292,0.776,-0.001,0.56,-0.604,-0.608,0.426],
 [1.263,4.009,1.971,0.905,0.117,-0.29,-0.162,-0.939,-0.092],
 [0.796,5.983,3.723,0.045,-0.711,-0.64,-0.176,0.782,-0.522],
 [1.054,6.159,-2.635,0.041,-0.77,-0.567,-0.304,-0.338,0.842],
 [5.417,0.572,-2.862,-0.122,0.817,-0.483,0.901,-0.259,-0.191],
 [7.833,1.391,0.183,-0.663,-0.353,0.593,-0.289,0.895,-0.177],
 [5.514,0.039,4.685,0.825,0.265,-0.407,0.046,0.354,0.888],
 [4.897,3.464,-1.404,-0.554,0.159,0.764,-0.614,-0.073,-0.73],
 [3.623,0.578,-0.54,0.698,0.081,-0.649,0.44,0.117,0.842],
 [4.492,3.587,1.822,-0.46,-0.002,0.839,0.413,0.862,-0.045],
 [6.937,4.897,-3.34,0.519,0.117,-0.796,-0.082,-0.949,0.096],
 [5.458,6.506,1.837,0.649,0.649,0.273,-0.767,0.517,-0.246]]};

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


// Display an open cut through the top layers of water. Vapor molecules are
// positioned separately to illustrate the two phases at this magnification.
function interfaceModel(geometry){
 const {w,d,slab,surface}=geometry;
 const gas=[[-2.74,-5.89,2.4,0.1748,-0.8794,0.3351,-0.9535,0.0444,-0.0715],[4.72,-4.91,-2.36,0.6441,0.7081,0.0005,0.5105,-0.7888,0.1828]];
 const sites=[];
 for(const [x,y,z,a,b,c,u,v,t] of slab.concat(gas)){
  sites.push([x,y,z],[x+a,y+b,z+c],[x+u,y+v,z+t])
 }
 const links=[];
 for(let i=0;i<slab.length*3;i+=3)for(let k of [1,2]){
  const o=sites[i],h=sites[i+k];
  let nearest=2.35,other;
  for(let j=0;j<slab.length*3;j+=3){
   if(i===j)continue;
   const a=sites[j],x=a[0]-o[0],y=a[1]-o[1],z=a[2]-o[2],r=Math.hypot(x,y,z);
   const ha=Math.hypot(a[0]-h[0],a[1]-h[1],a[2]-h[2]);
   if(r<3.45&&ha<nearest&&(x*(h[0]-o[0])+y*(h[1]-o[1])+z*(h[2]-o[2]))>.87*.957*r){nearest=ha;other=j}
  }
  if(other!==undefined)links.push([i+k,other])
 }
 // Interpolate the sampled height field, preserving the local capillary relief.
 function cubic(values,u){
  const n=values.length-1,i=Math.min(n-1,Math.floor(u)),t=u-i;
  const a=values[Math.max(i-1,0)],b=values[i],c=values[i+1],e=values[Math.min(i+2,n)];
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)))
 }
 const rows=26,cols=46,mesh=[];
 for(let j=0;j<=rows;j++){
  const line=surface.map(row=>cubic(row,j*(row.length-1)/rows));
  for(let i=0;i<=cols;i++){
   const height=cubic(line,i*(line.length-1)/cols);
   mesh.push([w*(i/cols-.5),height,d*(j/rows-.5)])
  }
 }
 return {sites,links,mesh,rows,cols}
}

// Schematic of n(O) -> sigma*(O-H) donation, with the hydrogen bond
// stretched for legibility. The contours are illustrative, not isosurfaces.
function transferInset(atoms,W,H){
 const r=Math.min(H*.066,W*.067),x=W/2-2.67*r,y=.169*H;
 const sphere=(dx,dy,dz,radius)=>atoms.push({x:x+r*dx,y:y+r*dy,z:r*(4+dz),r:r*radius});
 sphere(0,0,0,1);sphere(-.67,-.82,-.34,.61);sphere(-.65,.79,.43,.61);
 sphere(5.34,0,0,1);sphere(4.21,0,.18,.61);sphere(5.60,-1.02,-.40,.61);
 return {x,y,r}
}
function transferInk(g,detail,atoms,scale,dpr,dark,zh){
 const {x,y,r}=detail;
 const loss=dark?'#ffc280':'#9f4f09',gain=dark?'#70e6ec':'#007282';
 const ink=dark?'#ddeef3':'#243e51';
 const pi=Math.PI;
 g.save();
 // Track the O ... H-O pair (acceptor O 93, donor H 91) as the slab rotates.
 const a=atoms[93],b=atoms[90],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
 const rx=Math.hypot(a.x-b.x,a.y-b.y)*.5+scale*1.48,ry=scale*1.51;
 g.lineWidth=2.1*dpr;g.strokeStyle=dark?'#09232d':'#fff';g.globalAlpha=.53;
 g.beginPath();g.ellipse(mx,my,rx,ry,Math.atan2(b.y-a.y,b.x-a.x),0,pi*2);g.stroke();
 g.lineWidth=.94*dpr;g.strokeStyle=ink;g.globalAlpha=.86;
 g.beginPath();g.ellipse(mx,my,rx,ry,Math.atan2(b.y-a.y,b.x-a.x),0,pi*2);g.stroke();
 g.beginPath();g.moveTo(x+2.67*r,y+1.02*r);
 const elbow=y+2.35*r;
 g.lineTo(x+2.67*r,elbow);g.bezierCurveTo(x+2.67*r,elbow+.84*r,mx,elbow-.22*r,mx,my-ry);g.setLineDash([2*dpr,3*dpr]);g.stroke();
 g.setLineDash([]);g.globalAlpha=1;
 g.translate(x,y);g.scale(r,r);
 // Colored lobes and contours show the two ends of the donation.
 function cloud(dx,width,height,color){
  g.save();g.translate(dx,0);g.scale(width,height);
  const c=g.createRadialGradient(.1,-.15,.02,0,0,1.04);
  c.addColorStop(0,color+'9c');c.addColorStop(.59,color+'56');c.addColorStop(1,color+'00');
  g.fillStyle=c;g.beginPath();g.arc(0,0,1.04,0,2*pi);g.fill();
  g.strokeStyle=color;g.lineWidth=.04;
  for(let i=0;i<3;i++){
   g.globalAlpha=.80-i*.2;g.beginPath();g.ellipse(0,0,.53+.21*i,.50+.23*i,0,0,2*pi);g.stroke()
  }
  g.restore()
 }
 cloud(1.13,1.13,.77,loss);cloud(3.92,1.19,.84,gain);
 g.fillStyle=ink;
 for(let i=0;i<5;i++){
  g.beginPath();g.arc(2.07+i*.29,0,.038,0,2*pi);g.fill()
 }
 const grad=g.createLinearGradient(1,0,4,0);grad.addColorStop(0,loss);grad.addColorStop(1,gain);
 g.strokeStyle=grad;g.lineWidth=.075;g.lineCap='round';
 g.beginPath();g.moveTo(1.02,-.83);g.bezierCurveTo(1.72,-1.91,3.3,-1.91,3.96,-.95);g.stroke();
 g.fillStyle=gain;g.beginPath();g.moveTo(4.05,-.76);g.lineTo(3.60,-1.02);g.lineTo(3.93,-1.23);g.fill();
 g.restore();
 g.save();g.textAlign='center';g.textBaseline='middle';
 const font=Math.max(11*dpr,Math.min(14*dpr,.65*r));
 g.font='500 '+font+'px system-ui, sans-serif';
 for(const [offset,color,label] of [[-.73,loss,zh?'电子密度降低':'Density loss'],[6.07,gain,zh?'电子密度升高':'Density gain']]){
  g.fillStyle=color;g.fillText(label,x+offset*r,y+2.08*r,5.25*r)
 }
 g.font='italic '+Math.max(11*dpr,Math.min(16*dpr,.76*r))+'px Georgia, serif';
 g.fillStyle=loss;g.fillText('n(O)',x-2.85*r,y+.14*r,2.1*r);
 g.fillStyle=gain;g.fillText('σ*(O–H)',x+8.15*r,y+.14*r,3.54*r);
 g.restore()
}

function mountCluster(canvas){
 const g=canvas.getContext('2d',{alpha:true});
 if(!g)return {draw(){},stop(){}};
 const {cos,sin,hypot}=Math;
 const {sites,links,mesh,rows,cols}=interfaceModel(waterCut);
 let ax=0,ay=0,drag,frame,settle,atlas,buffer,depth;
 const size=waterSize;
 const buttons=canvas.parentElement?.querySelectorAll('[data-view]')||[];
 const surface=canvas.getAttribute?.('aria-label')||'';
 const zh=document.documentElement.lang?.startsWith('zh');
 const liquid=sites.slice(0,waterCut.slab.length*3);
 let transfer=false;
 function select(button){
  transfer=button.dataset.view==='transfer';
  for(const item of buttons)item.setAttribute('aria-pressed',String(item===button));
  canvas.title=[button.dataset.description,surface].filter(Boolean).join(' ');
  canvas.setAttribute('aria-label',canvas.title)
 }
 let disposed=false;
 function paint(fast=false){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!atlas)return;
  const dpr=fast?Math.min(1.15,365/w):Math.min(2.25,Math.max(1.75,devicePixelRatio||1));
  const W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(!buffer||W!==canvas.width||H!==canvas.height){
   canvas.width=W;canvas.height=H;
   buffer=g.createImageData(W,H);depth=new Float32Array(W*H)
  }
  const pixels=buffer.data;
  pixels.fill(0);depth.fill(-Infinity);
  const dark=document.documentElement.dataset.theme!=='light';
  const cx=cos(ax-.219),sx=sin(ax-.219),cy=cos(ay-.21),sy=sin(ay-.21);
  function project([x,y,z],i){
   const u=x*cy+z*sy,b=z*cy-x*sy,v=y*cx-b*sx,d=y*sx+b*cx,p=49/(49-d);
   return {x:u*p,y:v*p,z:d,r:i==null?0:(i%3?.63:1.04)*p}
  }
  const atoms=(transfer?liquid:sites).map(project),net=mesh.map(p=>project(p));
  const all=atoms.concat(net);
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(const a of all){
   l=Math.min(l,a.x-a.r);r=Math.max(r,a.x+a.r);
   t=Math.min(t,a.y-a.r);b=Math.max(b,a.y+a.r)
  }
  const scale=Math.min((transfer?.605:.94)*H/(b-t),.975*W/(r-l));
  const ox=(W-scale*(l+r))/2,oy=(transfer?.678:.5)*H-scale*(t+b)/2;
  for(const a of all){
   a.x=ox+a.x*scale;a.y=oy+a.y*scale;a.z*=scale;a.r*=scale
  }

  const detail=transfer&&transferInset(atoms,W,H);
  // Rasterize each sphere inside its own bounding box. The depth test also
  // handles partially buried H atoms when rotating through a grazing angle.
  const front=atoms.map((a,i)=>i).sort((a,b)=>atoms[b].z-atoms[a].z);
  for(const i of front){
   const a=atoms[i],r=a.r,h=i%3!==0;
   const turn=(.036*a.z+.017*(a.x-W/2)+.024*(a.y-H/2))/scale;
   const ct=cos(turn),st=sin(turn);
   const loX=Math.max(0,Math.floor(a.x-r)),hiX=Math.min(W-1,Math.ceil(a.x+r));
   const loY=Math.max(0,Math.floor(a.y-r)),hiY=Math.min(H-1,Math.ceil(a.y+r));
   const neighbors=[];
   for(const b of atoms){
    if(a===b)continue;
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    if(d>(fast?1.12:1.95)*(r+b.r))continue;
    neighbors.push({x:dx/d,y:dy/d,z:dz/d,s:b.r*b.r/(d*d),q:r/d})
   }
   const haze=Math.min(.56,Math.max(0,.16-a.z/scale*.065));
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
      visibility*=1-Math.min(.70,n.s*t*inv*(.67+.12*inv))
     }
     const v=visibility*(1-haze),pos=idx*4;
     const bounce=(1-visibility)*.4;
     pixels[pos]=atlas[id]*v+haze*(dark?25:177)+bounce*(h?162:91);
     pixels[pos+1]=atlas[id+1]*v+haze*(dark?42:199)+bounce*(h?49:20);
     pixels[pos+2]=atlas[id+2]*v+haze*(dark?59:221)+bounce*(h?45:33);
     pixels[pos+3]=Math.max(pixels[pos+3],Math.min(255,z2*r*135))
    }
   }
  }
  // Project a finely woven blue surface into the same depth buffer as
  // the atoms. A submerged H disappears behind O, an exposed OH protrudes.
  const red=dark?101:4,green=dark?223:133,blue=dark?236:167;
  function trace(a,b,border){
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
   const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
   const weight=(border?.86:.38)*Math.min(1.75,dpr);
   for(let j=0;j<steps;j++){
    const u=j/steps,x=a.x+dx*u,y=a.y+dy*u,z=a.z+dz*u;
    const k=x|0,m=y|0;
    for(let v=m;v<=m+1;v++)for(let q=k;q<=k+1;q++){
     const idx=v*W+q;
     if(z<depth[idx])continue;
     const f=Math.min(.95,weight*(1-Math.abs(q-x))*(1-Math.abs(v-y))*(.84+z/scale*.045));
     const p=idx*4,alpha=pixels[p+3]/255*(1-f),out=alpha+f;
     if(!out)continue;
     pixels[p]=(red*f+pixels[p]*alpha)/out;
     pixels[p+1]=(green*f+pixels[p+1]*alpha)/out;
     pixels[p+2]=(blue*f+pixels[p+2]*alpha)/out;
     pixels[p+3]=255*out
    }
   }
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const id=j*(cols+1)+i,a=net[id];
   if(i<cols)trace(a,net[id+1],j===0||j===rows);
   if(j<rows)trace(a,net[id+cols+1],i===0||i===cols)
  }
  g.putImageData(buffer,0,0);
  // Dotted hydrogen bonds. Hide the dots that are behind a sphere.
  for(const [a,b] of links){
   const u=atoms[a],v=atoms[b],dx=v.x-u.x,dy=v.y-u.y,dz=v.z-u.z;
   const d=hypot(dx,dy,dz),steps=Math.max(2,Math.round((d-u.r-v.r)/(.20*scale)));
   for(let j=0;j<steps;j++){
    const f=(u.r+(d-u.r-v.r)*(j+.5)/steps)/d;
    const x=u.x+dx*f,y=u.y+dy*f,z=u.z+dz*f;
    if(z<depth[Math.round(y)*W+Math.round(x)])continue;
    g.globalAlpha=Math.max(.31,Math.min(.89,.55+z/scale*.094));
    g.fillStyle=dark?'#adf5fa':'#1c7d91';
    g.beginPath();g.arc(x,y,Math.max(.7,.047*scale),0,Math.PI*2);g.fill()
   }
  }
  g.globalAlpha=1;
  if(detail)transferInk(g,detail,atoms,scale,dpr,dark,zh)
 }
 for(const button of buttons){
  if(button.getAttribute('aria-pressed')==='true')select(button);
  button.onclick=()=>{select(button);draw()}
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
 return {draw,stop:()=>{disposed=true;for(const button of buttons)button.onclick=null;cancelAnimationFrame(frame);clearTimeout(settle);observer.disconnect()}}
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
 let x=0,y=0,tx=0,ty=0,power=0,target=0,radius,tiles,draggingModel=false;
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
  if(!enabled||document.hidden||reduced.matches||!tiles||draggingModel)return;
  const elapsed=t-last;
  const moving=abs(power-target)>.01||(target&&abs(tx-x)+abs(ty-y)>1);
  if(elapsed>=(moving?14:W<700?39:31)){
   const dt=min(elapsed,64);last=t;
   const k=1-Math.exp(-dt/86);
   x+=(tx-x)*k;y+=(ty-y)*k;power+=(target-power)*k;
   if(abs(power-target)<.004)power=target;
   if(!draggingModel){time+=dt*.001;paint()}
  }
  wake()
 }
 function wake(){
  if(!frame&&enabled&&tiles&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate)
 }
 function reset(){
  cancelAnimationFrame(frame);frame=0;power=target=0;draggingModel=false;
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
  if(e.target?.id==='cluster'){target=0;return}
  tx=e.clientX;ty=e.clientY;
  if(!power){x=tx;y=ty}
  target=1;wake()
 }
 function release(){target=0;draggingModel=false;wake()}
 window.addEventListener('pointermove',move,{passive:true});
 window.addEventListener('pointerdown',e=>{if(e.target.id==='cluster')draggingModel=true;else move(e)},{passive:true});
 window.addEventListener('pointerup',e=>{draggingModel=false;if(e.pointerType!=='mouse')release();else wake()},{passive:true});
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
