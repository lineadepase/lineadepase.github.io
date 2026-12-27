/* Footboku · interfaz del juego */
(() => {
'use strict';
const Base = window.Footboku; let F = Base; const PL = window.FOOTBOKU_PLANTILLA, $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hoyISO = F.hoyISO;
const hoy = hoyISO();
const fechaCorta = f => f.split('-').reverse().slice(0, 2).join('/');
const todos = [...window.FOOTBOKU_CASOS].sort((a, b) => a.fecha.localeCompare(b.fecha));
const publicados = todos.filter(c => c.fecha <= hoy);
const disponibles = publicados;
if (!disponibles.length) { $('app').innerHTML = '<p class="status">Todavía no hay casos publicados. Vuelve el ' + esc(todos[0]?.fecha || 'próximo día de juego') + ' (hora de Madrid).</p>'; return; }
const pedido = Number(new URLSearchParams(location.search).get('caso'));
const engine = c => Base.para(c.tamano || 6);
const prep = c => engine(c).preparar(JSON.parse(JSON.stringify(c)), PL);
const caso = prep(disponibles.find(c => c.numero === pedido) || disponibles[disponibles.length - 1]);
F = engine(caso); const N = F.N, actores = caso.entidades, fijos = caso.posicionesFijas, esFijo = id => Object.hasOwn(fijos,id), idDe = F.clave;
const esDelDia = caso.fecha === hoy;
if(!/^[a-f0-9]{64}$/.test(caso.revision||'')){
 const aviso=document.createElement('p'),recargar=document.createElement('button');aviso.className='status';aviso.textContent='No se ha podido cargar el caso completo. Recarga la página para volver a intentarlo.';recargar.type='button';recargar.textContent='Recargar el juego';recargar.onclick=()=>location.reload();$('app').replaceChildren(aviso,recargar);return;
}

const sol = F.soluciones(caso, null, 2);
if (sol.length !== 1) { $('app').innerHTML = '<div class="error">Este caso no tiene una solución única. Revísalo con el verificador antes de publicarlo.</div>'; return; }
const solucion = sol[0], culpable = F.culpableDe(caso, solucion);
const ded = F.deducir(caso);
// La acusación anticipada no exige un mínimo de camisetas.
// ----- Temporada y giro del día -----
const T = window.FOOTBOKU_TEMPORADA || { objetivo: 5, giros: {}, arcos: [] };
const diaSemana = f => new Date(f + 'T12:00:00Z').getUTCDay();
const dia = diaSemana(caso.fecha), giro = T.giros[dia] || { nombre: '', icono: '', texto: '' };
const GIRO = { sinPistas: false, sobres: false, sinBorrador: false, doble: false, derbi: false };
const lunesDe = f => F.siguienteFecha(f, -((diaSemana(f) + 6) % 7));
function arcoDe(f) {
  if (!T.arcos.length) return null;
  const semanas = Math.round((Date.parse(lunesDe(f)) - Date.parse('2026-12-07')) / 6048e5);
  return T.arcos[((semanas % T.arcos.length) + T.arcos.length) % T.arcos.length];
}
// El reloj es opcional todos los días.
const esDomingo = new Date(caso.fecha + 'T12:00:00Z').getUTCDay() === 0;
// Reto de un amigo: ?reto=faltan.segundos.pistas.amarilla
const reto = (() => {
  const m = /^(\d)\.(\d{1,5})\.(\d{1,2})\.([01])$/.exec(new URLSearchParams(location.search).get('reto') || '');
  return m ? { anticipada: +m[1], segundos: +m[2], pistas: +m[3], amarilla: m[4] === '1' } : null;
})();

const dificultad = caso.dificultad || F.analizar(caso).dificultad;
const jug = id => actores.find(p => p.id === idDe(id));
const libres = actores.filter(p => !esFijo(p.id));
const fijo = jug(caso.fijo.id);
const zonaTxt = caso.contacto.length > 1 ? caso.contacto.slice(0, -1).join(', ') + ' o ' + caso.contacto.at(-1) : caso.contacto[0];

// ----- Almacenamiento y estadísticas -----
const STATS = 'footboku-v4-estadisticas-v1';
const compatibleRegistro=(r,c=caso)=>r&&typeof r==='object'&&!Array.isArray(r)&&(r.revision!==undefined?r.revision===c.revision:c.compatibilidad040?.revision===c.revision);
function resultadosValidos(registros) {
 const out={};if(!registros||typeof registros!=='object'||Array.isArray(registros))return out;
 for(const [n,r]of Object.entries(registros)){const c=todos.find(c=>String(c.numero)===n);if(c&&compatibleRegistro(r,c)&&r.fecha===c.fecha&&['segundos','pistas','fallos'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0))out[n]={...r,revision:c.revision};}
 return out;
}

let storage = true;
const memoria=new Map();let actualizacionExterna=false;
function leer(k,d){if(!storage&&memoria.has(k))return memoria.get(k);try{return JSON.parse(localStorage.getItem(k)||'null')??d;}catch{storage=false;return memoria.get(k)??d;}}
function escribir(k,v){
 if(k===STATS){const remoto=leer(k,{resueltos:{}});if(remoto?.resueltos&&typeof remoto.resueltos==='object'){remoto.resueltos=resultadosValidos(remoto.resueltos);
  const nuestros=v.resueltos[caso.numero],primero=remoto.resueltos[caso.numero];v={...v,resueltos:{...v.resueltos,...remoto.resueltos}};
  if(nuestros&&primero)v.resueltos[caso.numero]={...primero,prensa:nuestros.prensa??primero.prensa};stats.resueltos=v.resueltos;
 }}
 memoria.set(k,JSON.parse(JSON.stringify(v)));let guardado=true;try{localStorage.setItem(k,JSON.stringify(v));}catch{storage=false;guardado=false;}
 window.dispatchEvent(new CustomEvent('footboku:registro',{detail:{clave:k,valor:v,guardado}}));
}
const rawStats = leer(STATS, null);
const stats = { resueltos: {} };
if (rawStats && typeof rawStats.resueltos === 'object' && rawStats.resueltos && !Array.isArray(rawStats.resueltos)) {
  for (const [n, r] of Object.entries(rawStats.resueltos)) {
    const c = todos.find(c => String(c.numero) === n);
    if (c && compatibleRegistro(r,c) && r.fecha === c.fecha && [r.segundos, r.pistas, r.fallos].every(x => Number.isInteger(x) && x >= 0))
      stats.resueltos[n] = { revision:c.revision,fecha: c.fecha, mismoDia: r.mismoDia === true, segundos: r.segundos, pistas: r.pistas, fallos: r.fallos, solucion: r.solucion === true, anticipada: Number.isInteger(r.anticipada) && r.anticipada > 0 && r.anticipada < 6 ? r.anticipada : 0, amarilla: r.amarilla === true, var: typeof r.var === 'boolean' ? r.var : null, prensa: [0, 1, 2].includes(r.prensa) ? r.prensa : null, reto: ['gana', 'pierde', 'empata'].includes(r.reto) ? r.reto : null, doble: r.doble === true, roja: r.roja === true, sobres: Number.isInteger(r.sobres) ? r.sobres : null };
  }
}
if (rawStats && F.fechaValida(rawStats.ultimaSancion)) stats.ultimaSancion = rawStats.ultimaSancion;
function racha() {
  const porFecha = {}; for (const r of Object.values(stats.resueltos)) if (r.mismoDia) porFecha[r.fecha] = true;
  let d = hoyISO(); if (!porFecha[d]) d = F.siguienteFecha(d, -1);
  let n = 0; while (porFecha[d]) { n++; d = F.siguienteFecha(d, -1); } return n;
}

const sancionado = false;
// ----- Estado de la partida -----
const key = 'footboku-v4-caso-' + caso.numero;
const intentoKey = key + '-intento';
function leerIntento() {
  const ac = leer(intentoKey, null);
  if (!compatibleRegistro(ac) || !caso.ids.includes(ac.id) || !Number.isInteger(ac.casilla) || ac.casilla < 0 || ac.casilla >= N*N || !Number.isInteger(ac.faltan) || ac.faltan < 0 || ac.faltan > libres.length || typeof ac.anticipada !== 'boolean') return null;
  const correcta = ac.correcta === true && ac.id === culpable && ac.casilla === solucion[culpable];
  return { ...ac, correcta, fallos: Number.isInteger(ac.fallos) && ac.fallos >= 0 ? ac.fallos : correcta ? 0 : 1 };
}
const blank = () => ({ revision:caso.revision, positions: { ...fijos }, notes: {}, descartados: [], mostrarTiempo: false, started: false, candidato: null, prueba: null, hintLevel: 0, selected: libres[0].id, pencil: false, hints: 0, checked: [], accusing: false, acusacion: null, early: false, revelados: [], abiertas: [], won: false, solutionSeen: false, fallos: 0, segundos: 0, cursor: 0 });
let state = blank(), history = [];
const saved = leer(key, null);
if (compatibleRegistro(saved) && saved.positions && typeof saved.positions === 'object' && !Array.isArray(saved.positions) && saved.positions[fijo.id] === caso.fijoIdx && Object.entries(saved.positions).every(([id,i])=>jug(idDe(id))&&Number.isInteger(i)&&F.dominio(caso,idDe(id)).includes(i))) {
  state.positions = { ...saved.positions };
  if (libres.some(p => p.id === saved.selected)) state.selected = saved.selected;
  for (const k of ['hints', 'fallos', 'segundos']) if (Number.isInteger(saved[k]) && saved[k] >= 0) state[k] = saved[k];
  for (const k of ['pencil', 'solutionSeen']) state[k] = saved[k] === true;
  state.hintLevel = [0, 1, 2].includes(saved.hintLevel) ? saved.hintLevel : 0;
  state.cursor = Number.isInteger(saved.cursor) && saved.cursor >= 0 && saved.cursor < N*N ? saved.cursor : 0;
  state.checked = Array.isArray(saved.checked) ? saved.checked.filter(id => caso.activos.includes(id)) : [];
  if (saved.notes && typeof saved.notes === 'object') for (const id of caso.activos) if (Array.isArray(saved.notes[id])) state.notes[id] = [...new Set(saved.notes[id].filter(i => Number.isInteger(i) && i >= 0 && i < N*N))];
  const cells = Object.values(state.positions);
  if(Object.entries(fijos).some(([id,i])=>state.positions[id]!==i) || Object.entries(state.positions).some(([id,i],k,a)=>a.some(([otro,j],l)=>l>k && !F.compatibles(caso,id,i,otro,j)))) state=blank();
  state.descartados = Array.isArray(saved.descartados) ? saved.descartados.filter(id => libres.some(p => p.id === id)) : [];
  state.mostrarTiempo = saved.mostrarTiempo === true;state.started=saved.started===true || Object.keys(saved.positions).length>Object.keys(fijos).length;
  if (Array.isArray(saved.abiertas)) state.abiertas = saved.abiertas.filter(id => caso.activos.includes(id));
  state.acusacion = leerIntento();
  const completa = caso.activos.every(id => state.positions[id] === solucion[id]);
  if(saved.cierre&&caso.ids.includes(saved.cierre.id)&&F.validarAcusacion(caso,state.positions,saved.cierre.id,saved.cierre.casilla))state.cierre={id:saved.cierre.id,casilla:saved.cierre.casilla};
  state.won = saved.won === true && (completa || !!state.cierre || (!!state.acusacion?.correcta && F.validarAcusacion(caso, state.positions, state.acusacion.id, state.acusacion.casilla)));
  if (state.won && Array.isArray(saved.revelados)) state.revelados = saved.revelados.filter(id => caso.activos.includes(id));
}
state.acusacion = leerIntento();
state.fallos = Math.max(state.fallos, state.acusacion?.fallos || 0);
const has = id => Object.hasOwn(state.positions, id);
const save = () => {if(actualizacionExterna)return;escribir(key,state);$('storage-note').hidden=storage;window.dispatchEvent(new CustomEvent('footboku:guardado',{detail:{ganado:state.won}}));};
window.addEventListener('storage',e=>{if([key,intentoKey].includes(e.key)){actualizacionExterna=true;$('sync-note').hidden=false;}});
window.addEventListener('footboku:restaurando',()=>{actualizacionExterna=true;});
$('sync-reload').onclick=()=>location.reload();
const say = t => { $('status').textContent = t; };
const snapshot = () => { state.started=true;history.push(JSON.stringify(state)); if (history.length > 60) history.shift(); };
const conflictsFor = (id,i) => Object.entries(state.positions).find(([o,c])=>idDe(o)!==id && !F.compatibles(caso,id,i,o,c));
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Cronómetro: solo con la pestaña visible y la partida empezada
let tick = performance.now(), fraction = 0, lastDay = hoy;
function reloj() {
  const now = performance.now(), elapsed = Math.min(5, (now - tick) / 1000); tick = now;
  if (!state.won && !document.querySelector('dialog[open]') && document.visibilityState === 'visible' && state.started) {
    fraction += elapsed; const seconds = Math.floor(fraction); fraction -= seconds; state.segundos += seconds;
    if (seconds && state.segundos % 5 === 0) save();
  }
  const day = hoyISO();
  if (day !== lastDay) {
    lastDay = day; $('day-notice').hidden = false;
    const enlace=document.createElement('a');enlace.href=location.protocol==='file:'?location.pathname.split('/').pop()+'?reloj=real':'./';enlace.textContent='Consultar el caso del día';
    $('day-notice').replaceChildren(document.createTextNode('Ha cambiado el día en Madrid. Tu partida sigue aquí. '),enlace);
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {});
  }
}
setInterval(() => { reloj(); if (state.mostrarTiempo && !state.won) $('clock').textContent = mmss(state.segundos); }, 1000);
document.addEventListener('visibilitychange', () => { tick = performance.now(); save(); reloj(); });
window.addEventListener('pagehide', save);

function violations() {
  const out = [], entries = Object.entries(state.positions);
  for (let a = 0; a < entries.length; a++) for (let b = a + 1; b < entries.length; b++)
    if (!F.compatibles(caso,entries[a][0],entries[a][1],entries[b][0],entries[b][1])) out.push('Hay dos jugadores compartiendo fila o columna.');
  if (caso.ids.filter(id => caso.contactoIdx.includes(state.positions[id])).length > 1) out.push(`Solo uno de los nuestros puede estar en la ${caso.zona.zona.toLowerCase()}.`);
  if (caso.mentiroso) {
    // Con mentiroso no se puede señalar una declaración concreta hasta tener la escena completa
    if (!out.length && Object.keys(state.positions).length === caso.activos.length && !F.valida(caso, state.positions))
      out.push('La escena no encaja. Recuerda: solo miente quien acaba en la zona clave; todos los demás dicen la verdad.');
    return [...new Set(out)];
  }
  // Mensaje genérico: no se dice qué declaración falla, para no premiar el ensayo y error
  if (caso.restricciones.some(r => F.evaluar(r, state.positions) === false)) out.push('Algo no encaja con lo que dicen los jugadores. Repasa las declaraciones de los ya colocados.');
  return [...new Set(out)];
}

// ----- Pintado fijo -----
$('team-name').textContent = PL.equipo; $('tutorial-team').textContent = PL.equipo; $('season').textContent = PL.temporada;
$('case-number').textContent = `CASO #${caso.numero} · ${fechaCorta(caso.fecha)}`;
$('kicker').textContent = (esDelDia ? 'Caso del día' : 'Archivo') + ` · #${caso.numero} · ${caso.zona.etiqueta}`;
$('difficulty').title = 'Dificultad orientativa: necesita calibración con jugadores'; $('difficulty').textContent = dificultad; $('difficulty').classList.add(dificultad);
$('title').textContent = caso.titulo;
$('lead').textContent = caso.relato || caso.entradilla;
$('case-facts').textContent = caso.hechos || caso.entradilla;
$('club-story').textContent = window.FOOTBOKU_HISTORIA.prologo;
$('story-hook').textContent = (caso.relato || caso.entradilla).match(/.*?[.!?](?:\s|$)/)?.[0] || caso.relato || caso.entradilla;
document.documentElement.style.setProperty('--n',N);
document.querySelector('.coordinate-top').innerHTML = 'ABCDEFGH'.slice(0,N).split('').map(x=>'<span>'+x+'</span>').join('');
document.querySelector('.coordinate-side').innerHTML = Array.from({length:N},(_,k)=>'<span>'+(k+1)+'</span>').join('');
$('board').setAttribute('aria-label',`Campo de ${N} filas y ${N} columnas. Flechas para moverte.`);
$('board-size').textContent = `${N}×${N} · ${libres.length} fichas por deducir`;
const ultimo = todos.filter(c=>c.numero!==caso.numero && c.fecha<caso.fecha && stats.resueltos[c.numero]?.prensa!==null && stats.resueltos[c.numero]?.prensa!==undefined).at(-1);
if(ultimo) { $('story-callback').hidden=false; $('story-callback').textContent=['El delegado recuerda que defendiste a un compañero ante la prensa. Hoy ha dejado el rotulador bueno sobre tu mesa.','Desde tu última rueda de prensa, el banquillo tiene un cojín con tu nombre. El míster aún no ha explicado para quién es.','El jardinero ha leído tus declaraciones sobre el césped. Hoy te saluda desde muy lejos.'][stats.resueltos[ultimo.numero].prensa]; }

if (caso.partido) $('match').innerHTML = `<span><b>${esc(PL.corto)}</b> vs. <b>${esc(caso.partido.rival)}</b></span><span>Minuto ${esc(caso.partido.minuto)}′</span><span>Marcador tras el gol: ${esc(caso.partido.marcador)}</span>`;
if (!caso.mentiroso) $('mission').textContent='Encuentra al responsable. Todas las pistas son verdaderas.';
if (caso.mentiroso) { $('liar').hidden = false; $('mission').innerHTML = '<strong>Reconstruye la escena y descubre quién tuvo la culpa del gol en contra.</strong>'; }
if (!esDelDia && !pedido) { $('day-notice').hidden = false; $('day-notice').textContent = 'Hoy no hay un caso nuevo publicado. Puedes jugar este caso del archivo.'; }
document.title = `${caso.titulo} · Caso #${caso.numero} · Footboku`;
$('instructions').textContent = 'Elige camiseta → lee su pista → toca el campo. Las fichas con candado son datos confirmados.';
$('contact-rule').innerHTML = `<strong>${esc(caso.zona.zona)}: ${zonaTxt}</strong> (casillas ámbar). Solo uno de los nuestros estará allí, y ese es el responsable.` + (caso.rivales.length ? ' Las fichas rojas son rivales: no reservan filas ni columnas.' : '');
$('legend').innerHTML = `<span class="amber">${esc(caso.zona.zona)}: ${zonaTxt}</span>` + Object.entries(fijos).map(([id,i])=>`<button type="button" class="photo-ref secondary" data-id="${id}">${esc(jug(id).nombre)} · ${F.coord(i)} · fijo</button>`).join('') + caso.rivales.filter(r=>!esFijo(r.id)).map(r=>`<span class="red">${esc(r.nombre)}: ${(r.posibles||[r.casilla]).join(' / ')}</span>`).join('');
$('legend').querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=fijos[b.dataset.id];cells[i].focus();say(jug(b.dataset.id).nombre+': foto confirmada en '+F.coord(i)+'.');});


