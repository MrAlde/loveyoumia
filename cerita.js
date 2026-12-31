'use strict';
const $=selector=>document.querySelector(selector);
const audio=$('#piano'), music=$('#music'), label=$('#label');
audio.volume=.35;
function musicState(){
  const on=!audio.paused;
  label.textContent=on?'Jeda musik':'Putar musik';
  music.setAttribute('aria-pressed',String(on));
}
audio.addEventListener('playing',musicState);
audio.addEventListener('pause',musicState);
music.addEventListener('click',async()=>{
  if(!audio.paused){audio.pause();return;}
  try{await audio.play()}catch(e){musicState();label.textContent='Coba putar lagi'}
});

const modal=$('#letter');
const surat=$('#surat');
$('#open').onclick=()=>{
  modal.showModal();
  surat.scrollTop=0;
  surat.focus({preventScroll:true});
};
$('#close').onclick=()=>modal.close();
modal.addEventListener('close',measureSky);
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('#finish').onclick=()=>{
  modal.close();
  document.body.classList.add('final');
  $('#cover').hidden=true;
  $('#ending').hidden=false;
  $('#ending h2').focus({preventScroll:true});
  measureSky();
  celebrate();
};
$('#repeat').onclick=()=>{
  document.body.classList.remove('final');
  $('#ending').hidden=true;
  $('#cover').hidden=false;
  clearBursts();
  $('#open').click();
};
$('#fire').onclick=celebrate;
document.addEventListener('click',e=>{
  if(modal.open||e.target.closest('button,dialog')||e.target.closest('header'))return;
  if(e.clientX||e.clientY)burst(e.clientX,e.clientY);
});
const canvas=$('#sky'), ctx=canvas.getContext('2d');
const motion=$('#motion');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const colors=['#ffd487','#ff93af','#dfbaff','#ffc49b','#a7dbff'];
let width=0, height=0, stars=[], rockets=[], blooms=[];
let running=false, animation=0, last=-Infinity, nextLaunch=0, shot=0;
const random=(lo,hi)=>lo+Math.random()*(hi-lo);
const size=()=>Math.min(175,width*.21,height*.16);
const upright=()=>width/height<=.9 || (width<=620 && width<height);
// A vertical screen has a real strip of sky between the controls and the couple.
const phone=()=>upright() || (height<=540 && width<=1024);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const palette=[
  ['#ffc475','#ff886f'],['#ff849e','#ffd59b'],['#9bbcff','#ffacd9'],
  ['#ffab73','#ffeab6'],['#e7a7ff','#ffd4b6'],['#ff7398','#ffb6ad']
];
let skyTop=0, skyBottom=0;
function measureSky(){
  if(!upright())return;
  const copy=$('#cover').hidden?$('#ending'):$('#cover');
  const edge=copy.getBoundingClientRect().bottom;
  skyTop=Math.max(0,edge+9);
  skyBottom=height*(height<=730? .72:.69);
}
function phoneTarget(i,finale=false){
  const portrait=upright();
  // Alternate big, high shells and small side blooms, leaving the center for hearts.
  const seq=finale?[5,1,3,0,2]:[0,1,2,3,4,5,1,3];
  const n=seq[i%seq.length];
  const [u,v,f]=[[.46,.46,1],[.79,.64,.54],[.33,.56,.78],
    [.22,.65,.56],[.67,.47,.74],[.5,.48,1]][n];
  const [color,accent]=palette[n];
  const heart=n===5;
  const kind=heart?'heart':n===0||n===2?'willow':'peony';
  const left=portrait?0:width*.47, span=width-left;
  const top=portrait?skyTop:height*.16, bottom=portrait?skyBottom:height*.61;
  const space=Math.max(0,bottom-top);
  const base=Math.min(span*.32,space*.48,175);
  const radius=base*f*(heart?1:random(.94,1.02));
  const x=left+span*(u+(heart?0:random(-.021,.021)));
  const y=top+space*v;
  const fit=Math.min(radius,(x-left)*.92,(width-x)*.92,(y-top)*1.04,(bottom-y)*.94);
  return {x,y,radius:Math.max(0,fit),kind,color,accent};
}
// Reuse a small glowing point sprite instead of blurring every spark on every frame.
const sprites=new Map();
function sparkLight(x,y,r,color,alpha){
  if(alpha<=.01||r<.2)return;
  let img=sprites.get(color);
  if(!img){
    img=document.createElement('canvas');
    img.width=img.height=48;
    const g=img.getContext('2d'), light=g.createRadialGradient(24,24,0,24,24,24);
    light.addColorStop(0,'#fffdea');
    light.addColorStop(.12,'#fff4ce');
    light.addColorStop(.25,color+'cc');
    light.addColorStop(.50,color+'47');
    light.addColorStop(1,color+'00');
    g.fillStyle=light;
    g.fillRect(0,0,48,48);
    sprites.set(color,img);
  }
  ctx.globalAlpha=Math.min(alpha,1);
  ctx.drawImage(img,x-r,y-r,2*r,2*r);
}
function phoneRocket(r,p,x,y){
  const end=Math.min(.34,p);
  ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);
  for(let j=1;j<=12;j++){
    const u=p-end*j/12;
    const tx=r.x+r.sway*(1-u),ty=r.y+(r.ground-r.y)*(1-u)**1.65;
    ctx.lineTo(tx,ty);
    sparkLight(tx+Math.sin(j*17+p*6)*j*.16,ty,3,'#ffc475',.65*(1-j/12));
  }
  ctx.strokeStyle='#ffce87';ctx.lineWidth=1;ctx.globalAlpha=.59;ctx.stroke();
  ctx.lineWidth=3.3;ctx.globalAlpha=.11;ctx.stroke();
  sparkLight(x,y,12,'#ffb36b',.98);
  sparkLight(x,y,26,'#ff9c66',.16);
}
function phoneShell({x,y,radius,color,accent='#ffcf7b',kind},start){
  const heart=kind==='heart',willow=kind==='willow';
  const count=heart?84:radius>80?76:46;
  const rays=[];
  for(let i=0;i<count;i++){
    const a=(i+Math.random()*.42)*Math.PI*2/count;
    const inner=!heart && i%4===0;
    const d=radius*(heart?random(.985,1.015):inner?random(.28,.63):random(.73,1.02));
    const dx=heart?Math.sin(a)**3:Math.cos(a);
    const dy=heart?(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a))/16:Math.sin(a);
    rays.push({dx:dx*d,dy:dy*d,life:heart?random(1920,2100):random(1540,2120)+(willow?480:0),
      fall:radius*(heart? .11:willow?random(.58,.91):random(.31,.59)),
      seed:random(0,6.28),weight:random(.55,1.22),light:inner||i%6===0?accent:color});
  }
  blooms.push({x,y,radius,color,start,rays,heart,willow,mobile:true});
  if(blooms.length>5)blooms.shift();
  queueFrame();
}
function phoneBloom(b,age){
  const r=b.radius;
  if(r<=1)return;
  // A short warm flash, then cooler, tapering strands falling under gravity.
  const flash=Math.max(0,1-age/530);
  glow(b.x,b.y,r*1.35,b.color,Math.max(0,.19*(1-age/2200)));
  if(flash>0){
    sparkLight(b.x,b.y,r*.51,b.color,flash*.95);
    sparkLight(b.x,b.y,r*.17,'#ffc475',flash);
  }
  ctx.lineCap='round';
  for(const s of b.rays){
    const life=age/s.life;
    if(life>=1)continue;
    const u=running?life:.49;
    const length=b.heart? .09:b.willow? .29:.19;
    const prev=Math.max(0,u-length*(1-u*.52));
    const fall=s.fall;
    const travel=1-(1-u)**3.9, back=1-(1-prev)**3.9;
    const x=b.x+s.dx*travel,y=b.y+s.dy*travel+fall*u*u;
    const tx=b.x+s.dx*back,ty=b.y+s.dy*back+fall*prev*prev;
    const fade=Math.min(1,(1-life)*1.6);
    const shimmer=running? .78+.22*Math.sin(s.seed+age*.014):1;
    const bright=fade*shimmer;
    // Match the midpoint of the ballistic path with a short quadratic curve.
    const mid=(u+prev)*.5, move=1-(1-mid)**3.9;
    const cx=2*(b.x+s.dx*move)-(x+tx)*.5;
    const cy=2*(b.y+s.dy*move+fall*mid*mid)-(y+ty)*.5;
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo(cx,cy,x,y);
    ctx.strokeStyle=s.light;
    ctx.lineWidth=s.weight*3.2;
    ctx.globalAlpha=bright*.13;ctx.stroke();
    ctx.lineWidth=s.weight;
    ctx.globalAlpha=bright*(b.heart? .46:.65);ctx.stroke();
    // Cooling embers trail the glowing head. Their positions stay stable per ray.
    if(u>.12){
      ctx.fillStyle=s.light;
      for(let j=1;j<=5;j++){
        const a=j/6, inv=1-a;
        const dx=inv*inv*tx+2*a*inv*cx+a*a*x;
        const dy=inv*inv*ty+2*a*inv*cy+a*a*y;
        ctx.globalAlpha=bright*a*.89;
        ctx.fillRect(dx+Math.sin(s.seed*j)*1.35,dy+Math.cos(s.seed*j)*1.15,1.05,1.05);
      }
    }
    sparkLight(x,y,(b.heart?5.7:5.1)*s.weight,s.light,bright);
    if(s.seed<.73 && u>.25){
      ctx.fillStyle='#fff6d5';ctx.globalAlpha=bright**2;
      twinkle(x,y,2.35*shimmer);
    }
  }
}

