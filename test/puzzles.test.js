import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {freshState,normalizeState,command,project} from '../src/service.js';
function setup(){let d=freshState();d.users.push({id:'a',nick:'A',alias:'달',status:'approved',position:'M'},{id:'b',nick:'B',alias:'별',status:'approved',position:'M'});return d}
const start=(d,game,level=1)=>command(d,'a','solo-start',{game,level});
const act=(d,action,extra={})=>command(d,'a','solo-action',{game:d.solos.a.game,roundId:d.solos.a.g.roundId,action,...extra});
test('mines levels, first opening safe including neighbors, flags and flood reveal',()=>{
 for(let [level,[size,total]] of Object.entries(E.MINE_LEVELS)){let g=E.newMinesState('a',Number(level));assert.equal(g.cells.length,size*size);assert.equal(g.mines,null);assert(E.applyMineAction(g,'flag',0));assert(!E.applyMineAction(g,'open',0));assert(E.applyMineAction(g,'flag',0));assert(E.applyMineAction(g,'open',0));assert.equal(g.mines.filter(Boolean).length,total);assert.equal(g.cells[0],0);assert(E.mineNeighbors(size,0).every(i=>!g.mines[i]));assert(g.revealed>=4);assert(!E.applyMineAction(g,'flag',0));assert(!E.applyMineAction(g,'open',-1));assert(!E.applyMineAction(g,'open',size*size))}
});
test('mine game wins only when every safe cell is open, rewards exactly once at all levels',async()=>{
 let d=setup();for(let [level,reward] of [[1,20],[2,30],[4,50]]){await start(d,'mines',level);let g=d.solos.a.g;await act(d,'open',{index:0});assert(!('mines' in project(d,'a').solo.g));assert.equal(project(d,'b').solo,null);for(let i=0;i<g.cells.length;i++)if(!g.mines[i]&&g.cells[i]==='hidden')await act(d,'open',{index:i});assert(g.won);assert.equal(g.status,'finished');assert.equal(g.settlement.coins,reward);let balance=E.coinBalance(d,'a');await act(d,'finish',{won:true});assert.equal(E.coinBalance(d,'a'),balance)}
 assert.equal(E.coinBalance(d,'a'),100);
});
test('mine loss and quitting cannot claim a reward or reveal hidden mines before first tap',async()=>{
 let d=setup();await start(d,'mines');assert(!('mines' in project(d,'a').solo.g));await act(d,'open',{index:0});let g=d.solos.a.g,i=g.mines.indexOf(true);await act(d,'open',{index:i,won:true});assert(g.lost);assert.equal(g.cells[i],'hit');assert.equal(g.status,'finished');assert.equal(g.settlement.coins,0);await start(d,'mines');await act(d,'finish',{won:true,coins:100});assert.equal(E.coinBalance(d,'a'),0);
});
test('Sudoku generates a unique valid solution and level-specific clues',()=>{
 for(let [level,target] of Object.entries(E.SUDOKU_LEVELS)){for(let n=0;n<4;n++){let g=E.newSudokuState('a',Number(level));assert(g.clues>=target&&g.clues<=target+4);assert.equal(g.puzzle.filter(Boolean).length,g.clues);assert.equal(E.countSudokuSolutions(g.puzzle),1);assert.equal(E.countSudokuSolutions(g.solution),1);assert(g.puzzle.every((v,i)=>!v||v===g.solution[i]));for(let i=0;i<9;i++){assert.equal(new Set(g.solution.slice(i*9,i*9+9)).size,9);assert.equal(new Set(g.solution.filter((_,j)=>j%9===i)).size,9)} }}
});
test('Sudoku locks givens, stores notes and incorrect guesses, and rejects forged results',async()=>{
 let d=setup();await start(d,'sudoku',2);let g=d.solos.a.g,i=g.puzzle.indexOf(0),fixed=g.puzzle.findIndex(Boolean);assert(!('solution' in project(d,'a').solo.g));await assert.rejects(act(d,'set',{index:fixed,value:1}));await assert.rejects(act(d,'set',{index:i,value:10}));await act(d,'note',{index:i,value:3});assert.deepEqual(g.notes[i],[3]);await act(d,'note',{index:i,value:3});assert.deepEqual(g.notes[i],[]);await act(d,'set',{index:i,value:g.solution[i]%9+1,won:true});assert(!g.won);await act(d,'set',{index:i,value:0});assert.equal(g.board[i],0);await act(d,'finish',{won:true});assert.equal(g.settlement.coins,0);
});
test('Sudoku solves and pays once per level; board persists after serialization',async()=>{
 let d=setup();for(let [level,reward] of [[1,20],[2,30],[4,50]]){await start(d,'sudoku',level);let g=d.solos.a.g,i=g.puzzle.indexOf(0);await act(d,'set',{index:i,value:g.solution[i]});d=normalizeState(JSON.parse(JSON.stringify(d)));g=d.solos.a.g;assert.equal(project(d,'a').solo.g.board[i],g.solution[i]);assert(!('solution' in project(d,'a').solo.g));for(let j=0;j<81;j++)if(!g.puzzle[j]&&j!==i)await act(d,'set',{index:j,value:g.solution[j]});assert(g.won);assert.equal(g.settlement.coins,reward);await act(d,'finish');}
 assert.equal(E.coinBalance(d,'a'),100);
});
test('new games share the existing five-play solo limit and not the PvP limit',async()=>{
 let d=setup();await assert.rejects(start(d,'mines',3));assert.equal(E.dailyUsage(d,'a').solo,0);for(let game of ['number','blocks','mines','sudoku','spider']){await start(d,game);await act(d,'finish')}assert.equal(E.dailyUsage(d,'a').solo,5);assert.equal(E.dailyUsage(d,'a').pvp,0);await assert.rejects(start(d,'mines'));await assert.rejects(start(d,'sudoku'));
});

