const canvas=document.querySelector("#world");
const ctx=canvas.getContext("2d",{alpha:false});
const modeButton=document.querySelector("#mode");
const loading=document.querySelector("#loading");
const stick=document.querySelector("#stick");
const nub=document.querySelector("#nub");
const runButton=document.querySelector("#run");
const jumpButton=document.querySelector("#jump");

const state={x:0,y:0,vx:0,vy:0,dir:0,walk:0,running:false,jump:0,mode:"classic",keys:new Set(),joyX:0,joyY:0,last:0};
let w=0,h=0,dpr=1;
function resize(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener("resize",resize);resize();

function rounded(x,y,ww,hh,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fill()}
function drawWorld(){const tile=150,ox=((w/2-state.x)%tile+tile)%tile,oy=((h/2-state.y)%tile+tile)%tile;
  ctx.fillStyle=state.mode==="classic"?"#527b45":"#4e7650";ctx.fillRect(0,0,w,h);
  for(let y=oy-tile;y<h+tile;y+=tile)for(let x=ox-tile;x<w+tile;x+=tile){ctx.fillStyle=((Math.floor((x-ox)/tile)+Math.floor((y-oy)/tile))%2)?"#4c7447":"#557d49";ctx.fillRect(x,y,tile,tile)}
  ctx.save();ctx.translate(w/2-state.x,h/2-state.y);
  // Roads and sidewalks are temporary procedural scenery; real map layers are added with map assets.
  ctx.lineCap="round";ctx.lineJoin="round";
  ctx.strokeStyle="#aaa69a";ctx.lineWidth=94;ctx.beginPath();ctx.moveTo(-1800,-180);ctx.bezierCurveTo(-900,-500,-350,500,200,80);ctx.bezierCurveTo(750,-250,1200,380,1900,100);ctx.stroke();
  ctx.strokeStyle="#333630";ctx.lineWidth=76;ctx.stroke();
  ctx.strokeStyle="#d8d0b4";ctx.lineWidth=3;ctx.setLineDash([24,24]);ctx.beginPath();ctx.moveTo(-1800,-180);ctx.bezierCurveTo(-900,-500,-350,500,200,80);ctx.bezierCurveTo(750,-250,1200,380,1900,100);ctx.stroke();ctx.setLineDash([]);
  for(let i=-5;i<=5;i++){rounded(i*230-55,-480,110,170,7,"#777d70");rounded(i*230-55,300,110,170,7,"#777d70");rounded(i*230-43,-468,86,146,4,"#9caa85");rounded(i*230-43,312,86,146,4,"#9caa85")}
  ctx.restore();
}
function drawPlayer(t){ctx.save();ctx.translate(w/2,h/2-state.jump*22);ctx.rotate(state.dir);
  const step=Math.sin(state.walk)* (state.vx||state.vy?1:0);
  // Temporary procedural top-down character placeholder. Replace with the supplied CJ sprite sheet.
  ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(0,9,13,8,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#20242a";ctx.lineWidth=6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-4,3);ctx.lineTo(-5+step*4,12);ctx.moveTo(4,3);ctx.lineTo(5-step*4,12);ctx.stroke();
  ctx.fillStyle="#344b72";ctx.beginPath();ctx.ellipse(0,0,9,12,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#d5a77f";ctx.beginPath();ctx.arc(0,-10,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#24201b";ctx.beginPath();ctx.arc(0,-12,6,Math.PI,Math.PI*2);ctx.fill();
  ctx.restore();
}
function frame(now){const dt=Math.min((now-state.last)/1000||0,.04);state.last=now;
  let ix=state.joyX,iy=state.joyY;
  if(state.keys.has("w")||state.keys.has("arrowup"))iy-=1;if(state.keys.has("s")||state.keys.has("arrowdown"))iy+=1;
  if(state.keys.has("a")||state.keys.has("arrowleft"))ix-=1;if(state.keys.has("d")||state.keys.has("arrowright"))ix+=1;
  const len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len}
  const speed=state.running?290:165;state.vx=ix*speed;state.vy=iy*speed;
  state.x+=state.vx*dt;state.y+=state.vy*dt;
  if(len>.08){state.dir=Math.atan2(iy,ix)+Math.PI/2;state.walk+=dt*(state.running?17:10)}
  state.jump=Math.max(0,state.jump-dt*1.5);
  drawWorld();drawPlayer(now);
  requestAnimationFrame(frame)
}
addEventListener("keydown",e=>{state.keys.add(e.key.toLowerCase());if(e.key===" ")doJump()});
addEventListener("keyup",e=>state.keys.delete(e.key.toLowerCase()));
function doJump(){if(state.jump===0)state.jump=1}
jumpButton.addEventListener("pointerdown",e=>{e.preventDefault();doJump();jumpButton.classList.add("active")});
for(const ev of ["pointerup","pointercancel","pointerleave"])jumpButton.addEventListener(ev,()=>jumpButton.classList.remove("active"));
runButton.addEventListener("pointerdown",e=>{e.preventDefault();state.running=true;runButton.classList.add("active")});
for(const ev of ["pointerup","pointercancel","pointerleave"])runButton.addEventListener(ev,()=>{state.running=false;runButton.classList.remove("active")});
modeButton.addEventListener("click",()=>{state.mode=state.mode==="classic"?"modern":"classic";modeButton.textContent=state.mode==="classic"?"Классический":"Современный"});
let pointer=null;
stick.addEventListener("pointerdown",e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);updateStick(e)});
stick.addEventListener("pointermove",e=>{if(e.pointerId===pointer)updateStick(e)});
function updateStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,d=Math.hypot(dx,dy),k=d>max?max/d:1;state.joyX=dx*k/max;state.joyY=dy*k/max;nub.style.transform=`translate(${dx*k}px,${dy*k}px)`}
function release(){pointer=null;state.joyX=0;state.joyY=0;nub.style.transform="translate(0,0)"}
for(const ev of ["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(ev,release);
loading.classList.add("done");setTimeout(()=>loading.remove(),400);requestAnimationFrame(frame);
