'use strict';
// A tubular surface around a (2,3) torus knot. Draw only when the view changes.
function mountKnot(canvas) {
  const ctx=canvas.getContext('2d'), {sin,cos,hypot,PI}=Math;
  const count=144, sides=18, twoPi=2*PI;
  const normalize=v=>{const m=hypot(...v);return v.map(x=>x/m)};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const vertices=[];
  for(let i=0;i<count;i++){
    const t=i*twoPi/count;
    const c=[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.08*sin(3*t)];
    const h=normalize([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.24*cos(3*t)]);
    const u=normalize(cross(h,[0,0,1])),v=cross(h,u);
    for(let j=0;j<sides;j++){
      const a=twoPi*j/sides;
      vertices.push(c.map((x,k)=>x+.54*(u[k]*cos(a)+v[k]*sin(a))))
    }
  }
  const faces=[];
  for(let i=0;i<count;i++)for(let j=0;j<sides;j++){
    const k=(i+1)%count,l=(j+1)%sides;
    faces.push([i*sides+j,k*sides+j,k*sides+l,i*sides+l])
  }
  let angleX=-.34,angleY=.36,frame,drag;
  function paint(){
    if(!canvas.offsetWidth)return;
    const w=canvas.offsetWidth,h=canvas.offsetHeight,r=Math.min(window.devicePixelRatio||1,2);
    canvas.width=w*r;canvas.height=h*r;ctx.scale(r,r);
    const light=document.documentElement.dataset.theme==='light';
    const color=light?'16,116,60':'111,239,154';
    const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const cx=cos(angleX),sx=sin(angleX),cy=cos(angleY),sy=sin(angleY),cr=cos(-.41),sr=sin(-.41);
    const points=vertices.map(([x,y,z])=>{
      const a=x*cy+z*sy,b=z*cy-x*sy,c=y*cx-b*sx,d=b*cx+y*sx;
      const X=a*cr-c*sr,Y=a*sr+c*cr;
      return [X*(1+d*.024),Y*(1+d*.024),d];
    });
    let x1=1e3,x2=-1e3,y1=1e3,y2=-1e3;
    points.forEach(([x,y])=>{x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2)});
    const scale=Math.min(w/(x2-x1),h/(y2-y1))*.96;
    points.forEach(p=>{p[0]=w/2+(p[0]-(x2+x1)/2)*scale;p[1]=h/2-(p[1]-(y2+y1)/2)*scale});
    const depth=f=>points[f[0]][2]+points[f[1]][2]+points[f[2]][2]+points[f[3]][2];
    const visible=faces.filter(f=>{
      const [a,b,c]=f.map(k=>points[k]);
      return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0
    }).map(f=>[depth(f)/4,f]).sort((a,b)=>a[0]-b[0]);
    ctx.lineJoin='round';
    for(const [z,f] of visible){
      const [a,b,c,d]=f.map(i=>points[i]);
      const ux=c[0]-a[0],uy=c[1]-a[1],vx=d[0]-b[0],vy=d[1]-b[1];
      const tilt=Math.min(1,Math.abs(ux*vy-uy*vx)/(.09*scale*scale));
      const lum=Math.max(.12,Math.min(.86,.43+.128*z+.12*(1-tilt)));
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
      ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=bg;ctx.lineWidth=1.1;ctx.stroke();
      ctx.fillStyle='rgba('+color+','+(.008+.048*lum)+')';ctx.fill();
      ctx.strokeStyle='rgba('+color+','+lum+')';ctx.lineWidth=w<340?.64:.84;ctx.stroke()
    }
  }
  const draw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angleX,b:angleY}
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    angleX=drag.a+(e.clientY-drag.y)*.012;angleY=drag.b+(e.clientX-drag.x)*.012;draw()
  };
  canvas.onlostpointercapture=()=>drag=null;
  function reset(){angleX=-.34;angleY=.36;draw()}
  canvas.ondblclick=reset;
  canvas.onkeydown=e=>{
    if(e.key==='Home')reset();
    else if(e.key==='ArrowLeft')angleY-=.16;
    else if(e.key==='ArrowRight')angleY+=.16;
    else if(e.key==='ArrowUp')angleX-=.16;
    else if(e.key==='ArrowDown')angleX+=.16;
    else return;
    e.preventDefault();draw()
  };
  const observer=new ResizeObserver(draw);observer.observe(canvas);
  paint();
  return {draw,stop:()=>{cancelAnimationFrame(frame);observer.disconnect()}}
}
