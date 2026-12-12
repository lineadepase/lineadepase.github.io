/* Footboku · interfaz del juego */
(() => {
'use strict';
const F = window.Footboku, PL = window.FOOTBOKU_PLANTILLA, $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hoyISO = F.hoyISO;
const hoy = hoyISO();
const fechaCorta = f => f.split('-').reverse().slice(0, 2).join('/');
const todos = [...window.FOOTBOKU_CASOS].sort((a, b) => a.fecha.localeCompare(b.fecha));
const publicados = todos.filter(c => c.fecha <= hoy);
const disponibles = publicados;
if (!disponibles.length) { $('app').innerHTML = '<p class="status">Todavía no hay casos publicados. Vuelve el ' + esc(todos[0]?.fecha || 'próximo día de juego') + ' (hora de Madrid).</p>'; return; }
const pedido = Number(new URLSearchParams(location.search).get('caso'));
const prep = c => F.preparar(JSON.parse(JSON.stringify(c)), PL);
const caso = prep(disponibles.find(c => c.numero === pedido) || disponibles[disponibles.length - 1]);
const esDelDia = caso.fecha === hoy;

const sol = F.soluciones(caso, null, 2);
if (sol.length !== 1) { $('app').innerHTML = '<div class="error">Este caso no tiene una solución única. Revísalo con el verificador antes de publicarlo.</div>'; return; }
const solucion = sol[0], culpable = F.culpableDe(caso, solucion);
const ded = F.deducir(caso);
const dificultad = caso.dificultad || F.analizar(caso).dificultad;
const jug = id => caso.jugadores.find(p => p.id === id);
const libres = caso.jugadores.filter(p => p.id !== caso.fijo.id);
const fijo = jug(caso.fijo.id);
const zonaTxt = caso.contacto.length > 1 ? caso.contacto.slice(0, -1).join(', ') + ' o ' + caso.contacto.at(-1) : caso.contacto[0];

// ----- Almacenamiento y estadísticas -----
const STATS = 'footboku-estadisticas-v1';
let storage = true;
function leer(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (_) { storage = false; return d; } }
function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { storage = false; } }
const rawStats = leer(STATS, null);
const stats = { resueltos: {} };
if (rawStats && typeof rawStats.resueltos === 'object' && rawStats.resueltos && !Array.isArray(rawStats.resueltos)) {
  for (const [n, r] of Object.entries(rawStats.resueltos)) {
    const c = todos.find(c => String(c.numero) === n);
    if (c && r && r.fecha === c.fecha && [r.segundos, r.pistas, r.fallos].every(x => Number.isInteger(x) && x >= 0))
      stats.resueltos[n] = { fecha: c.fecha, mismoDia: r.mismoDia === true, segundos: r.segundos, pistas: r.pistas, fallos: r.fallos, solucion: r.solucion === true };
  }
}
function racha() {
  const porFecha = {}; for (const r of Object.values(stats.resueltos)) if (r.mismoDia) porFecha[r.fecha] = true;
  let d = hoyISO(); if (!porFecha[d]) d = F.siguienteFecha(d, -1);
  let n = 0; while (porFecha[d]) { n++; d = F.siguienteFecha(d, -1); } return n;
}

// ----- Estado de la partida -----
const key = 'footboku-caso-' + caso.numero;
const blank = () => ({ positions: { [fijo.id]: caso.fijoIdx }, notes: {}, hintLevel: 0, selected: libres[0].id, pencil: false, hints: 0, checked: [], accusing: false, won: false, solutionSeen: false, fallos: 0, segundos: 0, cursor: 0 });
let state = blank(), history = [];
const saved = leer(key, null);
if (saved && saved.positions && typeof saved.positions === 'object' && !Array.isArray(saved.positions) && saved.positions[fijo.id] === caso.fijoIdx && Object.entries(saved.positions).every(([id, i]) => jug(Number(id)) && Number.isInteger(i) && i >= 0 && i < 36)) {
  state.positions = { ...saved.positions };
  if (libres.some(p => p.id === saved.selected)) state.selected = saved.selected;
  for (const k of ['hints', 'fallos', 'segundos']) if (Number.isInteger(saved[k]) && saved[k] >= 0) state[k] = saved[k];
  for (const k of ['pencil', 'solutionSeen']) state[k] = saved[k] === true;
  state.hintLevel = [0, 1, 2].includes(saved.hintLevel) ? saved.hintLevel : 0;
  state.cursor = Number.isInteger(saved.cursor) && saved.cursor >= 0 && saved.cursor < 36 ? saved.cursor : 0;
  state.checked = Array.isArray(saved.checked) ? saved.checked.filter(id => caso.ids.includes(id)) : [];
  if (saved.notes && typeof saved.notes === 'object') for (const id of caso.ids) if (Array.isArray(saved.notes[id])) state.notes[id] = [...new Set(saved.notes[id].filter(i => Number.isInteger(i) && i >= 0 && i < 36))];
  const cells = Object.values(state.positions);
  if (new Set(cells.map(F.row)).size !== cells.length || new Set(cells.map(F.col)).size !== cells.length) state = blank();
  state.won = saved.won === true && caso.ids.every(id => state.positions[id] === solucion[id]);
  state.accusing = !state.won && saved.accusing === true && caso.ids.every(id => state.positions[id] === solucion[id]);
}
const has = id => Object.hasOwn(state.positions, id);
const save = () => { escribir(key, state); $('storage-note').hidden = storage; };
const say = t => { $('status').textContent = t; };
const snapshot = () => { history.push(JSON.stringify(state)); if (history.length > 60) history.shift(); };
const conflictsFor = (id, i) => Object.entries(state.positions).find(([o, c]) => Number(o) !== id && (F.row(c) === F.row(i) || F.col(c) === F.col(i)));
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Cronómetro: solo con la pestaña visible y la partida empezada
let tick = performance.now(), fraction = 0, lastDay = hoy;
function reloj() {
  const now = performance.now(), elapsed = Math.min(5, (now - tick) / 1000); tick = now;
  if (!state.won && document.visibilityState === 'visible' && Object.keys(state.positions).length > 1) {
    fraction += elapsed; const seconds = Math.floor(fraction); fraction -= seconds; state.segundos += seconds;
    if (seconds && state.segundos % 5 === 0) save();
  }
  const day = hoyISO();
  if (day !== lastDay) {
    lastDay = day; $('day-notice').hidden = false;
    $('day-notice').innerHTML = 'Ha cambiado el día en Madrid. Tu partida sigue aquí. <a href="./">Consultar el caso del día</a>.';
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {});
  }
}
setInterval(reloj, 1000);
document.addEventListener('visibilitychange', () => { tick = performance.now(); save(); reloj(); });
window.addEventListener('pagehide', save);

