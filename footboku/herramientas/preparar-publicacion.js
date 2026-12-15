/* Construye una candidata pública en otra carpeta. No publica ni escribe en Git. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dest=path.resolve(process.argv[2]||path.join(root,'..','candidata-web','footboku'));
if(dest===root||dest.startsWith(root+path.sep))throw Error('La candidata debe quedar fuera de las fuentes de prueba.');
execFileSync(process.execPath,[path.join(__dirname,'verificar-calidad.js')],{cwd:root,stdio:'inherit'});
fs.cpSync(root,dest,{recursive:true,filter:f=>!['edicion-candidata.json','estado-reserva.json','__pycache__'].includes(path.basename(f))});
function adaptar(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())adaptar(f);else if(/\.(?:js|py|html|css|md|json|webmanifest)$/.test(f)){let s=fs.readFileSync(f,'utf8').replaceAll('footboku-v4-','footboku-v4-');fs.writeFileSync(f,s);}}}
adaptar(dest);
const file=path.join(dest,'index.html');let html=fs.readFileSync(file,'utf8').replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow">').replace(/<p class="prototype-notice">[\s\S]*?<\/p>/,'').replace('Tu progreso, copias y prueba con jugadores','Tu progreso y copias').replace('Registrar días de visita para esta prueba, solo en este navegador','Registrar días de visita, solo en este navegador').replace('Descargar informe local de prueba','Descargar estadísticas y valoraciones');
fs.writeFileSync(file,html);const m=path.join(dest,'manifest.webmanifest'),manifest=JSON.parse(fs.readFileSync(m,'utf8'));manifest.name='Footboku · Línea de Pase';fs.writeFileSync(m,JSON.stringify(manifest,null,2));
const ver=path.join(dest,'version.json'),version=JSON.parse(fs.readFileSync(ver,'utf8'));version.version=version.version.replace(/-prueba$/,'');version.canal='candidata-publicacion';version.catalogoSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(dest,'casos.js'))).digest('hex');fs.writeFileSync(ver,JSON.stringify(version,null,2));
console.log('Candidata preparada sin publicar: '+dest);
