/* Generador reproducible de casos con rivales. Solo escribe un lote candidato.
   node herramientas/generar-rivales.js 7 24680 candidatos.json 6
   Su lógica se verifica; la narración necesita revisión editorial antes de importar. */
const fs=require('fs'),path=require('path'),vm=require('vm'),Base=require('../motor');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../plantilla.js'),'utf8'),ctx);
const PL=ctx.window.FOOTBOKU_PLANTILLA;
function generador(semilla=24680) {
 let seed=semilla;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rnd()*a.length)],shuffle=a=>a.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 function crear(N=6,max=12000,opciones={}) {
  const F=Base.para(N), indices=Array.from({length:N},(_,k)=>k);
  for(let intento=1;intento<=max;intento++) {
   const ids=shuffle(PL.jugadores.map(p=>p.dorsal)).slice(0,N),rows=shuffle(indices),cols=shuffle(indices);
   const pos=Object.fromEntries(ids.map((id,k)=>[id,rows[k]*N+cols[k]]));
   // El portero, si aparece, permanece cerca de nuestra portería.
   if(pos[1]!==undefined && !F.ZONAS.area.test(pos[1]))continue;
   const fijos=ids.slice(0,N-4).map(id=>({id,casilla:F.coord(pos[id])})),libres=ids.slice(N-4);
   const tipo=opciones.tipo||'propia';
   const zonaValida=i=>tipo==='centro'?(F.col(i)===0||F.col(i)===N-1)&&F.row(i)>0&&F.row(i)<N-1:tipo==='perdida'?F.ZONAS.circulo.test(i):['propia','marca'].includes(tipo)?F.ZONAS.area.test(i):F.ZONAS.campoPropio.test(i);
   const candidatos=libres.filter(id=>zonaValida(pos[id]));if(!candidatos.length)continue;
   const culpable=pick(candidatos);
   const libresCampo=shuffle(Array.from({length:N*N},(_,k)=>k).filter(i=>!Object.values(pos).includes(i)));
   const vecinas=libresCampo.filter(i=>zonaValida(i) && Math.abs(F.row(i)-F.row(pos[culpable]))<=1 && Math.abs(F.col(i)-F.col(pos[culpable]))<=1);
   if(!vecinas.length)continue;const segundo=pick(vecinas),primero=pick(libresCampo.filter(i=>i!==segundo));
   const rivales=[{id:'R7',dorsal:7,nombre:'Serrano (rival)',casilla:F.coord(primero)},{id:'R9',dorsal:9,nombre:'Montal (rival)',casilla:F.coord(segundo)}];
   for(const r of rivales)pos[r.id]=F.cell(r.casilla);
   const contacto=shuffle([F.coord(pos[culpable]),rivales[1].casilla]);
   const entidades=[...ids,'R7','R9'];
   const pool=id=> {
    const r=[];
    for(const ref of entidades)if(ref!==id) {
     const a=pos[id],b=pos[ref],df=F.row(a)-F.row(b),dc=F.col(a)-F.col(b);
     if(df && Math.abs(df)<=3) r.push({t:'filas',j:id,ref,d:df});
     if(dc && Math.abs(dc)<=3) r.push({t:'columnas',j:id,ref,d:dc});
     for(const t of ['izq','der','pegado','noPegado']) {const x={t,j:id,ref};if(F.evaluar(x,pos))r.push(x);}
    }
    for(const z of Object.keys(F.ZONAS)){const x={t:'zona',j:id,z};r.push(F.evaluar(x,pos)?x:{...x,t:'noZona'});}
    return shuffle(r);
   };
   const pools=Object.fromEntries(libres.map(id=>[id,pool(id)])), reglas=Object.fromEntries(ids.map(id=>[id,libres.includes(id)?[pools[id].pop()]:[]]));
   const raw={reglasVersion:2,tamano:N,tipo,fijo:fijos[0],fijos,rivales,contacto,jugadores:ids.map(id=>({id,texto:'',declaracion:reglas[id]}))};
   const preparar=()=>F.preparar(JSON.parse(JSON.stringify(raw)),PL);
   let c=preparar();
   for(let k=0;k<4 && F.soluciones(c,null,2).length!==1;k++) {
    const id=pick(libres.filter(id=>reglas[id].length<2));if(id===undefined)break;
    reglas[id].push(pools[id].pop());c=preparar();
   }
   if(F.soluciones(c,null,2).length!==1 || !F.deducir(c).resuelto)continue;
   // Remove unnecessary atoms, then require all remaining witness cards to matter.
   for(const id of libres)for(const r of [...reglas[id]])if(reglas[id].length>1) {
    reglas[id].splice(reglas[id].indexOf(r),1);
    if(F.soluciones(preparar(),null,2).length!==1)reglas[id].push(r);
   }
   c=preparar();const calidad=F.analizar(c);if(calidad.problemas.length)continue;
   const utiles=rivales.every(r=>{
    const sin=JSON.parse(JSON.stringify(raw));sin.rivales=sin.rivales.filter(x=>x.id!==r.id);
    sin.jugadores.forEach(p=>p.declaracion=p.declaracion.filter(x=>x.ref!==r.id));
    return F.soluciones(F.preparar(sin,PL),null,2).length>1;
   });
   if(!utiles)continue;
   if(opciones.rivalMovil) {
    const r=raw.rivales[0],verdadera=F.cell(r.casilla);
    const otras=shuffle(libresCampo.filter(i=>i!==verdadera&&i!==segundo));let encontrada=false;
    delete r.casilla;
    for(const otra of otras){r.posibles=[F.coord(verdadera),F.coord(otra)];const p=preparar();if(F.soluciones(p,null,2).length===1&&F.deducir(p).resuelto&&!F.analizar(p).problemas.length){encontrada=true;break;}}
    if(!encontrada)continue;
    r.texto='La foto me sitúa en '+r.posibles.join(' o ')+'. Cruza las declaraciones para decidir.';
    c=preparar();
   }
   const final=F.analizar(preparar());
   const {firma}=require('./calidad');const huella=firma(preparar(),final.solucion);
   if(opciones.excluidas?.has(huella))continue;
   for(const p of raw.jugadores) {
    const fijo=fijos.find(f=>f.id===p.id);
    p.texto=fijo?'La imagen confirma mi posición en '+fijo.casilla+'.':p.declaracion.map(r=>{const t=F.textoRestriccion(c,r);return /^(estaba|no estaba)/.test(t)?t:'estaba '+t;}).join('; además, ')+'.';
   }
   raw.familiaLogica='busqueda-'+semilla+'-'+intento;
   raw.generacion={semilla,intento,revisionEditorial:'pendiente',rivalesUtiles:true,firma:huella};
   return {caso:raw,calidad:final,firma:huella};
  }
  throw Error('No se encontró un candidato de calidad en '+max+' intentos; no se escribe un caso de relleno.');
 }
 return {crear};
}
module.exports={generador};
if(require.main===module) {
 const cantidad=Number(process.argv[2]||7),seed=Number(process.argv[3]||24680),dest=process.argv[4]||'candidatos-rivales.json',N=Number(process.argv[5]||6);
 if(!Number.isInteger(cantidad)||cantidad<1||cantidad>100||!Number.isInteger(seed)||seed<1||seed>=2147483647)throw Error('Cantidad 1–100 y semilla 1–2147483646.');
 const G=generador(seed),casos=[];
 for(let k=0;k<cantidad;k++){const r=G.crear(N);casos.push(r);console.error('Candidato '+(k+1)+' verificado, intento '+r.caso.generacion.intento);}
 fs.writeFileSync(dest,JSON.stringify({revisionEditorial:'pendiente',casos},null,2));
}