const cells = [], chips = new Map();
function choose(id) {
  state.early = false; state.accusing = false;
  if (esFijo(id)) { say(`${jug(id).nombre} es un dato confirmado en ${F.coord(fijos[id])}.`); return; }
  state.started=true;state.selected = id; state.hintLevel = 0; state.pencil = false; render(); save(); say('Has elegido a ' + jug(id).nombre + '. Lee su declaración y toca una casilla.');
}
for (const p of actores) {
  const isFixed = esFijo(p.id);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'player' + (isFixed ? ' fixed' : '') + (p.rival ? ' rival-player' : '');
  b.setAttribute('aria-label', `Elegir a ${p.nombre}, dorsal ${p.id}`);
  b.innerHTML = `<span class="number">${p.id}</span><span><span class="name">${esc(p.nombre)}</span><small></small></span>`;
  b.addEventListener('click', () => choose(p.id)); $('players').append(b); chips.set(p.id, b);
  const li = document.createElement('li'); li.className = 'witness'; li.dataset.id = p.id;
  li.innerHTML = `<label><input type="checkbox"><span><strong>${p.id} · ${esc(p.nombre)}</strong><span class="tag">${esc(isFixed ? 'Dato inicial · ' + p.rol : p.rol)}</span><q>${esc(p.texto || (isFixed ? 'Imagen confirmada: '+F.coord(fijos[p.id])+'.' : 'Usa las declaraciones que se refieren a este rival.'))}</q></span></label>`;
  const cb = li.querySelector('input'); cb.checked = state.checked.includes(p.id); cb.setAttribute('aria-label', 'Marcar como utilizada la declaración de ' + p.nombre);
  cb.addEventListener('change', () => { state.checked = cb.checked ? [...new Set([...state.checked, p.id])] : state.checked.filter(n => n !== p.id); save(); });
  $('witnesses').append(li);
  const mini = document.createElement('li'); mini.dataset.id = p.id;
  mini.addEventListener('click', () => { if (GIRO.sobres && !abierta(p.id)) abrirSobre(p.id); else choose(p.id); }); $('mini-clues').append(mini);
  const s = document.createElement('button'); s.type = 'button'; s.textContent = `${p.id} · ${p.nombre}`;
  if (!p.rival) { s.addEventListener('click', () => accuse(p.id)); $('accuse-choices').append(s); }
}
const boardRows=Array.from({length:N},(_,r)=>{const el=document.createElement('div');el.className='board-row';el.setAttribute('role','row');$('board').append(el);return el;});
$('board').setAttribute('aria-rowcount',N);$('board').setAttribute('aria-colcount',N);
for (let i = 0; i < N*N; i++) {
  const cell = document.createElement('button'); cell.type = 'button'; cell.setAttribute('role', 'gridcell');
  cell.addEventListener('click', () => { state.cursor = i; clickCell(i); });
  cell.addEventListener('keydown', e => moverCursor(e, i));
  cell.setAttribute('aria-rowindex',F.row(i)+1);cell.setAttribute('aria-colindex',F.col(i)+1);cells.push(cell);boardRows[F.row(i)].append(cell);
}
// Teclado: flechas para moverse por el campo (roving tabindex)
function moverCursor(e, i) {
  const d = { ArrowUp: -N, ArrowDown: N, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if(e.key==='Home'||e.key==='End') {
    e.preventDefault();const j=e.ctrlKey?(e.key==='Home'?0:N*N-1):F.row(i)*N+(e.key==='Home'?0:N-1);state.cursor=j;cells.forEach((c,k)=>c.tabIndex=k===j?0:-1);cells[j].focus();return;
  }
  if (d === undefined) return;
  e.preventDefault();
  let j = i + d;
  if ((e.key === 'ArrowLeft' && F.col(i) === 0) || (e.key === 'ArrowRight' && F.col(i) === N-1) || j < 0 || j >= N*N) j = i;
  state.cursor = j; cells.forEach((c, k) => c.tabIndex = k === j ? 0 : -1); cells[j].focus();
}

let activeClueKey=null;
function render() {
  const sel = jug(state.selected);
  for (const p of actores) { const b = chips.get(p.id); b.classList.toggle('selected', p.id === state.selected); b.setAttribute('aria-pressed', String(p.id === state.selected)); b.querySelector('small').textContent = has(p.id) ? F.coord(state.positions[p.id]) + (esFijo(p.id) ? ' · fijo' : ' · colocado') : 'por colocar'; }
  const clueKey=String(sel.id)+':'+abierta(sel.id);
  if(activeClueKey!==clueKey) {
  activeClueKey=clueKey;
  $('active-clue').innerHTML = `<p class="kicker">${sel.id} · ${esc(sel.nombre)}${sel.mote ? ' «' + esc(sel.mote) + '»' : ''} · ${esc(sel.rol)}</p>` + (abierta(sel.id) ? `<p>«${esc(sel.texto || 'Cruza las declaraciones que mencionan a este rival.')}»</p>` : `<p><button type="button" class="secondary" id="open-envelope">✉️ Abrir su sobre</button></p>`);
  $('open-envelope')?.addEventListener('click', () => abrirSobre(sel.id));
  if(sel.comentario) $('active-clue').insertAdjacentHTML('beforeend',`<small class="flavor">Fuera del acta: «${esc(sel.comentario)}»</small>`);
  const refs=[...new Set((sel.declaracion||[]).map(r=>r.ref).filter(id=>id!==undefined))];
  if(refs.length) $('active-clue').insertAdjacentHTML('beforeend','<div class="clue-references" aria-label="Personas mencionadas">'+refs.map(id=>`<span>${esc(jug(id).nombre)}${esFijo(id)?' · foto en '+F.coord(fijos[id]):' · sin foto confirmada'}</span>`).join('')+'</div>');
  }
  for (const p of actores) {
    const m = document.querySelector(`#mini-clues li[data-id="${p.id}"]`);
    if (m) m.innerHTML = `<b>${p.id} ${esc(p.nombre)}</b> ` + (abierta(p.id) ? `«${esc(p.texto || (esFijo(p.id) ? 'Imagen confirmada: '+F.coord(fijos[p.id])+'.' : 'Usa las declaraciones que se refieren a este rival.'))}»` : '<span class="sealed">✉️ sobre cerrado · toca para abrir</span>');
    const w = document.querySelector(`#witnesses li[data-id="${p.id}"] q`); if(w) w.textContent=abierta(p.id)?p.texto || ('Foto confirmada: '+F.coord(fijos[p.id])):'✉️ Sobre cerrado';
  }
  const references = new Set((sel.declaracion || []).map(r => r.ref).filter(id => id !== undefined));
  for (const p of actores) chips.get(p.id).classList.toggle('reference', references.has(p.id));
  document.querySelectorAll('#mini-clues li').forEach(el => { const id = idDe(el.dataset.id); el.classList.toggle('reference', references.has(id)); el.classList.toggle('current', id === sel.id); });
  document.querySelectorAll('.witness').forEach((el, i) => el.classList.toggle('reference', references.has(actores[i].id) || actores[i].id === sel.id));
  const notes = Array.isArray(state.notes[state.selected]) ? state.notes[state.selected] : [];
  cells.forEach((cell, i) => {
    const rival = caso.reglasVersion===2 ? null : caso.rivales.find(r=>r.idx===i), occ = actores.find(p => state.positions[p.id] === i), blocked = conflictsFor(state.selected, i), contact = caso.contactoIdx.includes(i);
    cell.className = 'cell' + (contact ? ' contact' : '') + (occ ? ' occupied' : '') + (occ?.id === state.selected ? ' selected-cell' : '') + (blocked && !occ ? ' auto-blocked' : '') + (occ && references.has(occ.id) ? ' reference' : '');
    cell.tabIndex = i === state.cursor ? 0 : -1;cell.setAttribute('aria-selected',String(occ?.id===state.selected));
    cell.innerHTML = `<span class="coord" aria-hidden="true">${F.coord(i)}</span>`;
    if (rival) cell.insertAdjacentHTML('beforeend', `<span class="rival" aria-hidden="true">${esc(rival.dorsal || 'R')}</span>`);
    if (occ) cell.insertAdjacentHTML('beforeend', `<span class="jersey${esFijo(occ.id) ? '' : ' user'}${occ.rival ? ' red-shirt' : ''}${state.revelados.includes(occ.id) ? ' revealed' : ''}" style="--k:${state.revelados.indexOf(occ.id)}" aria-hidden="true">${occ.id}</span>` + (esFijo(occ.id) ? '<span class="lock" aria-hidden="true">FIJO</span>' : ''));
    else if (notes.includes(i)) cell.insertAdjacentHTML('beforeend', '<span class="x" aria-hidden="true">×</span>');
    cell.setAttribute('aria-label', `${F.coord(i)}: ${occ ? occ.id + ' ' + occ.nombre : 'vacía'}${contact ? ', ' + caso.zona.zona.toLowerCase() : ''}${rival ? ', rival: ' + rival.nombre : ''}${notes.includes(i) ? ', descartada para ' + sel.nombre : ''}${blocked && !occ ? ', fila o columna ocupada' : ''}`);
  });
  for (const p of actores) chips.get(p.id).classList.toggle('discarded', state.descartados.includes(p.id));
  $('discard').textContent = state.descartados.includes(state.selected) ? 'Recuperar sospechoso' : 'Descartar sospechoso';
  $('discard').disabled = state.won || !!sel.rival;
  $('timer-toggle').textContent = state.mostrarTiempo ? 'Ocultar tiempo' : 'Ver tiempo';
  $('clock').hidden = !state.mostrarTiempo; $('clock').textContent = mmss(state.segundos);
  $('pencil').setAttribute('aria-pressed' , String(state.pencil)); $('pencil').textContent = state.pencil ? 'Marcar X: sí' : 'Marcar X';
  $('undo').disabled = GIRO.sinBorrador || !history.length || state.won; $('pencil').disabled = GIRO.sinBorrador || state.won; $('remove').disabled = !has(state.selected) || state.won; $('hint').disabled = GIRO.sinPistas || state.won;
  $('counter').textContent = `${libres.filter(p=>has(p.id)).length} de ${libres.length} camisetas colocadas · ${state.hints} ${state.hints === 1 ? 'pista usada' : 'pistas usadas'}`;
  const panelAbierto = (state.accusing || state.early) && !state.won;
  $('accusation').hidden = !panelAbierto; $('win').hidden = !state.won;
  $('accusation-kicker').textContent = 'Acusa y demuestra';
  $('accusation-title').textContent = '¿Quién fue y en qué casilla estaba?';
  $('accusation-cancel').hidden = false;
  $('early').hidden = caso.mentiroso || state.won || !!state.acusacion || panelAbierto;
  $('early').disabled = false; $('early').textContent = 'Acusa y demuestra';
  if (!$('proof-cell').children.length) {
    $('proof-cell').innerHTML = caso.contactoIdx.map(i => `<button type="button" data-cell="${i}" aria-pressed="false">${F.coord(i)}</button>`).join('');
    $('proof-cell').querySelectorAll('button').forEach(b => b.onclick = () => { state.prueba = Number(b.dataset.cell); render(); });
  }
  $('proof-cell').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(state.prueba === Number(b.dataset.cell))));
  $('accuse-choices').querySelectorAll('button').forEach((b,k) => b.setAttribute('aria-pressed',String(caso.jugadores[k].id === state.candidato)));
  $('proof-summary').textContent = state.candidato === null ? 'Elige al sospechoso y su casilla. No hay un mínimo de camisetas que rellenar.' : `${jug(state.candidato).nombre}${state.prueba === null ? ': falta elegir la casilla.' : ' en ' + F.coord(state.prueba) + '.'}`;
  $('proof-confirm').disabled = state.candidato === null || state.prueba === null;
  $('proof-warning').textContent = state.accusing ? 'Comprueba tu acusación. Puedes seguir revisando la reconstrucción.' : 'Un intento anticipado por caso. Si falla, puedes completar el campo y cerrar el caso. No hay sanción para mañana.';
  $('card').hidden = !((state.acusacion && !state.acusacion.correcta) || sancionado) || state.won;
  if (state.won) renderWin();
  $('streak-top').textContent = racha();
  renderArchive(); renderRanking();
}

