/* Footboku v1. Motor compartido por la web y la preparación de redes. Sin dependencias. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Footboku = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, EPOCH = '2026-12-12';
  const units = [];
  for (let r = 0; r < 6; r++) units.push(Array.from({length: 6}, (_, c) => r * 6 + c));
  for (let c = 0; c < 6; c++) units.push(Array.from({length: 6}, (_, r) => r * 6 + c));
  for (let r = 0; r < 6; r += 2) for (let c = 0; c < 6; c += 3)
    units.push([0, 1, 2, 6, 7, 8].map(n => r * 6 + c + n));
  const peers = Array.from({length: 36}, (_, i) => [...new Set(units.filter(u => u.includes(i)).flat())].filter(j => j !== i));
  function candidates(board, i) {
    return board[i] ? [] : [1, 2, 3, 4, 5, 6].filter(n => !peers[i].some(j => board[j] === n));
  }
  function conflicts(board) {
    return board.map((v, i) => v && peers[i].some(j => board[j] === v) ? i : -1).filter(i => i >= 0);
  }
  function solutions(input, limit = 2) {
    const board = input.slice(), found = [];
    if (board.length !== 36 || board.some(n => !Number.isInteger(n) || n < 0 || n > 6) || conflicts(board).length) return found;
    function search() {
      if (found.length >= limit) return;
      let index = -1, options = null;
      for (let i = 0; i < 36; i++) if (!board[i]) {
        const values = candidates(board, i);
        if (!values.length) return;
        if (!options || values.length < options.length) { index = i; options = values; }
      }
      if (index < 0) { found.push(board.slice()); return; }
      for (const n of options) { board[index] = n; search(); if (found.length >= limit) break; }
      board[index] = 0;
    }
    search(); return found;
  }
  function hint(board) {
    for (let i = 0; i < 36; i++) if (!board[i]) {
      const values = candidates(board, i);
      if (values.length === 1) return {index: i, value: values[0], reason: 'Los otros cinco dorsales ya aparecen en su fila, columna o bloque.'};
    }
    for (let u = 0; u < units.length; u++) for (let n = 1; n <= 6; n++) {
      const places = units[u].filter(i => !board[i] && candidates(board, i).includes(n));
      if (places.length === 1) return {index: places[0], value: n, reason: `Es la única casilla de ${u < 6 ? 'esta fila' : u < 12 ? 'esta columna' : 'este bloque'} en la que cabe el dorsal ${n}.`};
    }
    return null;
  }
  function logicalSolve(input) {
    const board = input.slice(); let steps = 0;
    while (board.includes(0)) {
      const next = hint(board); if (!next) return null;
      board[next.index] = next.value; steps++;
    }
    return conflicts(board).length ? null : {board, steps};
  }
  function validDate(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  }
  function today(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(now);
    const get = type => parts.find(p => p.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function number(date) { return Math.floor((Date.parse(date) - Date.parse(EPOCH)) / 86400000) + 1; }
  function randomFor(date) {
    let seed = 2166136261;
    for (const ch of `footboku-v${VERSION}:${date}`) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619); }
    return function () { seed += 0x6D2B79F5; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function daily(date) {
    if (!validDate(date) || date < EPOCH) throw new Error('Fecha de Footboku no válida.');
    const random = randomFor(date);
    function shuffle(input) { const a = input.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    const digits = shuffle([1, 2, 3, 4, 5, 6]);
    const rows = shuffle([0, 1, 2]).flatMap(b => shuffle([0, 1]).map(r => b * 2 + r));
    const cols = shuffle([0, 1]).flatMap(s => shuffle([0, 1, 2]).map(c => s * 3 + c));
    const solution = rows.flatMap(r => cols.map(c => digits[(r * 3 + Math.floor(r / 2) + c) % 6]));
    const puzzle = solution.slice();
    for (const i of shuffle(Array.from({length: 36}, (_, n) => n))) {
      const value = puzzle[i]; puzzle[i] = 0;
      if (!logicalSolve(puzzle) || solutions(puzzle).length !== 1) puzzle[i] = value;
      if (puzzle.filter(Boolean).length <= 13) break;
    }
    return {version: VERSION, date, number: number(date), puzzle, solution};
  }
  return {VERSION, EPOCH, units, peers, candidates, conflicts, solutions, hint, logicalSolve, validDate, today, number, daily};
});
