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

const modal=$('#letter'), pages=[...document.querySelectorAll('article')];
let page=0;
function showPage(n){
  page=n;
  pages.forEach((article,i)=>{article.hidden=n!==i});
  $('#number').textContent=(n+1)+' / '+pages.length;
  $('#previous').textContent=n?'Kembali':'Sampul';
  $('#next').textContent=n===pages.length-1?'Sambut 2027':'Lanjut';
  $('#pages').scrollTop=0;
}
$('#open').onclick=()=>{
  showPage(0);
  modal.showModal();
  $('#next').focus({preventScroll:true});
};
$('#previous').onclick=()=>page?showPage(page-1):modal.close();
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('#next').onclick=()=>{
  if(page<pages.length-1){showPage(page+1);return;}
  modal.close();
  document.body.classList.add('final');
  $('#cover').hidden=true;
  $('#ending').hidden=false;
  $('#ending h2').focus({preventScroll:true});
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

function resize(){
  const scale=Math.min(2,window.devicePixelRatio||1);
  width=canvas.clientWidth; height=canvas.clientHeight;
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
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
  const portrait=upright();
  const locations=portrait
    ? [[.22,.55],[.83,.60],[.46,.54],[.14,.64],[.77,.56],[.25,.565]]
    : [[.56,.26],[.91,.36],[.69,.18],[.29,.135],[.84,.28],[.52,.22]];
  let [x,y]=locations[i%locations.length];
  if(modal.open){
    x=i%2?.13:.87;
    y=portrait?(i%3?.14:.87):random(.18,.55);
  }else if(portrait){
    if(!$('#ending').hidden)y+=.05;
    if(height<730)y+=.05;
  }
  return {
    x:width*(x+random(-.028,.028)), y:height*(y+random(-.025,.025)),
    color:i%6===5?'#ff86b3':colors[i%colors.length], radius:size()*random(.86,1.14),
    kind:i%6===5?'heart':i%3===0?'willow':'peony'
  };
}
function lift(to,start){
  const ground=height*(upright() ? .84 : .71);
  rockets.push({...to,start,flight:random(530,820),ground:Math.max(ground,to.y+size()),sway:random(-.5,.5)*size()});
}
function launch(now,first=false){
  const to=target(shot++);
  if(first)explode(to,now-200);
  else lift(to,now);
  const finale=!$('#ending').hidden;
  nextLaunch=now+(first?100:modal.open?1450:finale?random(510,720):random(690,920));
}
function explode({x,y,color,radius,kind},start){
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
    const to=target(i);
    if(i===0||!running)explode(to,now);
    else lift(to,now+300*(i-1));
  }
  nextLaunch=now+1300;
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
  if(now-last>=(modal.open?48:31)){render(now);last=now}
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
reduce.addEventListener?.('change',()=>setMotion(!reduce.matches));
resize();
setMotion(!reduce.matches);