function clickCell(i) {
  if ((state.early || state.accusing) && state.candidato !== null) { if(!caso.contactoIdx.includes(i)){say('Elige una casilla ámbar para demostrar la acusación.');return;}state.prueba=i;render();return; }
  const confirmado=Object.entries(fijos).find(([,v])=>v===i); if(confirmado) { say(`${jug(confirmado[0]).nombre}: posición confirmada.`); return; }
  if (state.won) { say('El caso ya está resuelto. Puedes revisar la solución o volver mañana.'); return; }
  if(!F.dominio(caso,state.selected).includes(i)) { say('La foto descarta esa casilla. Este rival solo puede estar en '+caso.dominiosIniciales[state.selected].map(F.coord).join(' o ')+'.'); return; }
  const occ = actores.find(p => state.positions[p.id] === i);
  if (occ && occ.id !== state.selected) { choose(occ.id); return; }
  if (state.pencil) {
    snapshot(); const n = Array.isArray(state.notes[state.selected]) ? state.notes[state.selected] : [];
    state.notes[state.selected] = n.includes(i) ? n.filter(x => x !== i) : [...n, i]; render(); save(); say('Descarte actualizado para ' + jug(state.selected).nombre + '.'); return;
  }
  const conflict = conflictsFor(state.selected, i);
  if (conflict) { const o = jug(idDe(conflict[0])); say(`${F.coord(i)} no es compatible con ${o.nombre}. Los nuestros no repiten fila ni columna; nadie comparte casilla.`); return; }
  snapshot(); const id = state.selected; state.positions[id] = i; state.hintLevel = 0; state.accusing = false;
  const next = libres.find(p => !has(p.id)); if (next) state.selected = next.id; state.pencil = false; render(); save();
  cells[i].focus();
  say(`${jug(id).nombre} colocado en ${F.coord(i)}. ` + (next ? 'Ahora piensa dónde estaba ' + next.nombre + '.' : 'Ya están todos. Comprueba la reconstrucción.'));
}

