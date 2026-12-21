import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
const blank=()=>Array.from({length:15},()=>Array(15).fill(0));
test('hard omok takes wins, blocks gapped fours and defends double threats without altering the board',()=>{
 let b=blank();for(let c=5;c<9;c++)b[7][c]=2;b[7][4]=1;
 assert.deepEqual(E.omokChooseAI(b,4,()=>.3),{r:7,c:9});
 b=blank();for(const c of [5,6,8,9])b[7][c]=1;
 assert.deepEqual(E.omokChooseAI(b,4,()=>.3),{r:7,c:7});
 b=blank();for(const [r,c] of [[7,5],[7,6],[7,8],[5,7],[6,7],[8,7]])b[r][c]=1;
 for(const [r,c] of [[6,6],[8,8],[5,5],[9,8],[10,6]])b[r][c]=2;
 const before=JSON.stringify(b);assert.deepEqual(E.omokChooseAI(b,4,()=>.3),{r:7,c:7});assert.equal(JSON.stringify(b),before);
});
test('hard omok varies safe openings and plays legal, competitive moves against normal AI',()=>{
 const b=blank();b[7][7]=1;const openings=new Set();
 for(let i=0;i<16;i++){let p=E.omokChooseAI(b,4,()=>i/16);assert.equal(b[p.r][p.c],0);openings.add(p.r+','+p.c)}
 assert(openings.size>=4);
 // Deterministic simulations: win or draw more often than lose; no claimed
 // perfect play. Alternate first/second stones to remove turn advantage.
 let wins=0,losses=0,seed=42;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let g=0;g<8;g++){let board=blank(),hardSide=g%2+1;
  for(let t=0;t<100;t++){
   const side=t%2+1,view=side===2?board:board.map(row=>row.map(x=>x?3-x:0));
   const p=E.omokChooseAI(view,side===hardSide?4:2,random);assert(p&&board[p.r][p.c]===0);board[p.r][p.c]=side;
   if(E.omokLineWin(board,p.r,p.c,side).length){if(side===hardSide)wins++;else losses++;break}
  }
 }
 assert(wins>=losses,`hard wins: ${wins}, losses: ${losses}`);
});
