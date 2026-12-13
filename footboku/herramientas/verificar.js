// Verifica todos los casos de casos.js antes de publicarlos.
// Uso: node herramientas/verificar.js   (sale con código 1 si algún caso falla)
const fs = require('fs'), path = require('path'), vm = require('vm');
const Base = require('../motor.js'); const F = Base;
const ctx = { window: {} };
for (const f of ['plantilla.js', 'casos.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
const plantilla = ctx.window.FOOTBOKU_PLANTILLA, casos = ctx.window.FOOTBOKU_CASOS;
let fallos = 0; const anticipo = [];
const fechas = new Set(), numeros = new Set(), culpas = {};
for (const bruto of casos) {
  const F=Base.para(bruto.tamano || 6);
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
  const nom = id => F.nombre(c,id);
  if (fechas.has(c.fecha)) inf.problemas.push('Fecha repetida');
  if (numeros.has(c.numero)) inf.problemas.push('Número repetido');
  fechas.add(c.fecha); numeros.add(c.numero);
  if (!c.jugadores.every(p => p.texto)) inf.problemas.push('Falta el texto de alguna declaración');
  if (JSON.stringify(c).includes('[?')) inf.problemas.push('Hay un {dorsal} en los textos que no corresponde a ningún jugador del caso');
  if (c.ids.length !== F.N) inf.problemas.push('Cantidad de jugadores incompatible con tablero');
  console.log(`\n#${c.numero} · ${c.fecha} · ${F.TIPOS[c.tipo]?.etiqueta}${c.mentiroso ? ' · MENTIROSO' : ''} · ${c.titulo}`);
  if (inf.unica) {
    console.log('  Solución: ' + c.jugadores.map(p => `${p.id} ${p.nombre} ${F.coord(inf.solucion[p.id])}`).join(' · '));
    console.log(`  Responsable: ${nom(inf.culpable)} · necesita ${inf.declaracionesParaCulpable} de ${inf.totalDeclaraciones} declaraciones · dificultad ${inf.dificultad}`);
    console.log(`  Orden de deducción: ${inf.ordenDeduccion.map(nom).join(' → ')} · ${inf.rondas} rondas · ${inf.metodo}`);
    culpas[nom(inf.culpable)] = (culpas[nom(inf.culpable)] || 0) + 1;
    // Acusación anticipada: en qué punto del razonamiento se sabe ya quién fue
    const d = F.deducir(c), m = d.momentoResponsable, T = d.rondasTotales;
    if (Number.isInteger(m) && T > 0) {
      const pct = Math.round(m / T * 100); anticipo.push(pct);
      console.log(`  Acusación anticipada: el culpable se conoce en la ronda ${m} de ${T} (${pct} % del razonamiento)`);
      if (pct <= 25) console.log('  ⚠ El culpable se descubre muy pronto: señal temprana del motor; calibrar con jugadores');
      if (pct === 100) console.log('  ⚠ El culpable solo se conoce al final: la acusación anticipada no ofrece anticipo en este recorrido del motor');
    } else console.log('  ⚠ No se pudo medir cuándo se conoce al culpable');
  }
  if (inf.problemas.length) { fallos++; inf.problemas.forEach(p => console.log('  ✗ ' + p)); }
  else console.log('  ✓ Lógica verificada' + (bruto.generacion?.revisionEditorial === 'pendiente' ? ' · revisión editorial pendiente' : ''));
}
if (anticipo.length) { const t = [anticipo.filter(x => x <= 25).length, anticipo.filter(x => x > 25 && x < 100).length, anticipo.filter(x => x === 100).length]; console.log(`\nAcusación anticipada: ${t[0]} casos demasiado pronto (≤25 %) · ${t[1]} en rango intermedio del motor · ${t[2]} solo al final`); }
// Calendario: avisa de días sin caso
const orden = [...fechas].filter(F.fechaValida).sort(), huecos = [];
if (orden.length) for (let d = orden[0]; d <= orden.at(-1); d = F.siguienteFecha(d)) if (!fechas.has(d)) huecos.push(d);
if (!orden.length || huecos.length) fallos++;
console.log(`\nCalendario: del ${orden[0]} al ${orden.at(-1)}` + (huecos.length ? ` · ⚠ días sin caso: ${huecos.join(', ')}` : ' · sin huecos'));
console.log('Reparto de culpas: ' + Object.entries(culpas).sort((a, b) => b[1] - a[1]).map(([n, k]) => `${n} ${k}`).join(' · '));
console.log(`${casos.length - fallos} de ${casos.length} casos correctos`);
process.exit(fallos ? 1 : 0);