function faltan() { return caso.activos.length - Object.keys(state.positions).length; }
function abrirAnticipada() {
  if (caso.mentiroso || state.won || state.acusacion) return;
  state.started=true;state.early = true; state.candidato = null; state.prueba = null;
  render(); save(); say('Elige al responsable y la casilla que demuestra tu acusación. Un intento anticipado; mañana empiezas sin sanciones.'); $('accusation').focus();
}
function ganar(msg) {
  reloj(); state.won = true; state.early = false; state.accusing = false; history = []; $('win').classList.remove('celebrate'); requestAnimationFrame(() => $('win').classList.add('celebrate'));
  if (!stats.resueltos[caso.numero]) {
    const ac = state.acusacion;
    stats.resueltos[caso.numero] = { revision:caso.revision,fecha: caso.fecha, mismoDia: esDelDia && hoyISO() === caso.fecha, segundos: state.segundos, pistas: state.hints, solucion: state.solutionSeen, fallos: state.fallos, anticipada: ac && ac.correcta ? ac.faltan : 0, amarilla: state.fallos > 0 };
    if (GIRO.doble && ac) { stats.resueltos[caso.numero].doble = true; stats.resueltos[caso.numero].roja = !ac.correcta; }
    if (GIRO.sobres) stats.resueltos[caso.numero].sobres = caso.ids.filter(abierta).length;
    if (sancionado) stats.ultimaSancion = hoyISO();
    if (reto) stats.resueltos[caso.numero].reto = compararReto(stats.resueltos[caso.numero]);
    escribir(STATS, stats);
  }
  rankingCache = null; // el caso de hoy ya cuenta en la clasificación
  save(); render(); say(msg); $('win').focus();
}
function accuse(id) {
  if (state.won || !(state.early || state.accusing)) return;
  state.candidato = id; state.prueba = null; render();
}
function confirmarAcusacion() {
  if(actualizacionExterna){say('Carga el progreso de la otra pestaña antes de confirmar.');return;}
  if (state.won || !(state.early || state.accusing) || state.candidato === null || state.prueba === null) return;
  const anticipada = state.early, n = faltan(), correcta = F.validarAcusacion(caso, state.positions, state.candidato, state.prueba);
  const ac = { revision:caso.revision,id: state.candidato, casilla: state.prueba, faltan: n, anticipada, correcta };
  // El intento se guarda aparte: Deshacer y Reiniciar no lo recuperan.
  // Un cierre completo correcto puede cerrar después un intento fallido.
  const anterior = leerIntento();
  if (anticipada && anterior) return;
  if (!anterior) escribir(intentoKey, { ...ac, fallos: correcta ? 0 : 1 });
  else if (!correcta) escribir(intentoKey, { ...anterior, fallos: (anterior.fallos || 0) + 1 });
  state.acusacion = leerIntento(); state.early = false; state.accusing = false;
  if (correcta) {
    state.cierre={id:state.candidato,casilla:state.prueba};
    ganar(n ? `Acusación demostrada con ${n} camisetas por colocar. El resto no se ha rellenado.` : 'Acusación demostrada. Caso cerrado.'); return;
  }
  state.fallos = Math.max(state.fallos + 1, state.acusacion?.fallos || 0); render(); save();
  $('card').textContent = anticipada ? 'La acusación no queda demostrada. Revisa las declaraciones y completa la reconstrucción. Tu intento queda registrado; mañana no hay sanción.' : 'La acusación no encaja. Revisa la escena y vuelve a comprobarla.';
  $('card').hidden = false;
  say('La acusación no queda demostrada con esta escena. No se ha movido ninguna camiseta.');
}
function revelarResto() {
  if (!state.won) return;
  state.revelados = caso.activos.filter(id => state.positions[id] === undefined);
  for (const id of caso.activos) state.positions[id] = solucion[id];
  render(); save(); say('Resto del campo revelado. Tu resultado original se conserva.');
}

