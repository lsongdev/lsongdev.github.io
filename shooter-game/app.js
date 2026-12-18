import { create, step, WIDTH, HEIGHT } from './engine.mjs';
const id=x=>document.getElementById(x);
const canvas=id('game'),ctx=canvas.getContext('2d');
const bestKey='endless-space-best';
let best=0;
try{best=Math.max(0, Number(localStorage.getItem(bestKey))||0);}catch{}
let state='ready',game=create(),previous=0,activePointer=null,frame=0;
const keys={};
const controls={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
const stars=Array.from({length:88},(_,i)=>[((i*157+31)%WIDTH),((i*241+87)%HEIGHT),i%7===0?2:1,12+i%27]);
function stats(){
  id('score').textContent=game.score;
  id('best').textContent=best;
  id('lives').textContent=game.hull;
}
function mode(next){
  state=next;
  id('overlay').hidden=state==='play';
  id('pause').disabled=!['play','pause'].includes(state);
  id('pause').textContent=state==='pause'?'Resume':'Pause';
  if(state==='pause'){
    id('phase').textContent='FLIGHT PAUSED';
    id('headline').textContent='Hold position';
    id('note').textContent='Resume when you’re ready.';
    id('action').textContent='Resume';
  }
  if(state==='end'){
    id('phase').textContent='RUN COMPLETE';
    id('headline').textContent=`${game.score} points`;
    id('note').textContent=`Best: ${best}`;
    id('action').textContent='Launch again';
  }
  if(state!=='play'){
    cancelAnimationFrame(frame);
    game.target=null;activePointer=null;
    for(const key in keys)delete keys[key];
  }
}
function start(){
  if(state!=='pause'){game=create();stats();}
  previous=performance.now();
  mode('play');
  frame=requestAnimationFrame(tick);
}
function pause(){if(state==='play')mode('pause');else if(state==='pause')start();}
id('pause').onclick=pause;
id('action').onclick=start;
document.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.target.tagName==='BUTTON'&&[' ','Enter'].includes(event.key))return;
  const key=event.key.toLowerCase().startsWith('arrow')?event.key:event.key.toLowerCase();
  if(controls[key]&&state==='play'){event.preventDefault();keys[controls[key]]=true;game.target=null;}
  if(!event.repeat&&[' ','Escape','p'].includes(key)){
    event.preventDefault();
    if(state==='ready'||state==='end'){if(key===' ')start();}else pause();
  }
});
document.addEventListener('keyup',event=>{const key=controls[event.key]??controls[event.key.toLowerCase()];if(key)keys[key]=false;});
function point(event){
  const box=canvas.getBoundingClientRect();
  game.target={x:(event.clientX-box.left)*WIDTH/box.width,y:(event.clientY-box.top)*HEIGHT/box.height};
}
canvas.addEventListener('pointerdown',event=>{if(state!=='play'||activePointer!==null)return;activePointer=event.pointerId;canvas.setPointerCapture(activePointer);point(event);});
canvas.addEventListener('pointermove',event=>{if(event.pointerId===activePointer)point(event);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,event=>{if(event.pointerId===activePointer){activePointer=null;game.target=null;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause();});
function render(){
  const width=Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio));
  const height=Math.max(1,Math.round(canvas.clientHeight*devicePixelRatio));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  ctx.setTransform(width/WIDTH,0,0,height/HEIGHT,0,0);
  const sky=ctx.createLinearGradient(0,0,0,HEIGHT);
  sky.addColorStop(0,'#111d42');sky.addColorStop(1,'#0b112b');
  ctx.fillStyle=sky;ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.fillStyle='#99afd5';
  for(const [x,y,r,speed] of stars)ctx.fillRect(x,(y+game.elapsed*speed)%HEIGHT,r,r);
  ctx.fillStyle='#76f3db';
  for(const shot of game.shots)ctx.fillRect(shot.x-2,shot.y,4,13);
  for(const enemy of game.enemies){
    ctx.fillStyle='#ed799f';ctx.beginPath();
    for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(enemy.x+Math.cos(a)*enemy.r,enemy.y+Math.sin(a)*enemy.r);}ctx.closePath();ctx.fill();
    ctx.fillStyle='#522a59';ctx.fillRect(enemy.x-4,enemy.y-2,8,4);
  }
  if(game.invulnerable<=0||Math.floor(game.invulnerable*11)%2===0){
    const {x,y}=game.ship;
    ctx.fillStyle='#99f3ec';ctx.beginPath();ctx.moveTo(x,y-18);ctx.lineTo(x+15,y+13);ctx.lineTo(x,y+6);ctx.lineTo(x-15,y+13);ctx.closePath();ctx.fill();
    ctx.fillStyle='#4a6bd8';ctx.fillRect(x-3,y-1,6,10);
    if(state==='play'){ctx.fillStyle='#79aaff';ctx.fillRect(x-2,y+9,4,8);}
  }
}
function tick(now){
  if(state==='play'){
    const beforeScore=game.score,beforeHull=game.hull;
    step(game,(now-previous)/1000,keys);
    if(game.score>best){best=game.score;try{localStorage.setItem(bestKey,String(best));}catch{}}
    if(beforeScore!==game.score||beforeHull!==game.hull)stats();
    if(game.ended){mode('end');id('action').focus({preventScroll:true});}
  }
  previous=now;render();
  if(state==='play') frame=requestAnimationFrame(tick);
}
stats();
new ResizeObserver(()=>{if(state!=='play')render();}).observe(canvas);
render();
