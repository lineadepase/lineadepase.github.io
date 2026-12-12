/* Footboku campo v2: sudoku 9 × 9 y triángulos de pase. El motor v1 se conserva. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.Footboku9 = factory(root.Footboku);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (legacy) {
  'use strict';
  const VERSION = 2, SIZE = 9, EPOCH = legacy.EPOCH;
  const digits = [1,2,3,4,5,6,7,8,9], units = [];
  for (let r=0;r<9;r++) units.push(digits.map((_,c)=>r*9+c));
  for (let c=0;c<9;c++) units.push(digits.map((_,r)=>r*9+c));
  for (let r=0;r<9;r+=3) for(let c=0;c<9;c+=3) units.push([0,1,2,9,10,11,18,19,20].map(n=>r*9+c+n));
  const peers=Array.from({length:81},(_,i)=>[...new Set(units.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
  function basic(board,i) { return board[i]?[]:digits.filter(n=>!peers[i].some(j=>board[j]===n)); }
  function candidates(board,i,tactics=[]) {
    let values=basic(board,i);
    for (const cage of tactics) if(cage.cells.includes(i)) {
      values=values.filter(value=>{
        const used=cage.cells.filter(j=>j!==i&&board[j]).map(j=>board[j]);
        if(used.includes(value))return false;
        const rest=cage.cells.filter(j=>j!==i&&!board[j]);
        const target=cage.sum-used.reduce((a,b)=>a+b,0)-value;
        function fit(k,total,seen) {
          if(k===rest.length)return total===target;
          if(total>=target)return false;
          return basic(board,rest[k]).some(n=>!seen.includes(n)&&fit(k+1,total+n,[...seen,n]));
        }
        return fit(0,0,[...used,value]);
      });
    }
    return values;
  }
  function conflicts(board,tactics=[]) {
    const bad=board.map((v,i)=>v&&peers[i].some(j=>board[j]===v)?i:-1).filter(i=>i>=0);
    for(const cage of tactics) {
      const values=cage.cells.map(i=>board[i]);
      if(values.every(Boolean)&&values.reduce((a,b)=>a+b,0)!==cage.sum)bad.push(...cage.cells);
    }
    return [...new Set(bad)];
  }
  function hint(board,tactics=[]) {
    const options=board.map((v,i)=>v?[]:candidates(board,i,tactics));
    for(let i=0;i<81;i++)if(!board[i]&&options[i].length===1) {
      const cage=tactics.find(t=>t.cells.includes(i));
      const tactical=cage&&basic(board,i).length>1;
      return {index:i,value:options[i][0],tactical:Boolean(tactical),reason:tactical?`El triángulo «${cage.name}» suma ${cage.sum}. Al combinarlo con la fila, columna y zona, solo cabe este dorsal.`:'Los otros ocho dorsales quedan descartados por su fila, columna o zona de 3 × 3.'};
    }
    for(let u=0;u<units.length;u++)for(const n of digits) {
      const places=units[u].filter(i=>!board[i]&&options[i].includes(n));
      if(places.length===1)return {index:places[0],value:n,reason:`Es la única casilla de ${u<9?'esta fila':u<18?'esta columna':'esta zona'} en la que cabe el dorsal ${n}.`};
    }
    return null;
  }
  function logicalSolve(input,tactics=[]) {
    const board=input.slice();let steps=0,tacticalSteps=0;
    while(board.includes(0)) {
      const next=hint(board,tactics);if(!next)return null;
      board[next.index]=next.value;steps++;if(next.tactical)tacticalSteps++;
    }
    return conflicts(board,tactics).length?null:{board,steps,tacticalSteps};
  }
  function solutions(input,limit=2,tactics=[]) {
    const board=input.slice(),found=[];
    if(board.length!==81||board.some(n=>!Number.isInteger(n)||n<0||n>9)||conflicts(board,tactics).length)return found;
    function search() {
      if(found.length>=limit)return;
      let index=-1,options=null;
      for(let i=0;i<81;i++)if(!board[i]) {
        const values=candidates(board,i,tactics);if(!values.length)return;
        if(!options||values.length<options.length){index=i;options=values;}
      }
      if(index<0){if(!conflicts(board,tactics).length)found.push(board.slice());return;}
      for(const value of options){board[index]=value;search();if(found.length>=limit)break;}
      board[index]=0;
    }
    search();return found;
  }
  const cache=new Map();
  function daily(date) {
    if(!legacy.validDate(date)||date<EPOCH)throw Error('Fecha de Footboku no válida.');
    if(cache.has(date))return JSON.parse(JSON.stringify(cache.get(date)));
    let seed=2166136261;
    for(const ch of 'footboku-v2:'+date){seed^=ch.charCodeAt(0);seed=Math.imul(seed,16777619);}
    function random(){seed+=0x6D2B79F5;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
    function shuffle(input){const a=input.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
    const numbers=shuffle(digits);
    const rows=shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(r=>b*3+r));
    const cols=shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(c=>b*3+c));
    const solution=rows.flatMap(r=>cols.map(c=>numbers[(r*3+Math.floor(r/3)+c)%9]));
    const tactics=[{id:'A',name:'Salida de balón',cells:[9,10,19]},{id:'B',name:'Triángulo en el medio',cells:[39,40,49]},{id:'C',name:'Último pase',cells:[61,70,71]}].map(t=>({...t,sum:t.cells.reduce((s,i)=>s+solution[i],0)}));
    const puzzle=solution.slice(),order=shuffle(Array.from({length:81},(_,i)=>i));
    // Una cadena completa de deducciones fuerza una única solución. Se verifica aparte.
    for(const i of order){const value=puzzle[i];puzzle[i]=0;if(!logicalSolve(puzzle,tactics))puzzle[i]=value;if(puzzle.filter(Boolean).length<=30)break;}
    // Dar utilidad real a la libreta: buscar una pista que pueda sustituirse por los triángulos.
    if(logicalSolve(puzzle))for(const i of order)if(puzzle[i]) {
      const value=puzzle[i];puzzle[i]=0;
      if(logicalSolve(puzzle,tactics)&&!logicalSolve(puzzle))break;
      puzzle[i]=value;
    }
    const game={version:VERSION,size:9,date,number:legacy.number(date),puzzle,solution,tactics};
    cache.set(date,game);return JSON.parse(JSON.stringify(game));
  }
  return {VERSION,SIZE,EPOCH,units,peers,candidates,conflicts,hint,logicalSolve,solutions,daily,today:legacy.today,validDate:legacy.validDate,number:legacy.number};
});