function violations() {
  const out = [], entries = Object.entries(state.positions);
  for (let a = 0; a < entries.length; a++) for (let b = a + 1; b < entries.length; b++)
    if (F.row(entries[a][1]) === F.row(entries[b][1]) || F.col(entries[a][1]) === F.col(entries[b][1])) out.push('Hay dos jugadores compartiendo fila o columna.');
  if (caso.ids.filter(id => caso.contactoIdx.includes(state.positions[id])).length > 1) out.push(`Solo uno de los nuestros puede estar en la ${caso.zona.zona.toLowerCase()}.`);
  if (caso.mentiroso) {
    // Con mentiroso no se puede señalar una declaración concreta hasta tener la escena completa
    if (!out.length && Object.keys(state.positions).length === caso.ids.length && !F.valida(caso, state.positions))
      out.push('La escena no encaja. Recuerda: solo miente quien acaba en la zona clave; todos los demás dicen la verdad.');
    return [...new Set(out)];
  }
  for (const r of caso.restricciones) if (F.evaluar(r, state.positions) === false) { const p = jug(r.de); out.push(`La declaración de ${p.nombre} no encaja: «${p.texto}»`); }
  return [...new Set(out)];
}

// ----- Pintado fijo -----
$('team-name').textContent = PL.equipo; $('tutorial-team').textContent = PL.equipo; $('season').textContent = PL.temporada;
$('case-number').textContent = `CASO #${caso.numero} · ${fechaCorta(caso.fecha)}`;
$('kicker').textContent = (esDelDia ? 'Caso del día' : 'Archivo') + ` · #${caso.numero} · ${caso.zona.etiqueta}`;
$('difficulty').title = 'Dificultad orientativa: necesita calibración con jugadores'; $('difficulty').textContent = dificultad; $('difficulty').classList.add(dificultad);
$('title').textContent = caso.titulo; $('lead').textContent = caso.entradilla;
if (caso.partido) $('match').innerHTML = `<span><b>${esc(PL.corto)}</b> vs. <b>${esc(caso.partido.rival)}</b></span><span>Minuto ${esc(caso.partido.minuto)}′</span><span>Marcador tras el gol: ${esc(caso.partido.marcador)}</span>`;
if (caso.mentiroso) { $('liar').hidden = false; $('mission').innerHTML = '<strong>Reconstruye la escena y descubre quién tuvo la culpa del gol en contra.</strong>'; }
if (!esDelDia && !pedido) { $('day-notice').hidden = false; $('day-notice').textContent = 'Hoy no hay un caso nuevo publicado. Puedes jugar este caso del archivo.'; }
document.title = `${caso.titulo} · Caso #${caso.numero} · Footboku`;
$('instructions').innerHTML = `<strong>${fijo.id} · ${esc(fijo.nombre)} ya está en ${caso.fijo.casilla}.</strong> Elige una camiseta y después su casilla.`;
$('contact-rule').innerHTML = `<strong>${esc(caso.zona.zona)}: ${zonaTxt}</strong> (casillas ámbar). Solo uno de los nuestros estará allí, y ese es el responsable.` + (caso.rivales.length ? ' Las fichas rojas son rivales: sirven de referencia y no cuentan para filas ni columnas.' : '');
$('legend').innerHTML = `<span class="amber">${esc(caso.zona.zona)}: ${zonaTxt}</span>` + caso.rivales.map(r => `<span class="red">${esc(r.nombre)}: ${r.casilla}</span>`).join('') + `<span>${esc(fijo.nombre)}: dato inicial en ${caso.fijo.casilla}</span>`;

