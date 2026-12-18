const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
test("los diagnósticos cubren cinco ligas y conservan sus grupos", () => {
  const c = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../diagnostico-pases-datos.js"), "utf8"), c);
  const ligas = Object.values(c.window.DIAGNOSTICO_PASES.ligas);
  assert.equal(ligas.length, 5);
  for (const liga of ligas) {
    for (const grupos of [liga.distancias, liga.tipos, liga.apoyo]) {
      assert.equal(grupos.reduce((s, g) => s + g.pases, 0), liga.total.pases);
      for (const g of grupos.filter((x) => x.publicable)) {
        assert.ok(g.pases >= 50 && g.partidos >= 5);
        assert.ok(g.previsto >= 0 && g.previsto <= 1);
      }
    }
  }
});