// ----- Resultado y compartir -----
function resultado() {
  const ac = state.acusacion;
  const r = stats.resueltos[caso.numero] || { segundos: state.segundos, pistas: state.hints, solucion: state.solutionSeen, fallos: state.fallos, anticipada: ac && ac.correcta ? ac.faltan : 0, amarilla: state.fallos > 0 };
  const balones = r.solucion ? '📖' : r.anticipada ? '🎯' : (r.amarilla ? '🟨' : '') + (r.pistas === 0 && !r.fallos ? '⚽⚽⚽' : r.pistas <= 1 ? '⚽⚽' : '⚽');
  return { ...r, balones };
}
function caseURL() {const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('caso',caso.numero);if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname))u.searchParams.set('simular',hoy);return u.href;}
function shareText() {
  const r = resultado();
  const extra = [giro.icono && dia !== 1 ? giro.icono + ' ' + giro.nombre : '', r.roja ? '🟥 Roja directa' : '', r.sobres !== null && r.sobres !== undefined ? `✉️ ${r.sobres}/${caso.ids.length} sobres` : '', r.var === true ? '📺 VAR ✅' : r.var === false ? '📺 VAR ❌' : '', r.reto ? '⚔️ Reto ' + { gana: 'ganado', pierde: 'perdido', empata: 'empatado' }[r.reto] : ''].filter(Boolean).join(' · ');
  const url = location.protocol.startsWith('http') ? '\nEl caso: ' + caseURL() : '';
  const modo = r.anticipada ? `Cierre con ${r.anticipada} por colocar` : 'Reconstrucción completa';
  const titulo = caso.titulo.replace(/\.$/, '');
  return `Footboku #${caso.numero} · ${titulo}\n${caso.zona.etiqueta} · ${dificultad}\n${r.balones} ${modo} · ${r.pistas} ${r.pistas === 1 ? 'pista' : 'pistas'}${r.fallos ? ` · ❌ ${r.fallos}` : ''}${state.mostrarTiempo?' · '+mmss(r.segundos):''}${extra ? '\n' + extra : ''}${url}`;
}
function excusa() {
  const p = jug(culpable);
  return window.FootbokuFinales.excusa(caso, p);
}
function renderPendiente() {
  const siguiente = window.FootbokuFinales.pendiente(publicados, caso, hoyISO(), resultadosValidos(stats.resueltos));
  $('archive-next').hidden = !siguiente;
  const a = $('archive-next-link');
  if (!siguiente) { a.removeAttribute('href'); a.textContent = ''; return; }
  const u = new URL(caseURL()); u.searchParams.set('caso', siguiente.numero);
  a.href = u.href; a.textContent = `¿Otro caso? #${siguiente.numero} · ${siguiente.titulo}`;
}
function renderWin() {
  const p = jug(culpable);
  const r0 = resultado();
  $('win-kicker').textContent = r0.anticipada ? 'Acusación demostrada' : 'Caso resuelto';
  $('win-title').textContent = `Fue ${p.nombre}${p.mote ? ', «' + p.mote + '»' : ''}.`;
  $('win-text').textContent = `Tu acusación encaja: ${p.nombre} en ${F.coord(solucion[culpable])}.`;
  const ex = excusa(); $('excuse').hidden = !ex; $('excuse').innerHTML = ex ? `<b>${esc(p.nombre)}, tras el partido:</b> «${esc(ex)}»` : '';
  $('share-preview').textContent = shareText();
  const vals = Object.values(stats.resueltos);
  $('s-played').textContent = vals.length; $('s-streak').textContent = racha(); $('s-clean').textContent = vals.filter(v => !v.pistas && !v.solucion).length;
  $('s-olfato').textContent = vals.filter(v => v.anticipada).length;
  renderRepeticion(); renderVAR(); renderPrensa(); renderRetoFinal(); renderAdelanto(); renderTemporada(); renderPendiente();
  const siguiente = todos.find(c => c.fecha > hoyISO());
  $('next').textContent = siguiente ? `Próximo caso: ${fechaCorta(siguiente.fecha)}, a las 00:00 de Madrid.` : 'No hay más casos programados en esta edición.';
  window.dispatchEvent(new CustomEvent('footboku:resultado',{detail:{numero:caso.numero}}));
}
// Repetición tras ganar: el orden en que se podía deducir cada camiseta
function renderRepeticion() {
  const el = $('replay-steps'); if (!el || el.childElementCount) return;
  const vistos = new Set();
  ded.orden.forEach((id, k) => {
    const ronda = ded.rondas[k], p = jug(id), li = document.createElement('li');
    const clave = id === culpable;
    li.innerHTML = `<b>${id === fijo.id ? 'Dato inicial' : 'Paso ' + k}</b> · ${esc(p.nombre)} en ${F.coord(solucion[id])}` + (clave ? ' <span class="tag">RESPONSABLE</span>' : '');
    li.addEventListener('mouseenter', () => cells[solucion[id]].classList.add('reference'));
    li.addEventListener('mouseleave', () => cells[solucion[id]].classList.remove('reference'));
    el.append(li); vistos.add(id);
  });
  if (!caso.mentiroso && Number.isInteger(ded.momentoResponsable)) {
    const pendientes = ded.orden.filter((id, k) => ded.rondas[k] > ded.momentoResponsable).length;
    $('replay-note').textContent = pendientes
      ? `En el recorrido del motor, ${jug(culpable).nombre} era el único candidato a ${zonaTxt} antes de fijar otras ${pendientes} posiciones. Este recorrido no mide cuánto has razonado tú.`
      : `El motor identifica a ${jug(culpable).nombre} al terminar su recorrido. Es una explicación automática, no una medida de dificultad humana.`;
  } else $('replay-note').textContent = 'Con un mentiroso hay que probar cada hipótesis: solo la del responsable no lleva a una contradicción.';
}
// ----- VAR: explica la acción conocida, no añade un miniquiz -----
function renderVAR() {
  const id = culpable, i = solucion[id], x = (F.col(i)+.5)*600/N, y = (F.row(i)+.5)*600/N;
  const q = $('var-box'); q.hidden = false;
  const finales = { propia: 'El desvío acaba en nuestra portería.', marca: 'El rematador quedó sin su marca.', perdida: 'La pérdida abrió el contraataque.', centro: 'El rival pudo centrar sin presión.', fuera: 'Su posición habilitó al delantero.', salida: 'La salida dejó un hueco a su espalda.' };
  $('var-q').textContent = `1. ${jug(id).nombre} estaba en ${F.coord(i)}, dentro de ${caso.zona.zona.toLowerCase()}.`;
  $('var-result').textContent = `2. ${finales[caso.tipo]} La flecha es un esquema de la acción, no una trayectoria medida.`;
  const rival = caso.rivales[0];
  const rx = rival ? (F.col(solucion[rival.id] ?? rival.idx)+.5)*600/N : x, ry = rival ? (F.row(solucion[rival.id] ?? rival.idx)+.5)*600/N : y;
  const ruta = caso.tipo === 'fuera' ? `M20 ${y}H580` : caso.tipo === 'salida' ? `M${x} ${y}L${x} ${Math.max(20,y-130)}` : caso.tipo === 'centro' ? `M${rx} ${ry}Q300 ${ry} 300 500` : caso.tipo === 'marca' ? `M${rx} ${ry}L300 590` : `M${x} ${y}Q300 ${Math.min(560,y+70)} 300 590`;
  const etiqueta = {propia:'Desvío',marca:'Marca perdida',perdida:'Pérdida',centro:'Centro sin presión',fuera:'Línea rota',salida:'Salida a destiempo'}[caso.tipo];
  $('var-opts').innerHTML = `<svg viewBox="0 0 600 660" role="img" aria-label="Esquema de la jugada: ${esc(jug(id).nombre)} en ${F.coord(i)}. La animación es ilustrativa."><rect x="5" y="5" width="590" height="590" fill="#17553c" stroke="#d7e8ba" stroke-width="3"/><path d="M5 300H595 M100 595V400H500V595 M100 5V200H500V5" fill="none" stroke="#d7e8ba" stroke-width="3"/><circle cx="300" cy="300" r="85" fill="none" stroke="#d7e8ba" stroke-width="3"/><rect x="260" y="596" width="80" height="20" fill="none" stroke="#17553c" stroke-width="3"/><circle cx="${x}" cy="${y}" r="45" fill="#f8df91"/><text x="${x}" y="${y+24}" text-anchor="middle" font-size="72" fill="#123d30">${id}</text><path d="${ruta}" stroke="#f8df91" stroke-width="10" fill="none" stroke-dasharray="12 10" class="replay-path"/><text x="300" y="650" text-anchor="middle" font-size="44" fill="#123d30">${esc(etiqueta)}</text></svg>`;
  // La casilla sí procede de la solución; la trayectoria solo ilustra el relato.
  $('reveal-rest').hidden = caso.activos.every(id => state.positions[id] === solucion[id]);
}
// ----- Rueda de prensa: el míster reacciona -----
const PRENSA = [
  ['🛡️ Defenderle', n => `«${n} ha dado la cara toda la temporada. Hoy la ha dado también al balón, pero en la dirección equivocada.»`],
  ['🪑 Al banquillo', n => `«El próximo partido, ${n} lo verá desde muy cerca. Del banquillo, digo.»`],
  ['🌱 Culpar al césped', n => `«Con este césped, hasta ${n} parece fuera de sitio. Y mira que lo estaba.»`]
];
function renderPrensa() {
  const r = stats.resueltos[caso.numero], box = $('press-box'); if (!r) { box.hidden = true; return; }
  box.hidden = false; const n = jug(culpable).nombre;
  $('press-opts').innerHTML = '';
  PRENSA.forEach(([txt, frase], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'secondary' + (r.prensa === i ? ' ok' : ''); b.textContent = txt;
    b.addEventListener('click', () => { r.prensa = i; escribir(STATS, stats); renderPrensa(); rankingCache = null; renderRanking(); });
    $('press-opts').append(b);
  });
  $('press-quote').textContent = r.prensa === null || r.prensa === undefined ? 'Los periodistas esperan. ¿Qué dice el míster?' : 'El míster: ' + PRENSA[r.prensa][1](n);
}
// ----- Reto entre amigos -----
function puntuacion(r) { return [r.amarilla ? 0 : 1, -r.pistas]; }
function compararReto(r) {
  const a = puntuacion(r), b = puntuacion(reto);
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 'gana' : 'pierde';
  return 'empata';
}
function describeReto(x) { return (x.anticipada ? `a falta de ${x.anticipada}` : 'con el campo completo') + `, ${x.pistas} ${x.pistas === 1 ? 'pista' : 'pistas'}, ${mmss(x.segundos)}` + (x.amarilla ? ', con amarilla' : ''); }
function renderRetoFinal() {
  const r = stats.resueltos[caso.numero];
  $('reto-final').hidden = !reto || !r;
  if (reto && r) $('reto-final').textContent = { gana: '⚔️ Reto ganado', pierde: '⚔️ Reto perdido', empata: '⚔️ Reto empatado' }[r.reto || compararReto(r)] + `. Tu rival: ${describeReto(reto)}.`;
}
// ----- Álbum de culpables -----
function renderAlbum() {
  const cuenta = Object.fromEntries((rankingCache || []).map(x => [x.f.dorsal, x.n]));
  const total = PL.jugadores.length, abiertos = PL.jugadores.filter(f => cuenta[f.dorsal]).length;
  $('album-count').textContent = `${abiertos} de ${total} cromos`;
  $('album').innerHTML = [...PL.jugadores].sort((a, b) => a.dorsal - b.dorsal).map(f => cuenta[f.dorsal]
    ? `<li class="cromo"><span class="dorsal">${f.dorsal}</span><b>${esc(f.apellido)}</b><small>«${esc(f.mote)}» · ${cuenta[f.dorsal]} ${cuenta[f.dorsal] === 1 ? 'gol regalado' : 'goles regalados'}</small></li>`
    : `<li class="cromo locked"><span class="dorsal">${f.dorsal}</span><b>?</b><small>Aún sin culpa</small></li>`).join('');
}
// ----- Sobres del miércoles -----
function abierta(id) { return !GIRO.sobres || state.won || id === fijo.id || state.abiertas.includes(id); }
function abrirSobre(id) {
  if (abierta(id)) return; state.abiertas.push(id); state.selected = id === fijo.id ? state.selected : id;
  render(); save(); say(`✉️ Sobre de ${jug(id).nombre} abierto (${state.abiertas.length} de ${libres.length}).`);
}
// ----- Temporada: objetivo semanal y desenlace del domingo -----
function progresoSemana(f) {
  const lunes = lunesDe(f), domingo = F.siguienteFecha(lunes, 6);
  return Object.values(stats.resueltos).filter(r => r.fecha >= lunes && r.fecha <= domingo).length;
}
function renderTemporada() {
  const arco = arcoDe(caso.fecha); if (!arco) return;
  const n = progresoSemana(caso.fecha), inicio = lunesDe(caso.fecha), fin = F.siguienteFecha(inicio,6), meta = Math.min(T.objetivo, todos.filter(c => c.fecha >= inicio && c.fecha <= fin).length), idx = (dia + 6) % 7;
  const barra = '▰'.repeat(Math.min(n, meta)) + '▱'.repeat(Math.max(0, meta - n));
  let html = `<p class="kicker">Esta semana · ${esc(arco.titulo)}</p><p class="headline">${esc(arco.dias[idx] || '')}</p>`
    + `<p class="detail"><b>${giro.icono} ${esc(giro.nombre)}.</b> ${esc(giro.texto)}</p>`
    + `<p class="detail">Objetivo de la semana: <b>${barra} ${Math.min(n, meta)}/${meta}</b> casos de este episodio · también cuentan los del archivo.</p>`;
  if (dia === 0 && stats.resueltos[caso.numero]) html += `<p class="banner">${n >= meta ? '🏆 ' + esc(arco.exito) : '😬 ' + esc(arco.fracaso)}</p>`;
  $('temporada').innerHTML = html; $('temporada').hidden = false;
}
// ----- Adelanto del caso de mañana con cuenta atrás -----
function segundosHastaMedianocheMadrid() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return 86400 - (+p.hour * 3600 + +p.minute * 60 + +p.second);
}
function renderAdelanto() {
  const sig = todos.find(c => c.fecha > hoyISO());
  if (!sig) { $('teaser').hidden = true; return; }
  const g = T.giros[diaSemana(sig.fecha)] || {}, arco = arcoDe(sig.fecha), titular = arco ? arco.dias[(diaSemana(sig.fecha) + 6) % 7] : '';
  $('teaser').hidden = false; $('next').hidden = true;
  $('teaser-title').textContent = `Mañana: «${sig.titulo.replace(/\.$/, '')}»`;
  $('teaser-text').textContent = [g.icono ? `${g.icono} ${g.nombre}.` : '', titular].filter(Boolean).join(' ');
  const tic = () => { const t = segundosHastaMedianocheMadrid(); $('teaser-clock').textContent = `Se abre en ${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  tic(); if (!renderAdelanto.timer) renderAdelanto.timer = setInterval(tic, 1000);
}
async function share() {
  const t = shareText();
  if (navigator.share) {
    try {
      const blob = await imagen(); const file = blob && new File([blob], `footboku-${caso.numero}.png`, { type: 'image/png' });
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ text: t, files: [file] });
      else await navigator.share({ text: t });
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  copy();
}
async function copy() {
  try { await navigator.clipboard.writeText(shareText()); say('Resultado copiado. Pégalo donde quieras.'); }
  catch (_) { say('No se ha podido copiar automáticamente. Selecciona el texto del recuadro.'); }
}
// Imagen 1080×1350 sin spoilers: el campo muestra solo la zona clave
function imagen() {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = resultado();
  g.fillStyle = '#f4efe4'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#123d30'; g.fillRect(0, 0, W, 150);
  g.fillStyle = '#f8df91'; g.font = '700 64px Georgia, serif'; g.fillText('Footboku', 60, 98);
  g.fillStyle = '#c9d8bf'; g.font = '600 28px ui-monospace, monospace'; g.textAlign = 'right'; g.fillText(`CASO #${caso.numero} · ${fechaCorta(caso.fecha)}`, W - 60, 92); g.textAlign = 'left';
  g.fillStyle = '#17553c'; g.font = '700 30px ui-monospace, monospace'; g.fillText(`${caso.zona.etiqueta.toUpperCase()} · ${dificultad.toUpperCase()}`, 60, 225);
  g.fillStyle='#18392f';let titleSize=64,lines=[];
  do {g.font=`800 ${titleSize}px system-ui,sans-serif`;lines=[''];for(const word of caso.titulo.split(/\s+/)){const last=lines.length-1,txt=(lines[last]+' '+word).trim();if(g.measureText(txt).width>W-120&&lines[last])lines.push(word);else lines[last]=txt;}if(lines.length<=2)break;titleSize-=2;}while(titleSize>=26);
  lines.slice(0,2).forEach((line,k)=>g.fillText(line,60,295+k*(titleSize+5)));
  const x0 = 240, y0 = 400, cw = 600/N, ch = 660/N;
  g.fillStyle = '#196047'; g.fillRect(x0 - 8, y0 - 8, cw * N + 16, ch * N + 16);
  for (let i = 0; i < N*N; i++) {
    const x = x0 + F.col(i) * cw, y = y0 + F.row(i) * ch;
    g.fillStyle = F.row(i) % 2 ? '#185a3e' : '#1d6b49'; g.fillRect(x, y, cw, ch);
    if (caso.contactoIdx.includes(i)) { g.fillStyle = '#f3ce61'; g.globalAlpha = .75; g.fillRect(x + 4, y + 4, cw - 8, ch - 8); g.globalAlpha = 1; }
    g.strokeStyle = '#d6efc555'; g.lineWidth = 2; g.strokeRect(x, y, cw, ch);
  }
  // El campo compartido conserva la identidad futbolística, sin camisetas resueltas.
  const cx=x0+cw*N/2,cy=y0+ch*N/2,fw=cw*N,fh=ch*N;
  g.strokeStyle='#e2edce';g.lineWidth=4;g.beginPath();g.moveTo(x0,cy);g.lineTo(x0+fw,cy);g.ellipse(cx,cy,cw,ch,0,0,Math.PI*2);g.stroke();
  for(const arriba of [true,false]){const by=arriba?y0:y0+fh-2*ch;g.strokeRect(x0+cw,by,fw-2*cw,2*ch);g.strokeRect(x0+2*cw,arriba?y0:y0+fh-ch*.65,fw-4*cw,ch*.65);g.beginPath();g.arc(cx,arriba?y0+1.5*ch:y0+fh-1.5*ch,4,0,Math.PI*2);g.stroke();g.strokeRect(cx-45,arriba?y0-17:y0+fh,90,17);}
  g.fillStyle='#f8df91';g.beginPath();g.arc(cx,cy,45,0,Math.PI*2);g.fill();g.fillStyle='#123d30';g.font='800 54px system-ui';g.textAlign='center';g.fillText('?',cx,cy+19);
  g.fillStyle = '#18392f'; g.font = '800 66px system-ui'; g.fillText(`${r.balones}  ${state.mostrarTiempo?mmss(r.segundos):'Caso resuelto'}`, W / 2, 1150);
  g.font = '500 36px system-ui'; g.fillStyle = '#516458'; g.fillText(`${r.pistas} ${r.pistas === 1 ? 'pista' : 'pistas'}${r.fallos ? ` · ${r.fallos} ${r.fallos === 1 ? 'fallo' : 'fallos'}` : ''} · ¿Sabrías quién fue?`, W / 2, 1215);
  g.font = '600 30px ui-monospace, monospace'; g.fillStyle = '#17553c'; g.fillText(location.protocol.startsWith('http') ? location.host + location.pathname + '?caso=' + caso.numero : 'Footboku', W / 2, 1290);
  return new Promise(res => cv.toBlob(res, 'image/png'));
}
async function descargarImagen() {
  const blob = await imagen(); if (!blob) { say('No se ha podido crear la imagen.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `footboku-${caso.numero}.png`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); say('Imagen descargada.');
}

// ----- Archivo y clasificación -----
function renderArchive() {
  $('archive').innerHTML = '';
  for (const c of [...disponibles].reverse()) {
    const li = document.createElement('li'), a = document.createElement(c.numero === caso.numero ? 'span' : 'a');
    a.textContent = `#${c.numero} · ${c.titulo}`; if (a.tagName === 'A') a.href = '?caso=' + c.numero + ((location.protocol==='file:' || ['localhost','127.0.0.1'].includes(location.hostname)) ? '&simular='+hoy : ''); else a.style.fontWeight = '700';
    const s = document.createElement('span'), r = stats.resueltos[c.numero];
    s.textContent = r ? (r.anticipada ? '🎯' + r.anticipada : r.amarilla ? '🟨 ✓' : '✓') + ' ' + mmss(r.segundos) : fechaCorta(c.fecha); if (r) s.className = 'ok';
    li.append(a, s); $('archive').append(li);
  }
}
// Solo cuentan los casos cerrados (de días anteriores) o los que el jugador ya ha resuelto: así no hay spoilers
let rankingCache = null;
function renderRanking() {
  if (!rankingCache) {
    const cuenta = {};
    for (const bruto of disponibles) {
      if (!stats.resueltos[bruto.numero]) continue;
      const c = bruto.numero === caso.numero ? caso : prep(bruto);
      const s = c === caso ? solucion : engine(c).soluciones(c, null, 1)[0]; if (!s) continue;
      const id = engine(c).culpableDe(c, s); cuenta[id] = (cuenta[id] || 0) + 1;
    }
    rankingCache = Object.entries(cuenta).map(([id, n]) => ({ f: PL.jugadores.find(p => p.dorsal === Number(id)), n })).filter(x => x.f).sort((a, b) => b.n - a.n || a.f.apellido.localeCompare(b.f.apellido));
  }
  const max = rankingCache[0]?.n || 1;
  $('ranking').innerHTML = rankingCache.length ? rankingCache.map((x, k) => `<li class="${x.n === max ? 'top' : ''}"><span class="dorsal">${x.f.dorsal}</span><span><b>${esc(x.f.apellido)}</b> <span class="detail">${esc(x.f.puesto)}</span><span class="bar"><i style="width:${Math.round(x.n / max * 100)}%"></i></span></span><span class="n">${x.n}</span></li>`).join('')
    : '<li class="empty">Aún no hay casos cerrados. Resuelve el de hoy para estrenar la clasificación.</li>';
  renderAlbum();
}
function renderSquad() { renderAlbum();

  $('squad').innerHTML = [...PL.jugadores].sort((a, b) => a.dorsal - b.dorsal).map(p => `<li><b>${p.dorsal} · ${esc(p.apellido)}</b> «${esc(p.mote)}» · ${esc(p.puesto)}<span>${esc(p.rasgo)}</span></li>`).join('');
}

// Pistas: primero por dónde empezar; después, posiciones en el orden de deducción (el responsable, el último)
function hint() {
  if (state.won || GIRO.sinPistas) return;
  const ayuda = F.ayuda(caso, state.positions, state.hintLevel);
  state.started=true;state.hints++; state.hintLevel = Math.min(state.hintLevel + 1, 2);
  render(); save(); say('Pista: ' + ayuda.texto);
  for (const id of ayuda.referencias || []) chips.get(id)?.classList.add('reference');
}

// ----- Eventos -----
$('pencil').addEventListener('click', () => { if (GIRO.sinBorrador) return; state.started=true;state.pencil = !state.pencil; render(); save(); say(state.pencil ? 'Toca casillas para marcar o quitar una X para el jugador elegido.' : 'Modo colocar camiseta.'); });
$('remove').addEventListener('click', () => { if (!has(state.selected) || state.won) return; snapshot(); delete state.positions[state.selected]; state.accusing = false; render(); save(); say('Camiseta retirada.'); });
$('undo').addEventListener('click', () => { if (GIRO.sinBorrador || !history.length || state.won) return; const keep = { acusacion: leerIntento(), hints: state.hints, solutionSeen: state.solutionSeen, segundos: state.segundos, fallos: state.fallos, won: state.won }; state = { ...JSON.parse(history.pop()), ...keep }; state.accusing = false; render(); save(); say('Último cambio deshecho.'); });
$('hint').addEventListener('click', hint);
$('early').addEventListener('click', abrirAnticipada);
$('proof-confirm').addEventListener('click', confirmarAcusacion);
$('reveal-rest').addEventListener('click', revelarResto);
$('discard').addEventListener('click', () => { if (state.won) return; const id = state.selected; state.descartados = state.descartados.includes(id) ? state.descartados.filter(x => x !== id) : [...state.descartados,id]; render(); save(); say('Descarte manual actualizado. No comprueba si el jugador es inocente.'); });
$('timer-toggle').addEventListener('click', () => { state.mostrarTiempo = !state.mostrarTiempo; render(); save(); });
$('accusation-cancel').addEventListener('click', () => { state.early = false; state.accusing = false; render(); save(); say('Acusación guardada para más tarde.'); });
$('check').addEventListener('click', () => {
  if (state.won) return;
  const v = violations(); if (v.length) { say(v[0]); return; }
  const faltan = caso.activos.length - Object.keys(state.positions).length;
  if (faltan) { say(caso.mentiroso ? `Faltan ${faltan} camisetas. Con un mentiroso, la escena solo se puede comprobar completa.` : `Lo colocado no contradice ninguna declaración. Faltan ${faltan} camisetas.`); return; }
  state.accusing = true; state.early = false; state.candidato = null; state.prueba = null; save(); render(); say('La reconstrucción encaja. Confirma responsable y casilla.'); $('accusation').focus();
});
$('challenge').addEventListener('click',async()=>{
  const r=resultado(),u=new URL(caseURL());u.searchParams.set('reto',[r.anticipada||0,state.mostrarTiempo?r.segundos:0,r.pistas,r.amarilla?1:0].join('.'));
  const texto='¿Resuelves Footboku #'+caso.numero+'? Comparamos ayudas y errores.\n'+u.href;
  $('challenge-link').value=u.href;$('challenge-output').hidden=false;
  if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)){say('Este enlace sirve para probar el reto en este entorno local. Al publicar la edición generará su enlace público.');return;}
  try{await navigator.clipboard.writeText(texto);say('Reto copiado, sin responsable ni casilla.');}catch{say('Puedes copiar el enlace de reto del recuadro.');}
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&(state.early||state.accusing)){$('accusation-cancel').click();return;}
 if(e.ctrlKey&&e.key.toLowerCase()==='z'&&document.activeElement?.closest('#board,#players')){e.preventDefault();if(!$('undo').disabled)$('undo').click();}
});
$('share').addEventListener('click', share); $('copy').addEventListener('click', copy); $('image').addEventListener('click', descargarImagen);
$('reset').addEventListener('click', () => { $('reset-confirm').hidden = false; });
$('reset-no').addEventListener('click', () => { $('reset-confirm').hidden = true; });
$('reset-yes').addEventListener('click', () => { const seen=state.solutionSeen,previo={hints:state.hints,segundos:state.segundos,started:state.started};state=blank();if(!stats.resueltos[caso.numero])Object.assign(state,previo); state.acusacion = leerIntento(); state.fallos = state.acusacion?.fallos || 0; state.solutionSeen = seen; history = []; $('reset-confirm').hidden = true; document.querySelectorAll('.witness input').forEach(i => i.checked = false); render(); save(); say(stats.resueltos[caso.numero] ? 'Repetición iniciada. Se conserva el resultado de tu primera partida.' : 'Tablero reiniciado. Las ayudas, el tiempo y el intento confirmado se conservan.'); });
$('solution').addEventListener('toggle', () => {
  if (!$('solution').open) return;
  if (!state.solutionSeen) { state.solutionSeen = true; save(); }
  if ($('solution-content').childElementCount) return;
  const filas = actores.map(p => `<tr><td>${p.id} · ${esc(p.nombre)}</td><td>${F.coord(solucion[p.id])}${p.id === culpable ? ' · responsable' : ''}</td></tr>`).join('');
  $('solution-content').innerHTML = `<p><strong>${esc(jug(culpable).nombre)}, el ${culpable}, fue el responsable: ${esc(caso.zona.accion)}.</strong></p><table><thead><tr><th>Jugador</th><th>Posición</th></tr></thead><tbody>${filas}</tbody></table>` + (caso.razonamiento ? '<ol>' + caso.razonamiento.map(t => `<li>${esc(t)}</li>`).join('') + '</ol>' : '');
});
// Tutorial: se abre la primera vez y con el botón de ayuda
const tut = $('tutorial');
$('help').addEventListener('click', () => { entrenamiento(); tut.showModal(); });
$('tutorial-close').addEventListener('click', () => { tut.close(); escribir('footboku-v4-tutorial-visto', true); });
tut.addEventListener('close', () => escribir('footboku-v4-tutorial-visto', true));
entrenamiento();
if (!leer('footboku-v4-tutorial-visto',false)) $('help').classList.add('first-help');