const cells = [], chips = new Map();
function choose(id) {
  if (id === fijo.id) { say(`${fijo.nombre} ya está en ${caso.fijo.casilla} y no se puede mover.`); return; }
  state.selected = id; state.hintLevel = 0; state.pencil = false; render(); save(); say('Has elegido a ' + jug(id).nombre + '. Lee su declaración y toca una casilla.');
}
for (const p of caso.jugadores) {
  const isFixed = p.id === fijo.id;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'player' + (isFixed ? ' fixed' : '');
  b.setAttribute('aria-label', `Elegir a ${p.nombre}, dorsal ${p.id}`);
  b.innerHTML = `<span class="number">${p.id}</span><span><span class="name">${esc(p.nombre)}</span><small></small></span>`;
  b.addEventListener('click', () => choose(p.id)); $('players').append(b); chips.set(p.id, b);
  const li = document.createElement('li'); li.className = 'witness';
  li.innerHTML = `<label><input type="checkbox"><span><strong>${p.id} · ${esc(p.nombre)}</strong><span class="tag">${esc(isFixed ? 'Dato inicial · ' + p.rol : p.rol)}</span><q>${esc(p.texto)}</q></span></label>`;
  const cb = li.querySelector('input'); cb.checked = state.checked.includes(p.id); cb.setAttribute('aria-label', 'Marcar como utilizada la declaración de ' + p.nombre);
  cb.addEventListener('change', () => { state.checked = cb.checked ? [...new Set([...state.checked, p.id])] : state.checked.filter(n => n !== p.id); save(); });
  $('witnesses').append(li);
  const s = document.createElement('button'); s.type = 'button'; s.textContent = `${p.id} · ${p.nombre}`;
  s.addEventListener('click', () => accuse(p.id)); $('accuse-choices').append(s);
}
for (let i = 0; i < 36; i++) {
  const cell = document.createElement('button'); cell.type = 'button'; cell.setAttribute('role', 'gridcell');
  cell.addEventListener('click', () => { state.cursor = i; clickCell(i); });
  cell.addEventListener('keydown', e => moverCursor(e, i));
  cells.push(cell); $('board').append(cell);
}
// Teclado: flechas para moverse por el campo (roving tabindex)
function moverCursor(e, i) {
  const d = { ArrowUp: -6, ArrowDown: 6, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d === undefined) return;
  e.preventDefault();
  let j = i + d;
  if ((e.key === 'ArrowLeft' && F.col(i) === 0) || (e.key === 'ArrowRight' && F.col(i) === 5) || j < 0 || j > 35) j = i;
  state.cursor = j; cells.forEach((c, k) => c.tabIndex = k === j ? 0 : -1); cells[j].focus();
}