function resize(){
  const scale=Math.min(2,window.devicePixelRatio||1);
  width=canvas.clientWidth; height=canvas.clientHeight;
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  measureSky();
  stars=Array.from({length:Math.min(185,Math.round(width*height/3850))},(_,i)=>({
    x:Math.random()*width,y:Math.random()*height,phase:Math.random()*6.28,
    size:i%9===0?2.5+Math.random()*2.2:.4+Math.random()*.9
  }));
  clearBursts();
  if(running&&!document.hidden)launch(performance.now(),true);
  render(performance.now());
}
function twinkle(x,y,r){
  ctx.beginPath();
  ctx.moveTo(x,y-r*1.45);ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.quadraticCurveTo(x,y,x,y+r*1.45);
  ctx.quadraticCurveTo(x,y,x-r,y);
  ctx.quadraticCurveTo(x,y,x,y-r*1.45);
  ctx.fill()
}
function clearBursts(){
  rockets=[]; blooms=[]; nextLaunch=0;
}
function glow(x,y,r,color,opacity){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(.28,color+'66');
  gradient.addColorStop(1,color+'00');
  ctx.fillStyle=gradient;
  ctx.globalAlpha=opacity;
  ctx.fillRect(x-r,y-r,2*r,2*r);
}
function queueFrame(){
  if(!animation&&!document.hidden)animation=requestAnimationFrame(tick);
}

