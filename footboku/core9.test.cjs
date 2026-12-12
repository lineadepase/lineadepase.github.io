const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./core9.js');
const legacy = require('./core.js');

test('Campo 9 × 9: dos años de retos únicos, válidos y resolubles con la libreta', () => {
  const seen = new Set(); let needed = 0;
  for (let day = 0; day < 730; day++) {
    const date = new Date(Date.parse(F.EPOCH) + day * 86400000).toISOString().slice(0, 10);
    const game = F.daily(date), solved = F.logicalSolve(game.puzzle, game.tactics);
    assert.equal(game.puzzle.length, 81, date);
    assert.equal(game.version, 2);
    assert.deepEqual(solved?.board, game.solution, date);
    assert.equal(F.solutions(game.puzzle, 2, game.tactics).length, 1, date);
    for (const unit of F.units) assert.deepEqual(unit.map(i => game.solution[i]).sort(), [1,2,3,4,5,6,7,8,9], date);
    for (const tactic of game.tactics) {
      assert.equal(tactic.cells.length, 3);
      assert.equal(new Set(tactic.cells).size, 3);
      assert.equal(tactic.cells.reduce((sum, i) => sum + game.solution[i], 0), tactic.sum, date);
    }
    if (!F.logicalSolve(game.puzzle)) needed++;
    assert(!seen.has(game.puzzle.join('')), date);
    seen.add(game.puzzle.join(''));
  }
  // Las sumas intervienen en el razonamiento; no se limitan a adornar el campo.
  assert(needed > 650, `Retos que necesitan la libreta: ${needed}`);
});

test('Las sumas descartan dorsales y el comprobador rechaza un triángulo incompatible', () => {
  const board = Array(81).fill(0), cage = {cells:[0,1,2], sum:6, name:'Salida de balón'};
  assert.deepEqual(F.candidates(board, 0, [cage]), [1,2,3]);
  assert.equal(F.solutions(board, 2, [{...cage,sum:2}]).length, 0);
  board[0] = 1; board[1] = 2;
  assert.deepEqual(F.candidates(board, 2, [cage]), [3]);
  const next = F.hint(board, [cage]);
  assert.equal(next.index, 2); assert.equal(next.value, 3); assert.equal(next.tactical, true);
});

test('La versión antigua y sus tableros permanecen intactos', () => {
  assert.equal(legacy.daily('2026-12-12').puzzle.join(''), '405010060002000001003600000500502104');
  assert.equal(legacy.VERSION, 1);
  const game = F.daily('2026-12-12');
  const again = F.daily('2026-12-12');
  game.puzzle[0] = 9;
  assert.deepEqual(F.daily('2026-12-12'), again);
  assert.equal(again.puzzle.join(''), '000060080010500000200734009020170060730890004000400000000300000400007000176280053');
});