function render() {
  const sel = jug(state.selected);
  for (const p of caso.jugadores) { const b = chips.get(p.id); b.classList.toggle('selected', p.id === state.selected); b.setAttribute('aria-pressed', String(p.id === state.selected)); b.querySelector('small').textContent = has(p.id) ? F.coord(state.positions[p.id]) + (p.id === fijo.id ? ' · fijo' : ' · colocado') : 'por colocar'; }
  $('active-clue').innerHTML = `<p class="kicker">${sel.id} · ${esc(sel.nombre)}${sel.mote ? ' «' + esc(sel.mote) + '»' : ''} · ${esc(sel.rol)}</p><p>«${esc(sel.texto)}»</p>`;
  const references = new Set((sel.declaracion || []).map(r => r.ref).filter(id => id !== undefined));
  for (const p of caso.jugadores) chips.get(p.id).classList.toggle('reference', references.has(p.id));
  document.querySelectorAll('.witness').forEach((el, i) => el.classList.toggle('reference', references.has(caso.jugadores[i].id) || caso.jugadores[i].id === sel.id));
  const notes = Array.isArray(state.notes[state.selected]) ? state.notes[state.selected] : [];
  cells.forEach((cell, i) => {
    const rival = caso.rivales.find(r => r.idx === i), occ = caso.jugadores.find(p => state.positions[p.id] === i), blocked = conflictsFor(state.selected, i), contact = caso.contactoIdx.includes(i);
    cell.className = 'cell' + (contact ? ' contact' : '') + (occ ? ' occupied' : '') + (occ?.id === state.selected ? ' selected-cell' : '') + (blocked && !occ ? ' auto-blocked' : '') + (occ && references.has(occ.id) ? ' reference' : '');
    cell.tabIndex = i === state.cursor ? 0 : -1;
    cell.innerHTML = `<span class="coord" aria-hidden="true">${F.coord(i)}</span>`;
    if (rival) cell.insertAdjacentHTML('beforeend', `<span class="rival" aria-hidden="true">${esc(rival.dorsal || 'R')}</span>`);
    if (occ) cell.insertAdjacentHTML('beforeend', `<span class="jersey${occ.id === fijo.id ? '' : ' user'}" aria-hidden="true">${occ.id}</span>` + (occ.id === fijo.id ? '<span class="lock" aria-hidden="true">FIJO</span>' : ''));
    else if (notes.includes(i)) cell.insertAdjacentHTML('beforeend', '<span class="x" aria-hidden="true">×</span>');
    cell.setAttribute('aria-label', `${F.coord(i)}: ${occ ? occ.id + ' ' + occ.nombre : 'vacía'}${contact ? ', ' + caso.zona.zona.toLowerCase() : ''}${rival ? ', rival: ' + rival.nombre : ''}${notes.includes(i) ? ', descartada para ' + sel.nombre : ''}${blocked && !occ ? ', fila o columna ocupada' : ''}`);
  });
  $('pencil').setAttribute('aria-pressed', String(state.pencil)); $('pencil').textContent = state.pencil ? 'Marcar X: sí' : 'Marcar X';
  $('undo').disabled = !history.length || state.won; $('remove').disabled = !has(state.selected) || state.won; $('hint').disabled = state.won;
  $('counter').textContent = `${Object.keys(state.positions).length - 1} de ${libres.length} camisetas colocadas · ${state.hints} ${state.hints === 1 ? 'pista usada' : 'pistas usadas'}`;
  $('accusation').hidden = !state.accusing || state.won; $('win').hidden = !state.won;
  if (state.won) renderWin();
  $('streak-top').textContent = racha();
  renderArchive(); renderRanking();
}

