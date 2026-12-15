/* Mantiene la huella del catálogo cuando las herramientas lo sustituyen. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function actualizar(root){const file=path.join(root,'version.json');if(!fs.existsSync(file))return;const v=JSON.parse(fs.readFileSync(file,'utf8'));v.catalogoSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'casos.js'))).digest('hex');fs.writeFileSync(file+'.tmp',JSON.stringify(v,null,2));fs.renameSync(file+'.tmp',file);}
module.exports={actualizar};
