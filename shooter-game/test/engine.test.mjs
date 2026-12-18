import test from 'node:test';
import assert from 'node:assert/strict';
import { create, step, WIDTH } from '../engine.mjs';
test('movement stays in bounds and the ship fires automatically',()=>{
 const s=create();
 for(let i=0;i<50;i++)step(s,.05,{left:true},()=>.9);
 assert.equal(s.ship.x,13);assert.ok(s.shots.length>0);
 for(let i=0;i<60;i++)step(s,.05,{right:true},()=>.1);
 assert.equal(s.ship.x,WIDTH-13);
});
test('shots score once and hull damage grants temporary protection',()=>{
 const s=create();
 s.shots=[{x:70,y:40}];s.enemies=[{x:70,y:40,r:15,speed:0,phase:0},{...s.ship,r:14,speed:0,phase:0},{...s.ship,r:14,speed:0,phase:0}];
 step(s,0);assert.equal(s.score,10);assert.equal(s.hull,2);
 step(s,0);assert.equal(s.hull,2);
});
test('the run stops after the last hull hit',()=>{
 const s=create();s.hull=1;s.enemies=[{...s.ship,r:14,speed:0,phase:0}];
 step(s,0);assert.equal(s.ended,true);
 const x=s.ship.x;step(s,.05,{left:true});assert.equal(s.ship.x,x);
});