function clickCell(i) {
  if (i === caso.fijoIdx) { say(`${fijo.nombre} es una posición inicial fija.`); return; }
  if (state.won) { say('El caso ya está resuelto. Puedes revisar la solución o volver mañana.'); return; }
  const occ = caso.jugadores.find(p => state.positions[p.id] === i);
  if (occ && occ.id !== state.selected) { choose(occ.id); return; }
  if (state.pencil) {
    snapshot(); const n = Array.isArray(state.notes[state.selected]) ? state.notes[state.selected] : [];
    state.notes[state.selected] = n.includes(i) ? n.filter(x => x !== i) : [...n, i]; render(); save(); say('Descarte actualizado para ' + jug(state.selected).nombre + '.'); return;
  }
  const conflict = conflictsFor(state.selected, i);
  if (conflict) { const o = jug(Number(conflict[0])); say(`La fila o la columna de ${F.coord(i)} ya está ocupada por ${o.nombre}, el ${o.id}.`); return; }
  snapshot(); const id = state.selected; state.positions[id] = i; state.hintLevel = 0; state.accusing = false;
  const next = libres.find(p => !has(p.id)); if (next) state.selected = next.id; state.pencil = false; render(); save();
  cells[i].focus();
  say(`${jug(id).nombre} colocado en ${F.coord(i)}. ` + (next ? 'Ahora piensa dónde estaba ' + next.nombre + '.' : 'Ya están todos. Comprueba la reconstrucción.'));
}

function accuse(id) {
  if (!state.accusing || state.won) return;
  if (id !== culpable) { state.fallos++; save(); say(`${jug(id).nombre} no es el responsable. Mira quién ocupa ${zonaTxt}.`); return; }
  reloj(); state.won = true; history = []; $('win').classList.remove('celebrate'); requestAnimationFrame(() => $('win').classList.add('celebrate'));
  if (!stats.resueltos[caso.numero]) {
    stats.resueltos[caso.numero] = { fecha: caso.fecha, mismoDia: esDelDia && hoyISO() === caso.fecha, segundos: state.segundos, pistas: state.hints, solucion: state.solutionSeen, fallos: state.fallos };
    escribir(STATS, stats);
  }
  rankingCache = null; // el caso de hoy ya cuenta en la clasificación
  save(); render(); say('¡Caso resuelto!'); $('win').focus();
}

