export const WIDTH = 360, HEIGHT = 480;
export const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
export const create = () => ({
  ship:{x:WIDTH/2,y:HEIGHT-52}, target:null, score:0, hull:3,
  elapsed:0, invulnerable:0, spawn:0.4, fire:0.15, enemies:[], shots:[], ended:false,
});
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export function step(game, seconds, keys = {}, random = Math.random) {
  if(game.ended) return;
  const dt=clamp(seconds,0,.05);
  game.elapsed+=dt;
  const ship=game.ship;
  if(game.target){
    ship.x += (game.target.x-ship.x)*Math.min(1,dt*15);
    ship.y += (game.target.y-ship.y)*Math.min(1,dt*15);
  } else {
    const dx=Number(!!keys.right)-Number(!!keys.left), dy=Number(!!keys.down)-Number(!!keys.up);
    const speed=235/(Math.hypot(dx,dy)||1);
    ship.x+=dx*dt*speed; ship.y+=dy*dt*speed;
  }
  ship.x=clamp(ship.x,13,WIDTH-13); ship.y=clamp(ship.y,HEIGHT*.31,HEIGHT-13);
  game.invulnerable=Math.max(0,game.invulnerable-dt);
  game.fire-=dt;
  if(game.fire<=0){game.shots.push({x:ship.x,y:ship.y-13});game.fire=.22;}
  game.spawn-=dt;
  if(game.spawn<=0){
    const speed=Math.min(165,45+game.elapsed*1.7);
    game.enemies.push({x:22+random()*(WIDTH-44),y:-20,speed,r:10+random()*7,phase:random()*6.28});
    game.spawn=Math.max(.34,1.05-game.elapsed*.012);
  }
  for(const shot of game.shots)shot.y-=400*dt;
  for(const enemy of game.enemies){
    enemy.y+=enemy.speed*dt;
    enemy.x=clamp(enemy.x+Math.sin(game.elapsed*2+enemy.phase)*dt*32,enemy.r,WIDTH-enemy.r);
    for(const shot of game.shots){
      if(!shot.hit && distance(enemy,shot)<enemy.r+4){shot.hit=true;enemy.hit=true;game.score+=10;break;}
    }
    if(!enemy.hit && distance(enemy,ship)<enemy.r+10 && game.invulnerable<=0){
      game.hull--;game.invulnerable=1.35;enemy.hit=true;
    }
  }
  game.enemies=game.enemies.filter(enemy=>!enemy.hit&&enemy.y<HEIGHT+24);
  game.shots=game.shots.filter(shot=>!shot.hit&&shot.y>-10);
  game.ended=game.hull<=0;
}
