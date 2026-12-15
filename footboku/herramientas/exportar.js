// Exporta casos preparados y sus pruebas para el cuaderno y otras herramientas.
// node herramientas/exportar.js libro.json
const fs = require('fs'), path = require('path'), vm = require('vm'), Base = require('../motor.js');
const ctx = { window: {} };
for (const f of ['plantilla.js','casos.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const casos = ctx.window.FOOTBOKU_CASOS.map(raw => {
 const F=Base.para(raw.tamano || 6);
 const errores = F.validarEstructura(raw); if (errores.length) throw Error(errores.join('; '));
 const caso = F.preparar(JSON.parse(JSON.stringify(raw)), ctx.window.FOOTBOKU_PLANTILLA), calidad = F.analizar(caso);
 if (calidad.problemas.length) throw Error('#'+caso.numero+': '+calidad.problemas.join('; '));
 // Dos pistas para el cuaderno: por dónde empezar y un paso intermedio (sin revelar al responsable)
 const inicio = {...caso.posicionesFijas}, sol = calidad.solucion, orden = calidad.ordenDeduccion.filter(id => !Object.hasOwn(inicio,id) && id !== calidad.culpable);
 const primero = orden[0], nom = id => F.nombre(caso,id);
 const pistas = [caso.pistaInicial || F.ayuda(caso, inicio, 0).texto,
   primero === undefined ? 'Repasa qué declaración da una fila o una casilla exacta.' : `${nom(primero)} estaba en ${F.coord(sol[primero])}. Coloca esa camiseta y vuelve a leer qué declaraciones la mencionan.`];
 return { caso, calidad, deduccion: F.deducir(caso), pistas };
});
fs.writeFileSync(process.argv[2] || 'libro.json', JSON.stringify({ equipo:ctx.window.FOOTBOKU_PLANTILLA.equipo, casos },null,2));
