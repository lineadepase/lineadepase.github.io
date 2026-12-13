// Confirma los archivos reales de producción frente al catálogo del checkout.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),F=require('../motor.js');
const base=(process.env.FOOTBOKU_BASE_URL||'https://lineadepase.com/footboku/').replace(/\/?$/,'/');
(async()=>{
 const load=async file=>{const r=await fetch(base+file+'?comprobacion='+Date.now(),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(30000)});if(!r.ok){const e=Error(file+': HTTP '+r.status);e.status=r.status;throw e;}return r.text();};
 const html=await load('index.html');if(!html.includes('juego.js')||!html.includes('id="board"'))throw Error('La página pública no contiene el juego de investigación');
 const hash=s=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n').trimEnd()).digest('hex');
 const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
 const archivos=[...new Set(['index.html','estilos.css','motor.js','casos.js','juego.js','plantilla.js','temporada.js','historia.js','semana.js','perfil.js','preferencias.js','sw.js','manifest.webmanifest','version.json',...scripts])];
 const remotos=[];
 // Limita conexiones simultáneas también en servidores de prueba pequeños.
 for(let k=0;k<archivos.length;k+=4)remotos.push(...await Promise.all(archivos.slice(k,k+4).map(f=>f==='index.html'?html:load(f))));
 for(let k=0;k<archivos.length;k++)if(hash(remotos[k])!==hash(fs.readFileSync(path.join(__dirname,'..',archivos[k]),'utf8')))throw Error(archivos[k]+' público no coincide con lo verificado');
 console.log('Producción verificada: juego y catálogo coinciden; fecha Madrid '+F.hoyISO()+'.');
})().catch(async e=>{
 // El dominio rechaza las IP de algunos ejecutores de GitHub con HTTP 403.
 // En ese caso solo se admite la evidencia de despliegue de Pages, sin fingir
 // que se haya abierto el juego desde ese ejecutor. Un 404 o hash distinto falla.
 if(e.status===403 && process.argv.includes('--ci') && process.env.GITHUB_ACTIONS==='true' && process.env.GH_TOKEN){
  try{
   const repo=process.env.GITHUB_REPOSITORY,head=require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
   const r=await fetch(`https://api.github.com/repos/${repo}/pages/builds/latest`,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'}});
   if(!r.ok)throw Error('No se puede confirmar el despliegue de Pages: HTTP '+r.status);
   const build=await r.json();if(build.status!=='built'||build.commit!==head)throw Error('Pages aún no ha publicado el commit verificado');
   console.log('Pages confirma construido el commit '+head+'.');
   console.warn('::warning::El dominio devuelve 403 al ejecutor de GitHub. Se ha confirmado el despliegue por API; el acceso al juego desde este ejecutor no está verificado.');return;
  }catch(error){console.error(error.message);process.exitCode=1;return;}
 }
 console.error(e.message);process.exitCode=1;
});
