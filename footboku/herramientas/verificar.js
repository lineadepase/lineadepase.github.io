// Verifica todos los casos de casos.js antes de publicarlos.
// Uso: node herramientas/verificar.js   (sale con código 1 si algún caso falla)
const fs = require('fs'), path = require('path'), vm = require('vm');
const F = require('../motor.js');
const ctx = { window: {} };
for (const f of ['plantilla.js', 'casos.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
const plantilla = ctx.window.FOOTBOKU_PLANTILLA, casos = ctx.window.FOOTBOKU_CASOS;
let fallos = 0;
const fechas = new Set(), numeros = new Set(), culpas = {};
for (const bruto of casos) {
  const estructura = F.validarEstructura(bruto);
  if (estructura.length) { fallos++; console.log('✗ Caso inválido: ' + estructura.join('; ')); continue; }
  const problemas = [];
  if (!F.fechaValida(bruto.fecha)) problemas.push('Fecha ISO inválida');
  if (!Number.isInteger(bruto.numero) || bruto.numero < 1) problemas.push('Número de caso inválido');
  for (const p of bruto.jugadores) if (!plantilla.jugadores.some(f => f.dorsal === p.id)) problemas.push(`El dorsal ${p.id} no está en la plantilla`);
  if (!F.TIPOS[bruto.tipo]) problemas.push('Tipo desconocido: ' + bruto.tipo);
  const c = F.preparar(JSON.parse(JSON.stringify(bruto)), plantilla);
  const inf = F.analizar(c);
  inf.problemas.unshift(...problemas);
  const nom = id => c.jugadores.find(p => p.id === id).nombre;
  if (fechas.has(c.fecha)) inf.problemas.push('Fecha repetida');
  if (numeros.has(c.numero)) inf.problemas.push('Número repetido');
  fechas.add(c.fecha); numeros.add(c.numero);
  if (!c.jugadores.every(p => p.texto)) inf.problemas.push('Falta el texto de alguna declaración');
  if (JSON.stringify(c).includes('[?')) inf.problemas.push('Hay un {dorsal} en los textos que no corresponde a ningún jugador del caso');
  if (c.ids.length !== 6) inf.problemas.push('El caso debe tener 6 jugadores');
  console.log(`\n#${c.numero} · ${c.fecha} · ${F.TIPOS[c.tipo]?.etiqueta}${c.mentiroso ? ' · MENTIROSO' : ''} · ${c.titulo}`);
  if (inf.unica) {
    console.log('  Solución: ' + c.jugadores.map(p => `${p.id} ${p.nombre} ${F.coord(inf.solucion[p.id])}`).join(' · '));
    console.log(`  Responsable: ${nom(inf.culpable)} · necesita ${inf.declaracionesParaCulpable} de ${inf.totalDeclaraciones} declaraciones · dificultad ${inf.dificultad}`);
    console.log(`  Orden de deducción: ${inf.ordenDeduccion.map(nom).join(' → ')} · ${inf.rondas} rondas · ${inf.metodo}`);
    culpas[nom(inf.culpable)] = (culpas[nom(inf.culpable)] || 0) + 1;
  }
  if (inf.problemas.length) { fallos++; inf.problemas.forEach(p => console.log('  ✗ ' + p)); }
  else console.log('  ✓ Lógica verificada' + (bruto.generacion?.revisionEditorial === 'pendiente' ? ' · revisión editorial pendiente' : ''));
}
// Calendario: avisa de días sin caso
const orden = [...fechas].filter(F.fechaValida).sort(), huecos = [];
if (orden.length) for (let d = orden[0]; d <= orden.at(-1); d = F.siguienteFecha(d)) if (!fechas.has(d)) huecos.push(d);
if (!orden.length || huecos.length) fallos++;
console.log(`\nCalendario: del ${orden[0]} al ${orden.at(-1)}` + (huecos.length ? ` · ⚠ días sin caso: ${huecos.join(', ')}` : ' · sin huecos'));
console.log('Reparto de culpas: ' + Object.entries(culpas).sort((a, b) => b[1] - a[1]).map(([n, k]) => `${n} ${k}`).join(' · '));
console.log(`${casos.length - fallos} de ${casos.length} casos correctos`);
process.exit(fallos ? 1 : 0);
