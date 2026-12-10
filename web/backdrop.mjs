function startBackdrop(){
 const canvas=document.querySelector('.led');
 const ctx=canvas?.getContext('2d',{alpha:false});
 if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,frame=0,last=0,clock=0,fade=1;
 let px=.5,py=.45,tx=.5,ty=.45;
 let nodes=[],edges=[],wash;
 function resize(){
  width=innerWidth;height=innerHeight;
  const scale=Math.min(devicePixelRatio||1,1.5,2000/width);
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  const cols=width<700?30:54,rows=14;
  nodes=[];edges=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=i/(cols-1),v=j/(rows-1),id=j*cols+i;
   nodes.push({u,v,phase:u*8+v*3,x:0,y:0});
   if(i)edges.push([id-1,id]);
   if(j&&i%3===0)edges.push([id-cols,id]);
  }
  wash=ctx.createRadialGradient(width*.53,height*.62,0,width*.53,height*.62,width*.73);
  wash.addColorStop(0,'#160c06');wash.addColorStop(.6,'#090604');wash.addColorStop(1,'#030303');
  draw();
 }
 function draw(){
  const home=!location.hash||location.hash==='#desk';
  const t=clock,scroll=Math.min(1,scrollY/Math.max(1,height*.85));
  fade=(home?1:.28)*(1-.55*scroll);
  ctx.globalAlpha=1;ctx.fillStyle='#030303';ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=fade;ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
  const small=width<700;
  for(const n of nodes){
   const {u,v}=n,depth=v*v;
   const crest=Math.sin(u*6.1+v*1.5+t*.19)*.075+Math.cos(u*11-v*3-t*.13)*.026;
   n.x=width*(.5+(u-.5)*(1.12+.38*v))+(px-.5)*19*v;
   n.y=height*((small?.40:.34)+depth*.48+crest*(.35+v)+Math.sin(u*3.4+v*3+t*.11)*.085)+(py-.5)*13*v-scroll*18;
  }
  ctx.beginPath();
  for(const [a,b] of edges){ctx.moveTo(nodes[a].x,nodes[a].y);ctx.lineTo(nodes[b].x,nodes[b].y)}
  ctx.strokeStyle='rgba(213,117,52,.22)';ctx.lineWidth=.65;ctx.stroke();
  for(const n of nodes){
   const phase=(n.u-t*.043+n.v*.13+2)%1,peak=Math.pow(Math.max(0,1-Math.abs(phase-.52)*9),3);
   const hot=peak*(.34+.66*n.v);
   ctx.fillStyle=hot>.35?'#ffac5b':'#b56b3e';ctx.globalAlpha=fade*(.18+n.v*.26+hot*.47);
   const size=.8+n.v*1.15+hot*1.3;ctx.fillRect(n.x-size/2,n.y-size/2,size,size);
  }
  const cols=small?30:54;
  for(let k=0;k<(small?5:9);k++){
   const row=(k*5+3)%14,u=((t*(.026+.002*k)+k*.137)%1)*(cols-1);
   const i=Math.min(cols-2,Math.floor(u)),a=nodes[row*cols+i],b=nodes[row*cols+i+1],f=u-i;
   const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
   const glow=ctx.createRadialGradient(x,y,0,x,y,9);
   glow.addColorStop(0,'#ffad5e');glow.addColorStop(.2,'#ea741f');glow.addColorStop(1,'rgba(242,114,31,0)');
   ctx.globalAlpha=fade*.80;ctx.fillStyle=glow;ctx.fillRect(x-9,y-9,18,18);
  }
  ctx.globalAlpha=1;
 }
 function tick(ms){
  frame=0;
  if(document.hidden)return;
  if(ms-last>=32){clock+=Math.min(.07,(ms-last)/1000);last=ms;px+=(tx-px)*.10;py+=(ty-py)*.10;draw()}
  if(!reduced.matches)frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);frame=0;last=performance.now();
  if(document.hidden)return;
  draw();if(!reduced.matches)frame=requestAnimationFrame(tick);
 }
 resize();sync();
 addEventListener('resize',resize,{passive:true});
 addEventListener('pointermove',e=>{if(!reduced.matches){tx=e.clientX/width;ty=e.clientY/height}},{passive:true});
 addEventListener('scroll',()=>{if(reduced.matches)draw()},{passive:true});
 addEventListener('hashchange',sync);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
}
startBackdrop();
