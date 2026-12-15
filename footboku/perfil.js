/* Copias portables. Solo acepta el catálogo y las claves de este juego. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.FootbokuPerfil=factory();})(typeof self!=='undefined'?self:this,function(){
 'use strict';
 const PREFIJO='footboku-v4-';
 const objeto=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),entero=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e8;
 const fecha=f=>typeof f==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(f)&&!Number.isNaN(Date.parse(f))&&new Date(f).toISOString().slice(0,10)===f;
 function validar(copia,casos) {
  if(!objeto(copia)||copia.producto!=='Footboku'||![1,2].includes(copia.version)||!objeto(copia.datos)||!objeto(copia.catalogo))throw Error('Esta copia no tiene el formato de Footboku.');
  const mapa=new Map(casos.map(c=>[c.numero,c])),datos=copia.datos;
  if(Object.keys(datos).length>casos.length*2+12)throw Error('La copia contiene demasiados registros.');
  const comprobarCaso=n=>{const c=mapa.get(Number(n)),compatible=c&&(copia.version===2?c.revision&&copia.catalogo[n]===c.revision:c.compatibilidad040?.revision===c.revision&&copia.catalogo[n]===c.compatibilidad040.firma);if(!compatible)throw Error('El caso '+n+' pertenece a otro tablero o edición. Conserva su copia original.');return c;};
  for(const [k,v]of Object.entries(datos)) {
   const m=/^caso-([1-9]\d*)(-intento)?$/.exec(k);
   if(m) {
    const c=comprobarCaso(m[1]),N=c.tamano||6,propios=c.jugadores.map(p=>p.id),activos=[...propios,...(c.reglasVersion===2?c.rivales.map(r=>r.id):[])];
    const id=x=>typeof x==='string'&&/^R\d+$/.test(x)?x:Number(x);
    if(!objeto(v))throw Error('Partida inválida.');
    if(v.revision!==undefined&&v.revision!==c.revision)throw Error('La partida no corresponde a la revisión del caso.');
    if(m[2]){const confirmados=(c.fijos||[c.fijo]).length+(c.reglasVersion===2?c.rivales.filter(r=>r.casilla).length:0);if(!propios.includes(v.id)||!entero(v.casilla)||v.casilla>=N*N||typeof v.correcta!=='boolean'||typeof v.anticipada!=='boolean'||!entero(v.faltan)||v.faltan>activos.length-confirmados)throw Error('Intento inválido.');}
    else {
     if(!objeto(v.positions)||Object.entries(v.positions).some(([p,i])=>!activos.includes(id(p))||!entero(i)||i>=N*N))throw Error('Posiciones inválidas.');
     const fijos=c.fijos||[c.fijo];for(const f of fijos){const i=(+f.casilla.slice(1)-1)*N+'ABCDEFGH'.indexOf(f.casilla[0]);if(v.positions[f.id]!==i)throw Error('La copia cambia una posición confirmada.');}
     const ee=Object.entries(v.positions);for(let a=0;a<ee.length;a++)for(let b=a+1;b<ee.length;b++){
      const [ia,x]=ee[a],[ib,y]=ee[b];if(x===y||(propios.includes(id(ia))&&propios.includes(id(ib))&&(x%N===y%N||Math.floor(x/N)===Math.floor(y/N))))throw Error('La copia contiene fichas incompatibles.');
     }
     for(const r of c.reglasVersion===2?c.rivales:[]){const celdas=(r.casilla?[r.casilla]:r.posibles).map(s=>(+s.slice(1)-1)*N+'ABCDEFGH'.indexOf(s[0]));if(v.positions[r.id]!==undefined&&!celdas.includes(v.positions[r.id]))throw Error('El rival contradice su foto.');}
     for(const f of ['hints','fallos','segundos'])if(v[f]!==undefined&&!entero(v[f]))throw Error('Contadores inválidos.');
     for(const f of ['won','solutionSeen','started','mostrarTiempo','pencil'])if(v[f]!==undefined&&typeof v[f]!=='boolean')throw Error('Estado de partida inválido.');
     for(const f of ['checked','descartados','revelados','abiertas'])if(v[f]!==undefined&&(!Array.isArray(v[f])||v[f].length>activos.length||v[f].some(x=>!activos.includes(x))))throw Error('Lista de jugadores inválida.');
     if(v.notes!==undefined&&(!objeto(v.notes)||Object.entries(v.notes).some(([p,ns])=>!activos.includes(id(p))||!Array.isArray(ns)||ns.length>N*N||ns.some(i=>!entero(i)||i>=N*N))))throw Error('Notas inválidas.');
    }
   }else if(k==='estadisticas-v1') {
    if(!objeto(v)||!objeto(v.resueltos))throw Error('Estadísticas inválidas.');
    for(const [n,r]of Object.entries(v.resueltos)){const c=comprobarCaso(n);if(!objeto(r)||r.fecha!==c.fecha||(r.revision!==undefined&&r.revision!==c.revision)||!['segundos','pistas','fallos'].every(x=>entero(r[x])))throw Error('Resultado inválido.');}
   }else if(k==='semanas'){if(!objeto(v)||Object.entries(v).some(([f,r])=>!fecha(f)||r!==true))throw Error('Expedientes semanales inválidos.');}
   else if(k==='tutorial-visto'){if(typeof v!=='boolean')throw Error('Preferencia inválida.');}
   else if(k==='preferencias'){if(!objeto(v)||Object.entries(v).some(([k,x])=>!['contraste','ampliar','prueba'].includes(k)||typeof x!=='boolean'))throw Error('Preferencias inválidas.');}
   else if(k==='valoraciones'){if(!objeto(v)||Object.values(v).some(r=>!objeto(r)||!['facil','justa','dificil'].includes(r.dificultad)||!['si','no','quizas'].includes(r.volver)||typeof r.texto!=='string'||r.texto.length>500))throw Error('Valoraciones inválidas.');}
   else if(k==='visitas'){if(!Array.isArray(v)||v.length>100||v.some(x=>!fecha(x)))throw Error('Registro de prueba inválido.');}
   else throw Error('La copia contiene una clave ajena al juego.');
  }
  return datos;
 }
 function combinar(actual,entrante) {
  const out={...actual,...entrante};
  for(const [k,v]of Object.entries(actual)){
   if(/-intento$/.test(k))out[k]=v; // El intento confirmado no se recupera importando otra copia.
   if(/^caso-\d+$/.test(k)&&entrante[k])out[k]={...(v.won===true?v:entrante[k]),hints:Math.max(v.hints||0,entrante[k].hints||0),fallos:Math.max(v.fallos||0,entrante[k].fallos||0),segundos:Math.max(v.segundos||0,entrante[k].segundos||0),solutionSeen:v.solutionSeen===true||entrante[k].solutionSeen===true};
  }
  if(actual['estadisticas-v1']||entrante['estadisticas-v1'])out['estadisticas-v1']={resueltos:{...entrante['estadisticas-v1']?.resueltos,...actual['estadisticas-v1']?.resueltos}};
  for(const k of ['semanas','valoraciones'])if(actual[k]||entrante[k])out[k]={...entrante[k],...actual[k]};
  if(actual.visitas||entrante.visitas)out.visitas=[...new Set([...(actual.visitas||[]),...(entrante.visitas||[])])].sort().slice(-100);
  return out;
 }
 return {PREFIJO,validar,combinar};
});
