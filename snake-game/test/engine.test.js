import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,placeFood,step,turn,SIZE} from '../engine.js';
const at = (x,y) => x+y*SIZE;
test('initial food cannot overlap the snake', () => {
  const g=newGame('right',()=>.5);
  assert.ok(!g.snake.includes(g.food));
});
test('eating grows snake, updates score and respawns food', () => {
  const g = newGame();
  g.food=g.snake[0]+1;
  step(g,()=>.9);
  assert.equal(g.score,1);assert.equal(g.snake.length,5);assert.ok(!g.snake.includes(g.food));
});
test('only one legal turn per tick; no reversal', () => {
  const g = newGame('right');
  const old = g.snake[0];
  assert.equal(turn(g,'left'),false);
  assert.equal(turn(g,'up'),true);
  assert.equal(turn(g,'left'),false);
  g.food=0;
  step(g);
  assert.equal(g.snake[0],old-SIZE);assert.equal(turn(g,'left'),true);
});
test('walls end play without wrapping', () => {
  const g = newGame();
  g.snake=[at(17,8),at(16,8),at(15,8),at(14,8)];
  step(g);
  assert.equal(g.over,true);
});
test('can enter vacating tail cell but not other occupied cell', () => {
  const g = newGame('left');
  g.snake=[at(3,2),at(3,3),at(2,3),at(2,2)];g.food=0;
  step(g);
  assert.equal(g.over,false);assert.equal(g.snake[0],at(2,2));
  g.snake=[at(3,2),at(3,3),at(2,3),at(2,2),at(2,1)];
  step(g);assert.equal(g.over,true);
});
test('filling the board wins without looping on food placement', () => {
  const g = newGame('right');
  g.snake=[0,...Array.from({length:SIZE*SIZE-2},(_,i)=>i+2)];g.food=1;
  step(g);assert.equal(g.food,null);assert.equal(g.over,true);assert.equal(g.won,true);
  placeFood(g);assert.equal(g.food,null);
});
