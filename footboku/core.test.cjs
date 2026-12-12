const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./core.js');

test('El día cambia a medianoche de Madrid, incluidos cambios de hora', () => {
  assert.equal(F.today(new Date('2026-12-12T22:59:59Z')), '2026-12-12');
  assert.equal(F.today(new Date('2026-12-12T23:00:00Z')), '2026-12-13');
  assert.equal(F.today(new Date('2027-07-12T21:59:59Z')), '2027-07-12');
  assert.equal(F.today(new Date('2027-07-12T22:00:00Z')), '2027-07-13');
  assert.equal(F.today(new Date('2027-03-28T01:00:00Z')), '2027-03-28');
  assert.equal(F.number(F.EPOCH), 1);
  assert.equal(F.validDate('2027-02-29'), false);
  assert.throws(() => F.daily('2026-12-11'));
});

test('Los primeros dos años tienen solución única, respetan las pistas y se resuelven sin adivinar', () => {
  const seen = new Set();
  for (let day = 0; day < 730; day++) {
    const date = new Date(Date.parse(F.EPOCH) + day * 86400000).toISOString().slice(0, 10);
    const game = F.daily(date), result = F.solutions(game.puzzle), logical = F.logicalSolve(game.puzzle);
    assert.equal(result.length, 1, date);
    assert.deepEqual(result[0], game.solution, date);
    assert.deepEqual(logical.board, game.solution, date);
    for (const unit of F.units) assert.deepEqual(unit.map(i => game.solution[i]).sort(), [1, 2, 3, 4, 5, 6], date);
    assert(game.puzzle.filter(Boolean).length >= 13, date);
    assert(game.puzzle.filter(Boolean).length <= 20, date);
    assert.equal(game.number, day + 1);
    assert(!seen.has(game.puzzle.join('')), `Tablero duplicado: ${date}`);
    seen.add(game.puzzle.join(''));
  }
});

test('Generación estable: web y materiales sociales usan el mismo tablero v1', () => {
  const game = F.daily('2026-12-12');
  assert.deepEqual(F.daily('2026-12-12'), game);
  // Huella fijada tras la primera generación; evita cambiar retos ya compartidos.
  assert.equal(game.puzzle.join(''), '405010060002000001003600000500502104');
});

test('El solucionador rechaza contradicciones y detecta ambigüedad', () => {
  const bad = Array(36).fill(0); bad[0] = bad[1] = 2;
  assert.equal(F.solutions(bad).length, 0);
  assert.deepEqual(F.conflicts(bad), [0, 1]);
  assert.equal(F.solutions(Array(36).fill(0)).length, 2);
  const game = F.daily('2027-01-10');
  const next = F.hint(game.puzzle);
  assert.equal(next.value, game.solution[next.index]);
  assert(!game.puzzle[next.index]);
});