// ----- Resultado y compartir -----
function resultado() {
  const r = stats.resueltos[caso.numero] || { segundos: state.segundos, pistas: state.hints, solucion: state.solutionSeen, fallos: state.fallos };
  const balones = r.solucion ? '📖' : r.pistas === 0 && !r.fallos ? '⚽⚽⚽' : r.pistas <= 1 ? '⚽⚽' : '⚽';
  return { ...r, balones };
}
function caseURL() { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('caso', caso.numero); return u.href; }
function shareText() {
  const r = resultado();
  const url = location.protocol.startsWith('http') ? '\n' + caseURL() : '';
  return `Footboku #${caso.numero} · ${caso.titulo}\n${caso.zona.etiqueta} · ${dificultad}\n${r.balones} Resuelto en ${mmss(r.segundos)}\n💡 ${r.pistas} ${r.pistas === 1 ? 'pista' : 'pistas'}${r.fallos ? ` · ❌ ${r.fallos}` : ''}${url}`;
}
function excusa() {
  const p = jug(culpable);
  return caso.excusa || (p.excusas && p.excusas.length ? p.excusas[caso.numero % p.excusas.length] : '');
}
function renderWin() {
  const p = jug(culpable);
  $('win-title').textContent = `Fue ${p.nombre}${p.mote ? ', «' + p.mote + '»' : ''}.`;
  $('win-text').textContent = `${p.nombre} estaba en ${F.coord(solucion[culpable])}: ${caso.zona.accion}. ` + (caso.cierre || '');
  const ex = excusa(); $('excuse').hidden = !ex; $('excuse').innerHTML = ex ? `<b>${esc(p.nombre)}, tras el partido:</b> «${esc(ex)}»` : '';
  $('share-preview').textContent = shareText();
  const vals = Object.values(stats.resueltos);
  $('s-played').textContent = vals.length; $('s-streak').textContent = racha(); $('s-clean').textContent = vals.filter(v => !v.pistas && !v.solucion).length;
  const siguiente = todos.find(c => c.fecha > hoyISO());
  $('next').textContent = siguiente ? `Próximo caso: ${fechaCorta(siguiente.fecha)}, a las 00:00 de Madrid.` : 'No hay más casos programados en esta edición.';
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
  g.fillStyle = '#18392f'; let titleSize = 76; g.font = `800 ${titleSize}px system-ui, sans-serif`;
  while (g.measureText(caso.titulo).width > W - 120 && titleSize > 30) { titleSize--; g.font = `800 ${titleSize}px system-ui, sans-serif`; }
  g.fillText(caso.titulo, 60, 315);
  const x0 = 240, y0 = 380, cw = 100, ch = 110;
  g.fillStyle = '#196047'; g.fillRect(x0 - 8, y0 - 8, cw * 6 + 16, ch * 6 + 16);
  for (let i = 0; i < 36; i++) {
    const x = x0 + F.col(i) * cw, y = y0 + F.row(i) * ch;
    g.fillStyle = F.row(i) % 2 ? '#185a3e' : '#1d6b49'; g.fillRect(x, y, cw, ch);
    if (caso.contactoIdx.includes(i)) { g.fillStyle = '#f3ce61'; g.globalAlpha = .75; g.fillRect(x + 4, y + 4, cw - 8, ch - 8); g.globalAlpha = 1; }
    g.strokeStyle = '#d6efc555'; g.lineWidth = 2; g.strokeRect(x, y, cw, ch);
  }
  g.fillStyle = '#c8372d'; g.font = '800 54px system-ui'; g.textAlign = 'center'; g.fillText('?', x0 + cw * 3, y0 + ch * 3 + 18);
  g.fillStyle = '#18392f'; g.font = '800 66px system-ui'; g.fillText(`${r.balones}  ${mmss(r.segundos)}`, W / 2, 1150);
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
    a.textContent = `#${c.numero} · ${c.titulo}`; if (a.tagName === 'A') a.href = '?caso=' + c.numero; else a.style.fontWeight = '700';
    const s = document.createElement('span'), r = stats.resueltos[c.numero];
    s.textContent = r ? '✓ ' + mmss(r.segundos) : fechaCorta(c.fecha); if (r) s.className = 'ok';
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
      const s = c === caso ? solucion : F.soluciones(c, null, 1)[0]; if (!s) continue;
      const id = F.culpableDe(c, s); cuenta[id] = (cuenta[id] || 0) + 1;
    }
    rankingCache = Object.entries(cuenta).map(([id, n]) => ({ f: PL.jugadores.find(p => p.dorsal === Number(id)), n })).filter(x => x.f).sort((a, b) => b.n - a.n || a.f.apellido.localeCompare(b.f.apellido));
  }
  const max = rankingCache[0]?.n || 1;
  $('ranking').innerHTML = rankingCache.length ? rankingCache.map((x, k) => `<li class="${x.n === max ? 'top' : ''}"><span class="dorsal">${x.f.dorsal}</span><span><b>${esc(x.f.apellido)}</b> <span class="detail">${esc(x.f.puesto)}</span><span class="bar"><i style="width:${Math.round(x.n / max * 100)}%"></i></span></span><span class="n">${x.n}</span></li>`).join('')
    : '<li class="empty">Aún no hay casos cerrados. Resuelve el de hoy para estrenar la clasificación.</li>';
}
function renderSquad() {
  $('squad').innerHTML = [...PL.jugadores].sort((a, b) => a.dorsal - b.dorsal).map(p => `<li><b>${p.dorsal} · ${esc(p.apellido)}</b> «${esc(p.mote)}» · ${esc(p.puesto)}<span>${esc(p.rasgo)}</span></li>`).join('');
}

