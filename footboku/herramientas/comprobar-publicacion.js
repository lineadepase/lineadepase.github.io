// Confirma los archivos reales de producción frente al catálogo del checkout.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),F=require('../motor.js');
const base='https://lineadepase.com/footboku/';
(async()=>{
 const load=async file=>{const r=await fetch(base+file+'?comprobacion='+Date.now(),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(file+': HTTP '+r.status);return r.text();};
 const html=await load('index.html');if(!html.includes('juego.js')||!html.includes('id="board"'))throw Error('La página pública no contiene el juego de investigación');
 const hash=s=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n').trimEnd()).digest('hex');
 for(const file of ['motor.js','casos.js','juego.js'])if(hash(await load(file))!==hash(fs.readFileSync(path.join(__dirname,'..',file),'utf8')))throw Error(file+' público no coincide con lo verificado');
 console.log('Producción verificada: juego y catálogo coinciden; fecha Madrid '+F.hoyISO()+'.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
