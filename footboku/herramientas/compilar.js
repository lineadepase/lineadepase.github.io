/* HTML autónomo reproducible, sin paquetes. No publica ni modifica fuentes.
   node herramientas/compilar.js ../Footboku-0.4.1-prueba.html */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),dest=path.resolve(process.argv[2]||path.join(root,'..','Footboku-0.4.1-prueba.html'));
if(dest===path.join(root,'index.html'))throw Error('La compilación no puede sobrescribir index.html.');
execFileSync(process.execPath,[path.join(__dirname,'verificar-calidad.js')],{cwd:root,stdio:'inherit'});
const leer=f=>{const p=path.resolve(root,f);if(!p.startsWith(path.resolve(root)+path.sep))throw Error('Recurso fuera del proyecto');return fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');};
let html=leer('index.html');html=html.replace('<link rel="stylesheet" href="estilos.css">','<style>\n'+leer('estilos.css')+'\n</style>');
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+leer(f).replace(/<\/script/gi,'<\\/script')+'\n</script>');
html=html.replace(/<link rel="(?:canonical|manifest|apple-touch-icon)"[^>]*>/g,'').replace('href="icono.svg"','href="data:image/svg+xml;base64,'+Buffer.from(leer('icono.svg')).toString('base64')+'"');
if(/<script src=/.test(html)||/<link rel="stylesheet"/.test(html))throw Error('Queda un recurso de ejecución sin incorporar.');
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);console.log('HTML autónomo: '+dest+' · '+Buffer.byteLength(html)+' bytes');