// Pistas: primero por dónde empezar; después, posiciones en el orden de deducción (el responsable, el último)
function hint() {
  if (state.won) return;
  const ayuda = F.ayuda(caso, state.positions, state.hintLevel);
  state.hints++; state.hintLevel = (state.hintLevel + 1) % 3;
  render(); save(); say('Pista: ' + ayuda.texto);
  for (const id of ayuda.referencias || []) chips.get(id)?.classList.add('reference');
}

// ----- Eventos -----
$('pencil').addEventListener('click', () => { state.pencil = !state.pencil; render(); save(); say(state.pencil ? 'Toca casillas para marcar o quitar una X para el jugador elegido.' : 'Modo colocar camiseta.'); });
$('remove').addEventListener('click', () => { if (!has(state.selected) || state.won) return; snapshot(); delete state.positions[state.selected]; state.accusing = false; render(); save(); say('Camiseta retirada.'); });
$('undo').addEventListener('click', () => { if (!history.length || state.won) return; const keep = { hints: state.hints, solutionSeen: state.solutionSeen, segundos: state.segundos, fallos: state.fallos, won: state.won }; state = { ...JSON.parse(history.pop()), ...keep }; state.accusing = false; render(); save(); say('Último cambio deshecho.'); });
$('hint').addEventListener('click', hint);
$('check').addEventListener('click', () => {
  if (state.won) return;
  const v = violations(); if (v.length) { say(v[0]); return; }
  const faltan = caso.ids.length - Object.keys(state.positions).length;
  if (faltan) { say(caso.mentiroso ? `Faltan ${faltan} camisetas. Con un mentiroso, la escena solo se puede comprobar completa.` : `Lo colocado no contradice ninguna declaración. Faltan ${faltan} camisetas.`); return; }
  state.accusing = true; save(); render(); say('Todas las posiciones encajan. Señala al responsable.'); $('accusation').focus();
});
$('share').addEventListener('click', share); $('copy').addEventListener('click', copy); $('image').addEventListener('click', descargarImagen);
$('reset').addEventListener('click', () => { $('reset-confirm').hidden = false; });
$('reset-no').addEventListener('click', () => { $('reset-confirm').hidden = true; });
$('reset-yes').addEventListener('click', () => { const seen = state.solutionSeen; state = blank(); state.solutionSeen = seen; history = []; $('reset-confirm').hidden = true; document.querySelectorAll('.witness input').forEach(i => i.checked = false); render(); save(); say(stats.resueltos[caso.numero] ? 'Repetición iniciada. Se conserva el resultado de tu primera partida.' : 'Partida reiniciada.'); });
$('solution').addEventListener('toggle', () => {
  if (!$('solution').open) return;
  if (!state.solutionSeen) { state.solutionSeen = true; save(); }
  if ($('solution-content').childElementCount) return;
  const filas = caso.jugadores.map(p => `<tr><td>${p.id} · ${esc(p.nombre)}</td><td>${F.coord(solucion[p.id])}${p.id === culpable ? ' · responsable' : ''}</td></tr>`).join('');
  $('solution-content').innerHTML = `<p><strong>${esc(jug(culpable).nombre)}, el ${culpable}, fue el responsable: ${esc(caso.zona.accion)}.</strong></p><table><thead><tr><th>Jugador</th><th>Posición</th></tr></thead><tbody>${filas}</tbody></table>` + (caso.razonamiento ? '<ol>' + caso.razonamiento.map(t => `<li>${esc(t)}</li>`).join('') + '</ol>' : '');
});
// Tutorial: se abre la primera vez y con el botón de ayuda
const tut = $('tutorial');
$('help').addEventListener('click', () => { entrenamiento(); tut.showModal(); });
$('tutorial-close').addEventListener('click', () => { tut.close(); escribir('footboku-tutorial-visto', true); });
tut.addEventListener('close', () => escribir('footboku-tutorial-visto', true));
entrenamiento();
if (!leer('footboku-tutorial-visto', false) && typeof tut.showModal === 'function') tut.showModal();

