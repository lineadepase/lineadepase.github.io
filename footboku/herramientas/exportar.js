// Exporta casos preparados y sus pruebas para el cuaderno y otras herramientas.
// node herramientas/exportar.js libro.json
const fs = require('fs'), path = require('path'), vm = require('vm'), F = require('../motor.js');
const ctx = { window: {} };
for (const f of ['plantilla.js','casos.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const casos = ctx.window.FOOTBOKU_CASOS.map(raw => {
 const errores = F.validarEstructura(raw); if (errores.length) throw Error(errores.join('; '));
 const caso = F.preparar(JSON.parse(JSON.stringify(raw)), ctx.window.FOOTBOKU_PLANTILLA), calidad = F.analizar(caso);
 if (calidad.problemas.length) throw Error('#'+caso.numero+': '+calidad.problemas.join('; '));
 return { caso, calidad, deduccion: F.deducir(caso) };
});
fs.writeFileSync(process.argv[2] || 'libro.json', JSON.stringify({ equipo:ctx.window.FOOTBOKU_PLANTILLA.equipo, casos },null,2));