test('number tap cannot place even logically forced flags, including legacy smart action',async()=>{
 let d=setup();await start(d,'mines');const g=d.solos.a.g;
 g.mines=Array(81).fill(false);g.mines[0]=true;for(let i=72;i<81;i++)g.mines[i]=true;
 for(const i of [10,1,2,9,11,18,19,20])g.cells[i]=E.mineNeighbors(9,i).filter(k=>g.mines[k]).length;
 g.revealed=8;
 const before=structuredClone(g);
 for(const action of ['smart','chord']){await act(d,action,{index:10});assert.deepEqual(g,before);assert.equal(g.cells[0],'hidden');assert.equal(g.flags,0)}
 await act(d,'flag',{index:0});assert.equal(g.cells[0],'flag');assert.equal(g.flags,1);
 const flagged=structuredClone(g);await act(d,'chord',{index:10});assert.deepEqual(g,flagged);
});
test('number tap opens unflagged neighbors only when manually placed flag count matches',()=>{
 const board=()=>{const g={...E.newMinesState('a',1),size:5,mineCount:2,cells:Array(25).fill('hidden'),mines:Array(25).fill(false)};g.mines[0]=true;g.mines[24]=true;return g};
 for(const action of ['chord','smart']){
  let g=board();assert(E.applyMineAction(g,'open',6));const before=structuredClone(g);
  assert(E.applyMineAction(g,action,6));assert.deepEqual(g,before);
  assert(E.applyMineAction(g,'flag',0));assert(E.applyMineAction(g,'flag',1));
  const overflagged=structuredClone(g);assert(E.applyMineAction(g,action,6));assert.deepEqual(g,overflagged);
  assert(E.applyMineAction(g,'flag',1));assert(E.applyMineAction(g,action,6));
  assert(E.mineNeighbors(5,6).filter(i=>i!==0).every(i=>typeof g.cells[i]==='number'));assert(!g.lost);
  g=board();assert(E.applyMineAction(g,'open',6));assert(E.applyMineAction(g,'flag',1));assert(E.applyMineAction(g,action,6));assert(g.lost);assert.equal(g.cells[0],'hit');
 }
});