// App instalable y sin conexión (solo cuando se sirve por http/https)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

const evidencias = {
  propia: 'La repetición sitúa el último desvío en las casillas ámbar. Reconstruye quién estaba allí.',
  marca: 'El remate sale de las casillas ámbar. El compañero situado allí tenía asignado al rematador.',
  perdida: 'El balón se perdió en la zona ámbar y el rival salió al contraataque. Busca a quien la ocupaba.',
  centro: 'El centro salió desde la zona ámbar. Quien estaba allí debía salir a presionar.',
  fuera: 'La cámara de la línea señala las casillas ámbar: allí se quedó quien habilitó al delantero.',
  salida: 'La salida a destiempo ocurrió en las casillas ámbar. Allí estaba quien dejó el hueco.'
};
$('evidence').textContent = '▶ La repetición: ' + evidencias[caso.tipo];
const ex = caso.contactoIdx.reduce((n, i) => n + F.col(i) * 100 + 50, 0) / caso.contactoIdx.length;
const ey = caso.contactoIdx.reduce((n, i) => n + F.row(i) * 130 + 65, 0) / caso.contactoIdx.length;
const trayectoria = caso.tipo === 'fuera' ? `M20 ${ey}H580` : caso.tipo === 'salida' ? `M300 735L${ex} ${ey}` : caso.tipo === 'centro' ? `M${ex} ${ey}Q300 ${ey} 300 700` : `M${ex} ${ey}L300 755`;
$('evidence-art').innerHTML = `<defs><marker id="flecha-jugada" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#f8df91"/></marker></defs><path d="${trayectoria}" fill="none" stroke="#f8df91" stroke-width="4" stroke-dasharray="8 9" marker-end="url(#flecha-jugada)"/>`;
function entrenamiento() {
  const el = $('training'); let step = 0;
  el.innerHTML = '<h3>Dos movimientos de entrenamiento</h3><p id="training-text"></p><div class="training-grid"></div>';
  const grid = el.querySelector('div'), text = el.querySelector('p');
  function draw() {
    text.textContent = step === 0 ? 'El 1 está en A3. El 2 dice: «Estaba en C1». Toca C1 para colocarlo.' : step === 1 ? 'Queda el 3. Solo cabe en una casilla sin repetir fila ni columna. ¿Cuál?' : '¡Hecho! El 3 queda en B2, la zona ámbar: es el responsable. En el caso real tendrás que cruzar las declaraciones.';
    grid.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const b = document.createElement('button'), coord = 'ABC'[i % 3] + (Math.floor(i / 3) + 1);
      b.type = 'button'; b.textContent = coord + (i === 6 ? ' · 1' : i === 2 && step > 0 ? ' · 2' : i === 4 && step > 1 ? ' · 3' : '');
      if (i === 4) b.className = 'training-key';
      b.onclick = () => { if ((step === 0 && i === 2) || (step === 1 && i === 4)) { step++; draw(); } else if (step < 2) text.textContent = 'Esa casilla no encaja. ' + (step === 0 ? 'Busca C1.' : 'Las filas 1 y 3 y las columnas A y C ya están ocupadas.'); };
      grid.append(b);
    }
  }
  draw();
}
renderSquad();
say(state.won ? 'Caso resuelto.' : `${fijo.nombre} ya está en ${caso.fijo.casilla}. Lee las declaraciones y busca la más restrictiva.`);
render(); save();
})();
