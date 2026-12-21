import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';

const card=(rank,suit,up=true,id=suit*13+rank)=>({id,rank,suit,up});
const allCards=g=>[...g.columns.flat(),...g.stock];
const empty=(difficulty)=>E.newSpiderState('player',difficulty);

test('all new Spider levels deal two complete standard decks, only two copies of every rank and suit',()=>{
 for(const level of [1,2,4])for(let trial=0;trial<10;trial++){
  const g=E.spiderInitialize(empty(level)),cards=allCards(g);
  assert.equal(cards.length,104);assert.equal(g.stock.length,50);assert.equal(new Set(cards.map(c=>c.id)).size,104);
  const counts=new Map();for(const c of cards){const key=c.suit+':'+c.rank;counts.set(key,(counts.get(key)||0)+1)}
  assert.equal(counts.size,52);for(let suit=0;suit<4;suit++)for(let rank=1;rank<=13;rank++)assert.equal(counts.get(suit+':'+rank),2);
  assert(g.columns.every(col=>col.filter(c=>c.up).length===(level===1?3:1)));
  assert(g.stock.every(c=>!c.up));
 }
});

test('easy and normal accept mixed-suit descending runs and finish a mixed K-A set',()=>{
 for(const level of [1,2]){
  const g=empty(level);g.columns[0]=[card(8,0),card(7,1),card(6,3)];g.columns[1]=[card(9,2)];
  assert(E.spiderRun(g.columns[0],0,g));assert(E.spiderCanMove(g,0,0,1));assert(E.applySpiderMove(g,0,0,1));
  assert.deepEqual(g.columns[1].map(c=>c.rank),[9,8,7,6]);assert(!g.columns[0].length);
  assert(E.applySpiderUndo(g));assert.equal(g.columns[0].length,3);
  const hint=E.findSpiderHint(g);assert(hint);assert(E.spiderCanMove(g,hint.from,hint.index,hint.to));
  g.columns[0][1].up=false;assert(!E.spiderRun(g.columns[0],0,g));g.columns[0][1].up=true;
  g.columns[0][1].rank=5;assert(!E.spiderRun(g.columns[0],0,g));
  g.columns=Array.from({length:10},()=>[]);g.columns[0]=Array.from({length:13},(_,i)=>card(13-i,i%4));
  assert.equal(E.spiderCollect(g),1);assert.equal(g.columns[0].length,0);assert.deepEqual(g.completed,[-1]);assert(!E.spiderWon(g));
 }
});

test('hard requires matching suit for the entire moving run AND for the target card; empty columns remain valid',()=>{
 const g=empty(4);g.columns[0]=[card(8,0),card(7,0),card(6,0)];g.columns[1]=[card(9,2)];g.columns[2]=[card(9,0)];
 assert(E.spiderRun(g.columns[0],0,g));assert(!E.spiderCanMove(g,0,0,1));assert(!E.applySpiderMove(g,0,0,1));assert(E.spiderCanMove(g,0,0,2));assert(E.spiderCanMove(g,0,0,3));
 const hint=E.findSpiderHint(g);assert(hint);assert(E.spiderCanMove(g,hint.from,hint.index,hint.to));
 g.columns[0][1].suit=1;assert(!E.spiderRun(g.columns[0],0,g));assert(!E.spiderCanMove(g,0,0,3));
 g.columns=Array.from({length:10},()=>[]);g.columns[0]=Array.from({length:13},(_,i)=>card(13-i,i%4));
 assert.equal(E.spiderCollect(g),0);assert.equal(g.columns[0].length,13);
 g.columns[0]=Array.from({length:13},(_,i)=>card(13-i,3));assert.equal(E.spiderCollect(g),1);assert.deepEqual(g.completed,[3]);
});

test('stock dealing and undo preserve every physical card, even when a column is empty',()=>{
 for(const level of [1,2,4]){
  const g=E.spiderInitialize(empty(level));g.columns[1].push(...g.columns[0]);g.columns[0]=[];const before=E.spiderSnapshot(g);
  assert(E.applySpiderDeal(g));assert.equal(g.columns[0].length,1);assert.equal(g.stock.length,40);assert.equal(allCards(g).length+13*g.completed.length,104);
  assert(E.applySpiderUndo(g));assert.deepEqual(E.spiderSnapshot(g),before);
 }
});

test('legacy unfinished games keep their original rules and may still win after the update',()=>{
 const g=empty(2);delete g.deckVersion;g.columns[0]=[card(8,0),card(7,1)];g.columns[1]=[card(9,2)];
 assert(!E.spiderRun(g.columns[0],0,g));g.columns[0][1].suit=0;assert(E.spiderCanMove(g,0,0,1));
 g.columns=Array.from({length:10},()=>[]);g.completed=[0,0,0,0,1,1,1,1];assert(E.spiderWon(g));
});
