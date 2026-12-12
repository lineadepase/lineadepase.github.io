/* Interfaz y progreso local de Footboku. */
(() => {
  'use strict';
  const F = window.Footboku, $ = id => document.getElementById(id);
  const requested = new URLSearchParams(location.search).get('fecha');
  let date = F.today();
  if (requested && F.validDate(requested) && requested >= F.EPOCH && requested <= date) date = requested;
  if (date < F.EPOCH) { $('fb-status').textContent = 'Footboku comienza el 12 de diciembre de 2026.'; return; }
  const game = F.daily(date), key = `ldp-footboku-v${F.VERSION}`;
  let storage = true, saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) { storage = false; }
  if (typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  if (!saved.games || typeof saved.games !== 'object' || Array.isArray(saved.games)) saved.games = {};
  let state = saved.games[date];
  const arrayOK = a => Array.isArray(a) && a.length === 36 && a.every(n => Number.isInteger(n) && n >= 0 && n <= 6);
  if (!state || !arrayOK(state.board) || game.puzzle.some((n, i) => n && n !== state.board[i])) state = null;
  if (!state) state = {board: game.puzzle.slice(), notes: Array.from({length: 36}, () => []), elapsed: 0, hints: 0, checks: 0, started: false, won: false};
  state.elapsed = Number.isFinite(state.elapsed) && state.elapsed >= 0 ? state.elapsed : 0;
  state.hints = Number.isInteger(state.hints) && state.hints >= 0 ? state.hints : 0;
  state.checks = Number.isInteger(state.checks) && state.checks >= 0 ? state.checks : 0;
  state.notes = Array.isArray(state.notes) && state.notes.length === 36 ? state.notes.map(a => Array.isArray(a) ? [...new Set(a.filter(n => Number.isInteger(n) && n >= 1 && n <= 6))] : []) : Array.from({length: 36}, () => []);
  state.won = Boolean(state.won && state.board.every((n, i) => n === game.solution[i]));
  let selected = Math.max(0, game.puzzle.findIndex(n => !n)), pencil = false, running = false, lastTick = 0, pendingHint = null, errors = [], history = [];
  const cells = [];
  function measure(name) {
    // Respeta la elección de analítica del sitio. No envía el tablero ni las notas.
    if (window['ga-disable-G-N6J2L7P4LP'] === false && typeof window.gtag === 'function')
      window.gtag('event', name, {reto_numero: game.number});
  }
  function say(message) { $('fb-status').textContent = message; }
  function persist() {
    saved.games[date] = state;
    if (!storage) return;
    try { localStorage.setItem(key, JSON.stringify(saved)); }
    catch (_) { storage = false; }
    $('fb-storage').hidden = storage;
  }
  function tick() {
    const now = performance.now();
    if (running) state.elapsed += Math.max(0, now - lastTick) / 1000;
    lastTick = now;
    $('fb-time').textContent = formatTime(state.elapsed);
  }
  function formatTime(value) { const seconds = Math.floor(value); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }
  function select(index, focus = false) { selected = index; pendingHint = null; $('fb-apply').hidden = true; render(); if (focus) cells[selected].focus(); }
  function snapshot() { history.push({board: state.board.slice(), notes: state.notes.map(n => n.slice())}); if (history.length > 100) history.shift(); }
  function render() {
    cells.forEach((cell, i) => {
      const value = state.board[i], fixed = Boolean(game.puzzle[i]);
      cell.className = 'fb-cell' + (fixed ? ' is-fixed' : '') + (i === selected ? ' is-selected' : '') + (F.peers[selected].includes(i) ? ' is-peer' : '') + (errors.includes(i) ? ' is-error' : '');
      cell.tabIndex = i === selected ? 0 : -1;
      cell.setAttribute('aria-label', `Fila ${Math.floor(i / 6) + 1}, columna ${i % 6 + 1}: ${value ? 'dorsal ' + value : 'vacía'}${fixed ? ', inicial' : ''}${!value && state.notes[i].length ? ', notas ' + state.notes[i].join(', ') : ''}${errors.includes(i) ? ', revisar' : ''}`);
      cell.setAttribute('aria-pressed', String(i === selected));
      cell.disabled = !state.started || state.won;
      cell.replaceChildren();
      const content = document.createElement('span'); content.setAttribute('aria-hidden', 'true');
      content.className = value ? 'fb-shirt' : 'fb-notes'; content.textContent = value || state.notes[i].join(' '); cell.append(content);
    });
    $('fb-pencil').setAttribute('aria-pressed', String(pencil));
    $('fb-pencil').textContent = `Anotar: ${pencil ? 'sí' : 'no'}`;
    $('fb-undo').disabled = !history.length || state.won || !state.started;
    ['fb-pencil', 'fb-erase', 'fb-hint', 'fb-check'].forEach(id => $(id).disabled = !state.started || state.won);
    document.querySelectorAll('[data-dorsal]').forEach(b => b.disabled = !state.started || state.won);
    $('fb-start').hidden = state.won || running;
    $('fb-start').textContent = state.started ? 'Continuar partido' : 'Empezar partido';
    $('fb-pause').hidden = !running || state.won;
    $('fb-hints').textContent = state.hints;
    $('fb-checks').textContent = state.checks;
    $('fb-result').hidden = !state.won;
    const editable = game.puzzle.filter(n => !n).length;
    const placed = state.board.filter((n, i) => n && !game.puzzle[i]).length;
    $('fb-progress').max = editable; $('fb-progress').value = placed;
    $('fb-progress-label').textContent = `Camisetas colocadas: ${placed} de ${editable}`;
    if (state.won) $('fb-result-copy').textContent = `Has completado el reto en ${formatTime(state.elapsed)}, con ${state.hints} ${state.hints === 1 ? 'ayuda' : 'ayudas'} y ${state.checks} ${state.checks === 1 ? 'comprobación' : 'comprobaciones'}.`;
  }
  function active() {
    if (state.won) return false;
    if (!running) { say('Pulsa «Continuar partido» para seguir jugando.'); return false; }
    return true;
  }
  function enter(value) {
    if (!active()) return;
    if (game.puzzle[selected]) { say('Esta camiseta es una pista inicial. Elige una casilla vacía.'); return; }
    snapshot(); errors = []; pendingHint = null; $('fb-apply').hidden = true;
    if (pencil && value) {
      if (state.board[selected]) { history.pop(); say('Borra el dorsal antes de anotar candidatos.'); return; }
      const notes = state.notes[selected]; state.notes[selected] = notes.includes(value) ? notes.filter(n => n !== value) : [...notes, value].sort();
    } else {
      state.board[selected] = value; state.notes[selected] = [];
      if (value) F.peers[selected].forEach(i => state.notes[i] = state.notes[i].filter(n => n !== value));
    }
    tick(); finish(); persist(); render();
  }
  function stats() {
    const wins = Object.entries(saved.games).filter(([d, s]) => F.validDate(d) && d <= F.today() && s && s.won === true).map(([d]) => d).sort();
    let cursor = F.today(), streak = 0;
    const before = d => new Date(Date.parse(d) - 86400000).toISOString().slice(0, 10);
    if (!wins.includes(cursor)) cursor = before(cursor);
    while (wins.includes(cursor)) { streak++; cursor = before(cursor); }
    $('fb-stats').textContent = `${wins.length} ${wins.length === 1 ? 'reto resuelto' : 'retos resueltos'} · Racha actual: ${streak} ${streak === 1 ? 'día' : 'días'}. Se guarda en este navegador.`;
  }
  function finish() {
    if (!state.won && state.board.every((n, i) => n === game.solution[i])) {
      state.won = true; running = false; pendingHint = null; $('fb-apply').hidden = true;
      measure('footboku_complete');
      persist(); stats(); say('¡Partido resuelto! Puedes compartir tu resultado sin revelar el tablero.');
      $('fb-result').hidden = false; $('fb-result').focus();
    }
  }
  function check() {
    if (!active()) return;
    state.checks++; errors = state.board.map((n, i) => n && n !== game.solution[i] ? i : -1).filter(i => i >= 0);
    say(errors.length ? `${errors.length} ${errors.length === 1 ? 'casilla necesita' : 'casillas necesitan'} revisión. Están marcadas con un borde discontinuo.` : 'Todos los dorsales colocados son correctos. Sigue completando las casillas vacías.');
    persist(); render();
  }
  for (let i = 0; i < 36; i++) {
    const button = document.createElement('button'); button.type = 'button';
    button.addEventListener('click', () => select(i)); cells.push(button); $('fb-board').append(button);
  }
  $('fb-board').addEventListener('keydown', event => {
    const directions = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6};
    if (event.key in directions) { event.preventDefault(); select((selected + directions[event.key] + 36) % 36, true); }
    else if (/^[1-6]$/.test(event.key)) { event.preventDefault(); enter(Number(event.key)); }
    else if (['Backspace', 'Delete', '0'].includes(event.key)) { event.preventDefault(); enter(0); }
    else if (event.key.toLowerCase() === 'n') { event.preventDefault(); pencil = !pencil; render(); }
  });
  document.querySelectorAll('[data-dorsal]').forEach(button => button.addEventListener('click', () => enter(Number(button.dataset.dorsal))));
  $('fb-start').addEventListener('click', () => { if (!state.started) measure('footboku_start'); state.started = true; running = true; lastTick = performance.now(); persist(); render(); cells[selected].focus(); say('Selecciona una casilla y elige un dorsal. ¡A jugar!'); });
  $('fb-pause').addEventListener('click', () => { tick(); running = false; persist(); render(); say('Partido en pausa. Pulsa «Continuar partido» para seguir.'); $('fb-start').focus(); });
  $('fb-pencil').addEventListener('click', () => { if (!active()) return; pencil = !pencil; render(); say(pencil ? 'Modo anotación: marca los dorsales posibles en una casilla vacía.' : 'Modo colocar dorsal.'); });
  $('fb-erase').addEventListener('click', () => enter(0));
  $('fb-undo').addEventListener('click', () => {
    if (!active() || !history.length) return;
    const previous = history.pop(); state.board = previous.board; state.notes = previous.notes; pendingHint = null; $('fb-apply').hidden = true; errors = []; persist(); render(); say('Último movimiento deshecho.');
  });
  $('fb-check').addEventListener('click', check);
  $('fb-hint').addEventListener('click', () => {
    if (!active()) return;
    if (state.board.some((n, i) => n && n !== game.solution[i])) { say('Hay algún dorsal incorrecto. Usa «Comprobar» para revisarlo antes de pedir una pista.'); return; }
    const next = F.hint(state.board);
    if (!next) { say('Revisa las filas, columnas y bloques pendientes.'); return; }
    select(next.index); pendingHint = next;
    // Mostrar una deducción cuenta como ayuda, aunque no se aplique.
    state.hints++; persist(); render();
    say(`Fila ${Math.floor(next.index / 6) + 1}, columna ${next.index % 6 + 1}: dorsal ${next.value}. ${next.reason}`);
    $('fb-apply').hidden = false;
  });
  $('fb-apply').addEventListener('click', () => {
    if (!active() || !pendingHint) return;
    const next = pendingHint; pencil = false; selected = next.index; enter(next.value);
  });
  function shareText() {
    return `⚽ Footboku #${game.number} · ${date}\n✅ Resuelto · ⏱ ${formatTime(state.elapsed)}\n💡 ${state.hints} ayudas · ${state.checks} comprobaciones\n${state.hints === 0 && state.checks === 0 ? '🟩🟩🟩' : '🟩🟨🟩'}\n¿Resuelves el de hoy?\nhttps://lineadepase.com/footboku/?fecha=${date}`;
  }
  $('fb-share').addEventListener('click', async () => {
    if (!state.won) return;
    const text = shareText();
    try { if (navigator.share) { await navigator.share({title: 'Footboku · Línea de pase', text}); measure('footboku_share'); return; } } catch (error) { if (error.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); measure('footboku_share'); say('Resultado copiado. Pégalo en tus redes o en un mensaje.'); }
    catch (_) { $('fb-share-text').value = text; $('fb-share-fallback').hidden = false; $('fb-share-text').focus(); $('fb-share-text').select(); say('Selecciona y copia este resultado para compartirlo.'); }
  });
  $('fb-card').addEventListener('click', async () => {
    if (!state.won) return;
    const button = $('fb-card'); button.disabled = true;
    try {
      const blob = await window.FootbokuCard.create({number: game.number, date, time: formatTime(state.elapsed), hints: state.hints, checks: state.checks});
      const file = new File([blob], `footboku-${date}.png`, {type: 'image/png'});
      if (navigator.canShare && navigator.canShare({files: [file]})) {
        try { await navigator.share({files: [file], title: 'Mi resultado en Footboku', text: shareText()}); measure('footboku_share_image'); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
      const href = URL.createObjectURL(blob), anchor = document.createElement('a');
      anchor.href = href; anchor.download = file.name; document.body.append(anchor); anchor.click(); anchor.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
      measure('footboku_download_image'); say('Tarjeta descargada. Puedes subirla a tu historia o publicación.');
    } catch (_) { say('No se ha podido crear la imagen. Puedes compartir el resultado como texto.'); }
    finally { button.disabled = false; }
  });
  $('fb-archive-date').min = F.EPOCH; $('fb-archive-date').max = F.today(); $('fb-archive-date').value = date;
  $('fb-archive').addEventListener('submit', event => {
    event.preventDefault(); const value = $('fb-archive-date').value;
    if (!F.validDate(value) || value < F.EPOCH || value > F.today()) { say('Elige una fecha entre el primer reto y hoy.'); return; }
    location.href = `${location.pathname}?fecha=${value}`;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) { tick(); running = false; persist(); render(); }
  });
  window.addEventListener('pagehide', () => { tick(); persist(); });
  setInterval(() => {
    tick();
    $('fb-new-day').hidden = F.today() === date;
    $('fb-archive-date').max = F.today();
  }, 1000);
  $('fb-edition').textContent = `RETO #${String(game.number).padStart(3, '0')} · ${new Intl.DateTimeFormat('es-ES', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid'}).format(new Date(date + 'T12:00:00Z'))}`;
  $('fb-storage').hidden = storage;
  if (requested && requested !== date) say('La fecha solicitada no está disponible. Este es el reto de hoy.');
  else say(state.won ? 'Ya has resuelto este reto. ¡Mañana hay otro!' : 'Un tablero al día. El cronómetro empieza cuando tú decidas.');
  persist(); render(); stats(); tick();
})();