// Use the same horizon as the responsive illustration. Keep the letter and title clear.
function target(i){
  if(phone())return phoneTarget(i);
  const locations=[[.56,.26],[.91,.36],[.69,.18],[.29,.135],[.84,.28],[.52,.22]];
  let [x,y]=locations[i%locations.length];
  if(modal.open){
    x=i%2?.13:.87;
    y=random(.18,.55);
  }
  return {
    x:width*(x+random(-.028,.028)), y:height*(y+random(-.025,.025)),
    color:i%6===5?'#ff86b3':colors[i%colors.length], radius:size()*random(.86,1.14),
    kind:i%6===5?'heart':i%3===0?'willow':'peony'
  };
}
function lift(to,start){
  if(phone()){
    const ground=upright()?skyBottom+height*.055:height*.63;
    const sway=(to.x<width*.5?1:-1)*random(.08,.36)*to.radius;
    rockets.push({...to,start,flight:random(580,760),ground:Math.max(ground,to.y+to.radius),sway});
    return;
  }
  const ground=height*(upright() ? .84 : .71);
  rockets.push({...to,start,flight:random(530,820),ground:Math.max(ground,to.y+size()),sway:random(-.5,.5)*size()});
}
function launch(now,first=false){
  const to=target(shot++);
  if(first)explode(to,now-(phone()?420:200));
  else lift(to,now);
  const finale=!$('#ending').hidden;
  if(phone()){
    nextLaunch=now+(first?240:modal.open?1490:finale?random(820,1010):random(960,1230));
    return;
  }
  nextLaunch=now+(first?100:modal.open?1450:finale?random(510,720):random(690,920));
}
function explode(shell,start){
  if(phone())return phoneShell(shell,start);
  const {x,y,color,radius,kind}=shell;
  const heart=kind==='heart', willow=kind==='willow';
  const count=width<620?88:124;
  const rays=[];
  for(let i=0;i<count;i++){
    const a=(i+Math.random()*.55)*Math.PI*2/count;
    const outer=heart||i%4!==0;
    const distance=radius*(heart?random(.95,1.04):outer?random(.65,1.07):random(.18,.55));
    const dx=heart?Math.sin(a)**3:Math.cos(a);
    const dy=heart?(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a))/16:Math.sin(a);
    rays.push({dx:distance*dx,dy:distance*dy,life:heart?random(1970,2160):random(1580,2160)+(willow?600:0),
      weight:random(1,1.78),seed:random(0,6.28),color:i%4===0?'#fff1bb':color});
  }
  blooms.push({x,y,radius,color,start,rays,heart,willow});
  if(blooms.length>8)blooms.shift();
  queueFrame();
}
function burst(x,y){
  explode({x,y,color:colors[Math.floor(random(0,colors.length))],radius:size(),kind:'peony'},performance.now());
}
function celebrate(){
  clearBursts();
  const now=performance.now();
  for(let i=0;i<5;i++){
    const to=phone()?phoneTarget(i,true):target(i);
    if(i===0||!running)explode(to,now);
    else lift(to,now+(phone()?490:300)*(i-1));
  }
  nextLaunch=now+(phone()?2300:1300);
}
function drawRockets(now){
  for(let i=rockets.length-1;i>=0;i--){
    const r=rockets[i];
    const p=(now-r.start)/r.flight;
    if(p<0)continue;
    if(p>=1){
      rockets.splice(i,1);
      explode(r,r.start+r.flight);
      continue;
    }
    const x=r.x+r.sway*(1-p), y=r.y+(r.ground-r.y)*(1-p)**1.65;
    if(phone()){phoneRocket(r,p,x,y);continue}
    glow(x,y,15,r.color,.78);
    ctx.fillStyle='#fff0a2';
    for(let j=0;j<23;j++){
      const t=p-j*.012;
      if(t<0)break;
      ctx.globalAlpha=(1-j/23)**2;
      const tailX=r.x+r.sway*(1-t)+Math.cos(j*5)*j*.18;
      const tailY=r.y+(r.ground-r.y)*(1-t)**1.65;
      ctx.fillRect(tailX,tailY,2,3);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#fff5dd';
    twinkle(x,y,4);
  }
}
function drawBloom(b,now){
  const age=now-b.start;
  if(b.mobile){phoneBloom(b,age);return}
  if(age<480)glow(b.x,b.y,b.radius*.55,b.color,.65*(1-age/480)**2);
  const gravity=b.radius*(b.heart ? .18 : b.willow ? .88 : .47);
  for(const s of b.rays){
    const phase=age/s.life;
    if(phase>=1)continue;
    const t=running?phase:.5;
    const trail=Math.max(0,t-(b.willow ? .12 : .072));
    const fade=Math.min(1,(1-phase)*1.55);
    const a=1-(1-t)**3, back=1-(1-trail)**3;
    const x=b.x+s.dx*a, y=b.y+s.dy*a+gravity*t*t;
    const x0=b.x+s.dx*back,y0=b.y+s.dy*back+gravity*trail*trail;
    const shimmer=t<.3||!running?1:.73+.27*Math.sin(age*.018+s.seed);
    ctx.globalAlpha=fade*shimmer*.78;
    ctx.strokeStyle=s.color;
    ctx.lineWidth=s.weight;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
    ctx.globalAlpha=fade*.20;
    ctx.lineWidth=s.weight*3;
    ctx.stroke();
    ctx.fillStyle=s.color;
    const tip=s.weight*(1.2-.5*t);
    ctx.globalAlpha=fade*shimmer*.14;
    ctx.fillRect(x-2*tip,y-2*tip,tip*4,tip*4);
    ctx.globalAlpha=fade*shimmer;
    ctx.fillRect(x-tip,y-tip,tip*2,tip*2);
    if(s.seed<1.4){
      ctx.fillStyle='#fff3cc';
      twinkle(x,y,tip*2.1);
    }
  }
}
function render(now){
  ctx.clearRect(0,0,width,height);
  const time=running?now:0;
  for(const star of stars){
    ctx.globalAlpha=.56+.4*Math.sin(star.phase+time*.00145);
    const low=star.y>height*.76;
    ctx.fillStyle=low?'#ffcc78':'#ffedd3';
    const rise=low?Math.sin(time*.00085+star.phase)*9:0;
    if(star.size>2)twinkle(star.x,star.y+rise,star.size);
    else{ctx.beginPath();ctx.arc(star.x,star.y+rise,star.size,0,Math.PI*2);ctx.fill()}
  }
  ctx.globalCompositeOperation='lighter';
  if(running&&!document.hidden&&now>=nextLaunch)launch(now);
  drawRockets(now);
  blooms=blooms.filter(b=>now-b.start<=(b.willow?2760:2160));
  for(const b of blooms)drawBloom(b,now);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function tick(now){
  animation=0;
  if(document.hidden)return;
  if(now-last>=(modal.open?48:phone()?15:31)){render(now);last=now}
  if(running||blooms.length)queueFrame();
}
function setMotion(on){
  running=on;
  motion.classList.toggle('paused',!running);
  motion.title=running?'Jeda kembang api':'Nyalakan kembang api';
  motion.setAttribute('aria-label',motion.title);
  clearBursts();
  const now=performance.now();
  if(running&&!document.hidden)launch(now,true);
  render(now);
}
motion.onclick=()=>setMotion(!running);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelAnimationFrame(animation);animation=0;
    clearBursts();
  }else setMotion(running);
});
window.addEventListener('resize',resize);
if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(measureSky);
  observer.observe($('#cover'));
  observer.observe($('#ending'));
}
reduce.addEventListener?.('change',()=>setMotion(!reduce.matches));
resize();
setMotion(!reduce.matches);