// App instalable y sin conexión (solo cuando se sirve por http/https)
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.match(/^(localhost|127\.0\.0\.1)$/)) navigator.serviceWorker.register('sw.js').catch(() => {});

const evidencias = {
  propia: 'La repetición sitúa el último desvío en las casillas ámbar. Reconstruye quién estaba allí.',
  marca: 'El remate sale de las casillas ámbar. El compañero situado allí tenía asignado al rematador.',
  perdida: 'El balón se perdió en la zona ámbar y el rival salió al contraataque. Busca a quien la ocupaba.',
  centro: 'El centro salió desde la zona ámbar. Quien estaba allí debía salir a presionar.',
  fuera: 'La cámara de la línea señala las casillas ámbar: allí se quedó quien habilitó al delantero.',
  salida: 'La salida a destiempo ocurrió en las casillas ámbar. Allí estaba quien dejó el hueco.'
};
$('evidence').textContent = '▶ La repetición: ' + evidencias[caso.tipo];
const ex = caso.contactoIdx.reduce((n, i) => n + (F.col(i)+.5)*600/N, 0) / caso.contactoIdx.length;
const ey = caso.contactoIdx.reduce((n, i) => n + (F.row(i)+.5)*780/N, 0) / caso.contactoIdx.length;
const trayectoria = caso.tipo === 'fuera' ? `M20 ${ey}H580` : caso.tipo === 'salida' ? `M300 735L${ex} ${ey}` : caso.tipo === 'centro' ? `M${ex} ${ey}Q300 ${ey} 300 700` : `M${ex} ${ey}L300 755`;
$('evidence-art').innerHTML = `<defs><marker id="flecha-jugada" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#f8df91"/></marker></defs><path d="${trayectoria}" fill="none" stroke="#f8df91" stroke-width="4" stroke-dasharray="8 9" marker-end="url(#flecha-jugada)"/>`;
function entrenamiento() {
  const el = $('training'); let step = 0;
  el.innerHTML = '<h3>Dos movimientos de entrenamiento</h3><p id="training-text"></p><div class="training-grid"></div>';
  const grid = el.querySelector('div'), text = el.querySelector('p');
  function draw() {
    text.textContent = step === 0 ? 'El 1 está en A3. El 2: «Una fila por delante del 3». El 3: «A la izquierda del 2». Sin repetir filas ni columnas, ¿dónde va el 2?' : step === 1 ? 'Queda el 3. Solo cabe en una casilla sin repetir fila ni columna. ¿Cuál?' : '¡Hecho! El 3 queda en B2, la zona ámbar: es el responsable. En el caso real tendrás que cruzar las declaraciones.';
    grid.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const b = document.createElement('button'), coord = 'ABC'[i % 3] + (Math.floor(i / 3) + 1);
      b.type = 'button'; b.textContent = coord + (i === 6 ? ' · 1' : i === 2 && step > 0 ? ' · 2' : i === 4 && step > 1 ? ' · 3' : '');
      if (i === 4) b.className = 'training-key';
      b.onclick = () => { if ((step === 0 && i === 2) || (step === 1 && i === 4)) { step++; draw(); } else if (step < 2) text.textContent = 'Esa casilla no encaja. ' + (step === 0 ? 'El 2 va por delante del 3 y a su derecha. La fila 3 y la columna A están reservadas.' : 'Las filas 1 y 3 y las columnas A y C ya están ocupadas.'); };
      grid.append(b);
    }
  }
  draw();
}
if (reto && !stats.resueltos[caso.numero]) { $('reto-banner').hidden = false; $('reto-banner').textContent = `⚔️ Te han retado: tu rival resolvió este caso ${describeReto(reto)}. ¿Lo mejoras?`; }

renderTemporada();

renderSquad();
say(state.won ? 'Caso resuelto.' : '');
render(); save();
window.dispatchEvent(new CustomEvent('footboku:listo',{detail:{caso,F,stats,solucion,culpable}}));
})();
