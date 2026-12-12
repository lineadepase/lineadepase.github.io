// Busca casos candidatos que cumplan los criterios de calidad.
// Uso: node herramientas/generar.js [intentos] [semilla] [zona] [miente]
//   zona: casillas separadas por comas (por defecto C5,D5)
//   miente: escribe "miente" para un caso en el que el responsable miente
// Los dorsales son genéricos (1, 2, 4, 6, 7, 9): después elige de la plantilla quién va en cada casilla.
const F = require('../motor.js');
const intentos = Number(process.argv[2] || 20000);
let seed = Number(process.argv[3] || Date.now() % 100000);
const contacto = (process.argv[4] || 'C5,D5').split(',');
const mentiroso = process.argv[5] === 'miente';
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const plantilla = [1, 2, 4, 6, 7, 9].map(id => ({ id, nombre: 'J' + id }));

// Todas las restricciones posibles de un jugador, separadas en verdaderas y falsas
function posibles(j, pos, ids) {
  const out = [];
  for (const z of Object.keys(F.ZONAS)) out.push({ t: 'zona', j, z }, { t: 'noZona', j, z });
  for (const ref of ids) if (ref !== j) {
    for (const d of [-2, -1, 1, 2]) out.push({ t: 'filas', j, ref, d }, { t: 'columnas', j, ref, d });
    out.push({ t: 'izq', j, ref }, { t: 'der', j, ref }, { t: 'pegado', j, ref }, { t: 'noPegado', j, ref });
  }
  return { ciertas: out.filter(r => F.evaluar(r, pos)), falsas: out.filter(r => !F.evaluar(r, pos)) };
}

let encontrados = 0;
for (let k = 0; k < intentos && encontrados < 8; k++) {
  const filas = shuffle([0, 1, 2, 3, 4, 5]), cols = shuffle([0, 1, 2, 3, 4, 5]);
  const pos = {}; plantilla.forEach((p, i) => pos[p.id] = filas[i] * 6 + cols[i]);
  const enZona = plantilla.filter(p => contacto.map(F.cell).includes(pos[p.id]));
  if (enZona.length !== 1) continue;
  const resp = enZona[0].id;
  const fijo = pick(plantilla.filter(p => p.id !== resp));
  const ids = plantilla.map(p => p.id), libres = plantilla.filter(p => p !== fijo);
  const pool = {};
  libres.forEach(p => { const x = posibles(p.id, pos, ids); pool[p.id] = shuffle(mentiroso && p.id === resp ? x.falsas : x.ciertas); });
  const decl = {}; plantilla.forEach(p => decl[p.id] = []);
  const montar = () => F.preparar({ contacto, mentiroso, fijo: { id: fijo.id, casilla: F.coord(pos[fijo.id]) },
    jugadores: plantilla.map(p => ({ ...p, declaracion: decl[p.id] })) });
  libres.forEach(p => decl[p.id].push(pool[p.id].pop()));
  let c = montar(), guard = 0;
  // Con mentiroso, el responsable da una sola afirmación falsa
  while (F.soluciones(c, null, 2).length > 1 && guard++ < 12) {
    const p = pick(libres.filter(q => decl[q.id].length < 2 && !(mentiroso && q.id === resp))); if (!p) break;
    decl[p.id].push(pool[p.id].pop()); c = montar();
  }
  if (F.soluciones(c, null, 2).length !== 1) continue;
  for (const p of shuffle(libres)) for (const r of [...decl[p.id]]) {
    if (decl[p.id].length < 2) continue;
    decl[p.id] = decl[p.id].filter(x => x !== r); c = montar();
    if (F.soluciones(c, null, 2).length !== 1) { decl[p.id].push(r); c = montar(); }
  }
  const inf = F.analizar(c);
  if (inf.problemas.length || inf.declaracionesParaCulpable < inf.totalDeclaraciones - 1) continue;
  encontrados++;
  console.log(`\n=== candidato · zona ${contacto.join(',')} · ${inf.dificultad} (${inf.rondas} rondas) · responsable ${resp}${mentiroso ? ' (miente)' : ''} · fijo ${fijo.id} en ${F.coord(pos[fijo.id])} ===`);
  for (const p of plantilla) console.log(`${p.id} @${F.coord(pos[p.id])}: ` +
    (decl[p.id].map(r => F.textoRestriccion(c, r)).join(' y ') || 'FIJO') + '  ' + JSON.stringify(decl[p.id]));
}
console.log('\nencontrados', encontrados);
