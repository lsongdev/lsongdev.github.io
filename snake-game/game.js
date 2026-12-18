import { SIZE, DIRECTIONS, newGame, turn, step, delay } from './engine.js';

const el = id => document.getElementById(id);
const canvas = el('game'), ctx = canvas.getContext('2d'), arena = canvas.closest('.arena');
const action = el('action'), overlay = el('overlay'), pause = el('pause');
const key = 'lsong:snake:best';
let best = 0;
try { best = Number(localStorage.getItem(key)) || 0; } catch {}
let game = newGame(), mode = 'ready', timer, startPoint;

function hud() {
  el('score').textContent = game.score;
  el('best').textContent = best;
}
function setMode(next) {
  clearTimeout(timer);
  mode = next;
  arena.dataset.state = mode;
  overlay.hidden = mode === 'play';
  pause.disabled = mode === 'ready' || mode === 'over';
  pause.firstElementChild.textContent = mode === 'pause' ? '▶' : 'Ⅱ';
  pause.setAttribute('aria-label', mode === 'pause' ? '继续' : '暂停');
  const text = {
    ready: ['准备好了吗？','滑动棋盘或按方向键','开始游戏'],
    pause: ['已暂停','棋局在这里等你','继续'],
    over: [game.won ? '棋盘填满了！' : '游戏结束', `得分 ${game.score} · 最高 ${best}`, '再玩一次'],
  }[mode];
  if (text) {
    el('overlay-title').textContent = text[0];
    el('overlay-note').textContent = text[1];
    action.textContent = text[2];
  }
  hud(); draw();
  if (mode === 'play') timer = setTimeout(tick, delay(game.score));
}
function togglePause() {
  if (mode === 'play') setMode('pause');
  else if (mode === 'pause') setMode('play');
}
function begin(direction = 'right') {
  if (mode === 'pause') { setMode('play'); return; }
  game = newGame(direction);
  setMode('play');
}
function steer(direction) {
  if (mode === 'play') turn(game, direction);
  else if (mode !== 'pause') begin(direction);
}
function tick() {
  if (mode !== 'play') return;
  step(game);
  if (game.score > best) {
    best = game.score;
    try { localStorage.setItem(key,best); } catch {}
  }
  if (game.over) setMode('over');
  else { hud(); draw(); timer = setTimeout(tick, delay(game.score)); }
}

const cell = canvas.width / SIZE;
function point(slot) { return [slot%SIZE*cell,Math.floor(slot/SIZE)*cell]; }
function draw() {
  ctx.fillStyle = '#181a32';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    ctx.fillStyle = (x+y)%2 ? '#232542' : '#1d1f39';
    ctx.fillRect(x*cell + 1,y*cell+1,cell-2,cell-2);
  }
  for (let i = game.snake.length - 1; i >= 0; i--) {
    const [x,y] = point(game.snake[i]);
    ctx.fillStyle = !i ? '#d1ffd8' : `hsl(146 72% ${Math.max(45,73-i*2)}%)`;
    ctx.beginPath(); ctx.roundRect(x+1,y+1,cell-2,cell-2,5); ctx.fill();
    if (!i) {
      const [dx,dy] = DIRECTIONS[game.direction];
      ctx.fillStyle = '#175141';
      for (const side of [-1,1]) {
        ctx.beginPath(); ctx.arc(x+cell*.5+dx*4+dy*4*side,y+cell*.5+dy*4+dx*4*side,1.75,0,Math.PI*2);
        ctx.fill();
      }
    }
  }
  if (game.food !== null) {
    const [x,y] = point(game.food);
    ctx.fillStyle = '#f8a4ce';
    ctx.beginPath(); ctx.arc(x+cell*.5,y+cell*.56,cell*.35,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ffe6f3';
    ctx.beginPath(); ctx.arc(x+cell*.39,y+cell*.43,cell*.11,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#baffc4'; ctx.fillRect(x+cell*.53,y+cell*.15,cell*.24,cell*.1);
  }
}
const keys = { ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',KeyA:'left',KeyW:'up',KeyS:'down',KeyD:'right' };
window.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (Object.hasOwn(keys,event.code)) {
    event.preventDefault(); if (!event.repeat) steer(keys[event.code]);
  } else if (!event.repeat && (event.code==='KeyP'||event.code==='Escape')) togglePause();
  else if (!event.repeat && event.code==='Space' && !event.target.closest?.('button')) {
    event.preventDefault();
    if (mode==='ready'||mode==='over') begin(); else togglePause();
  }
});
arena.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
  startPoint = [event.clientX,event.clientY,event.pointerId];
  arena.setPointerCapture(event.pointerId);
});
arena.addEventListener('pointermove', event => {
  if (!startPoint || event.pointerId !== startPoint[2]) return;
  const dx = event.clientX - startPoint[0], dy = event.clientY - startPoint[1];
  if (Math.max(Math.abs(dx),Math.abs(dy)) < 17) return;
  startPoint = null;
  steer(Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'down':'up'));
});
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  arena.addEventListener(type, event => { if (startPoint?.[2] === event.pointerId) startPoint = null; });
}
for (const button of document.querySelectorAll('[data-dir]')) button.addEventListener('click',()=>steer(button.dataset.dir));
action.addEventListener('click',()=>begin());
pause.addEventListener('click',togglePause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play') setMode('pause');
});
setMode('ready');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
