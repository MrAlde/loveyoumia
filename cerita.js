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
const canvas=$('#sky'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let width=0,height=0,stars=[],sparks=[],timers=[],animation=0,last=-1000;
const colors=['#ffb0a0','#ffdc95','#ffeaca','#ff99bb','#d8c4ff'];
function resize(){
  const scale=Math.min(2,window.devicePixelRatio||1.0);
  width=canvas.clientWidth;height=canvas.clientHeight;
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  stars=Array.from({length:Math.min(185,Math.round(width*height/3850))},(_,i)=>({
    x:Math.random()*width,y:Math.random()*height,phase:Math.random()*6.28,
    size:i%9===0?2.5+Math.random()*2.2:.4+Math.random()*.9
  }));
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
  timers.forEach(clearTimeout);timers=[];sparks=[];
  render(performance.now())
}
function burst(x,y){
  const color=colors[Math.floor(Math.random()*colors.length)];
  const time=performance.now(), radius=Math.min(178,width*.215,height*.16);
  for(let i=0;i<106;i++){
    const theta=Math.random()*Math.PI*2, v=radius*(.25+.88*Math.sqrt(Math.random()));
    sparks.push({x,y,t:time,dx:Math.cos(theta)*v,dy:Math.sin(theta)*v,life:1150+Math.random()*900,
      color:i%4===0?'#fff2c2':color,r:1+Math.random()});
  }
  if(sparks.length>800)sparks.splice(0,sparks.length-800);
  if(!animation)animation=requestAnimationFrame(tick)
}
function celebrate(){
  clearBursts();
  const points=width/height<.9?[[.19,.59],[.78,.56],[.43,.5],[.9,.69],[.22,.71]]:[[.7,.23],[.88,.36],[.56,.17],[.62,.39],[.87,.15]];
  points.forEach(([x,y],i)=>{timers.push(setTimeout(()=>burst(width*x,height*y),reduce.matches?0:i*430))})
}
function render(now){
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle='#ffead6';
  for(const star of stars){
    ctx.globalAlpha=.56+.4*Math.sin(star.phase+now*.00145);
    const low=star.y>height*.76;
    ctx.fillStyle=low?'#ffcc78':'#ffedd3';
    const rise=low?Math.sin(now*.00085+star.phase)*9:0;
    if(star.size>2)twinkle(star.x,star.y+rise,star.size);
    else{ctx.beginPath();ctx.arc(star.x,star.y+rise,star.size,0,Math.PI*2);ctx.fill()}
  }
  sparks=sparks.filter(s=>now-s.t<s.life);
  ctx.globalCompositeOperation='lighter';
  for(const s of sparks){
    const f=Math.max(0,(now-s.t)/s.life);
    const t=reduce.matches?.5:f;
    const a=1-(1-t)**3, b=1-(1-Math.max(0,t-.052))**3;
    const x=s.x+s.dx*a,y=s.y+s.dy*a+55*t*t;
    ctx.strokeStyle=ctx.fillStyle=s.color;
    ctx.globalAlpha=.56*(1-f);ctx.lineWidth=s.r*.85;
    ctx.beginPath();ctx.moveTo(s.x+s.dx*b,s.y+s.dy*b+55*(t-.052)**2);
    ctx.lineTo(x,y);ctx.stroke();
    ctx.globalAlpha=Math.min(1,(1-f)*1.55);
    ctx.beginPath();ctx.arc(x,y,s.r*(1-f*.67),0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function tick(now){
  animation=0;
  if(now-last>31){render(now);last=now}
  if(!reduce.matches||sparks.length)animation=requestAnimationFrame(tick);
}
window.addEventListener('resize',resize);
reduce.addEventListener?.('change',()=>{if(!animation)animation=requestAnimationFrame(tick)});
resize();animation=requestAnimationFrame(tick);
