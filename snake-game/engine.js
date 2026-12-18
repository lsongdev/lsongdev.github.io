export const SIZE = 18;
export const DIRECTIONS = { left: [-1, 0], up: [0, -1], down: [0, 1], right: [1, 0] };
const index = (x,y) => x + y * SIZE;

export function newGame(direction = 'right', random = Math.random) {
  const [dx,dy] = DIRECTIONS[direction];
  const center = Math.floor(SIZE/2);
  const snake = Array.from({ length: 4 }, (_, i) => index(center - i*dx, center - i*dy));
  const game = { snake, direction, queued: null, score: 0, over: false, won: false, food: null };
  placeFood(game, random);
  return game;
}
export function placeFood(game, random = Math.random) {
  const used = new Set(game.snake);
  const cells = Array.from({ length: SIZE*SIZE }, (_, i) => i).filter(i => !used.has(i));
  game.food = cells.length ? cells[Math.min(cells.length - 1, Math.floor(random() * cells.length))] : null;
}
export function turn(game, next) {
  if (game.over || game.queued || !Object.hasOwn(DIRECTIONS,next) || game.direction === next) return false;
  const [x,y] = DIRECTIONS[game.direction], [nx,ny] = DIRECTIONS[next];
  if (x+nx===0&&y+ny===0) return false;
  game.queued = next;
  return true;
}
export function step(game, random = Math.random) {
  if (game.over) return;
  if (game.queued) { game.direction = game.queued; game.queued = null; }
  const head = game.snake[0], [dx,dy] = DIRECTIONS[game.direction];
  const x = head % SIZE + dx, y = Math.floor(head/SIZE) + dy;
  if (x<0 || x>=SIZE || y<0 || y>=SIZE) { game.over = true; return; }
  const next = index(x,y), eating = next === game.food;
  // The tail vacates its cell on this tick unless the snake eats.
  if (game.snake.slice(0, eating ? undefined : -1).includes(next)) { game.over = true; return; }
  game.snake.unshift(next);
  if (eating) {
    game.score++;
    placeFood(game, random);
    if (game.food === null) { game.won = true; game.over = true; }
  } else game.snake.pop();
}
export const delay = score => Math.max(75, 175 - score*5);
