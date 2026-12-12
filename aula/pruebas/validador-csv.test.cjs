const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const validador = require("../validador-csv-core.js");
const esquema = require("../validador-csv-esquema.js");

const muestra = fs.readFileSync(path.join(__dirname, "..", "validador-muestra.csv"), "utf8");

test("la muestra sintética del Aula cumple el esquema anunciado", () => {
  const resultado = validador.validarCsv(muestra);
  assert.equal(resultado.valido, true);
  assert.equal(resultado.filas, 8);
  assert.deepEqual(resultado.incidencias, []);
});

test("el esquema JSON público coincide con las reglas que consume el validador", () => {
  const publicado = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "esquema-eventos-csv.json"), "utf8"));
  assert.deepEqual(publicado, esquema);
  assert.equal(esquema.schemaVersion, "1.0.0");
  assert.equal(validador.maxFilas, esquema.limits.maxEventRows);
  assert.equal(validador.maxIncidenciasGuardadas, esquema.limits.maxStoredIssueDescriptions);
  assert.deepEqual(validador.columnasObligatorias, Object.entries(esquema.columns).filter(([, dato]) => dato.required).map(([nombre]) => nombre));
  assert.match(esquema.description, /no es un estándar de ningún proveedor/);
});

test("detecta separadores habituales y respeta comas dentro de campos entrecomillados", () => {
  const csv = '\uFEFFmatch_id;event_id;period;minute;team;event_type;x;y;player\nM1;1;1;3;"Azul; Norte";pass;20;30;"Jugador, 01"';
  const resultado = validador.validarCsv(csv);
  assert.equal(resultado.valido, true);
  assert.equal(resultado.separador, ";");
  assert.deepEqual(validador.analizarCsv(csv, ";")[1].slice(4, 6), ["Azul; Norte", "pass"]);
});

test("marca cabeceras incompletas, identificadores repetidos y coordenadas fuera del campo", () => {
  const csv = [
    "match_id,event_id,period,minute,team,event_type,x,y,end_x,end_y",
    "M1,1,1,4,Azul,pass,20,30,40,35",
    "M1,1,1,5,Azul,pass,106,69,40,",
  ].join("\n");
  const resultado = validador.validarCsv(csv);
  assert.equal(resultado.valido, false);
  assert.match(resultado.incidencias.map(({ mensaje }) => mensaje).join(" "), /repetida/);
  assert.match(resultado.incidencias.map(({ mensaje }) => mensaje).join(" "), /0 y 68/);
  assert.match(resultado.incidencias.map(({ mensaje }) => mensaje).join(" "), /end_x.*end_y/);
  assert.match(resultado.incidencias.map(({ mensaje }) => mensaje).join(" "), /0 y 105/);
});

test("rechaza archivos con comillas sin cerrar y nombres de columna duplicados", () => {
  const comillaAbierta = validador.validarCsv('match_id,event_id,period,minute,team,event_type,x,y\nM1,1,1,2,"Azul,pass,20,30');
  assert.equal(comillaAbierta.valido, false);
  assert.match(comillaAbierta.incidencias[0].mensaje, /no se ha cerrado/);

  const cabecerasDuplicadas = validador.validarCsv("match_id,event_id,period,minute,team,event_type,x,y,x\nM1,1,1,2,Azul,pass,20,30,40");
  assert.ok(cabecerasDuplicadas.incidencias.some(({ mensaje }) => /aparece más de una vez/.test(mensaje)));
});

test("rechaza texto añadido después de cerrar una celda entrecomillada", () => {
  const csv = 'match_id,event_id,period,minute,team,event_type,x,y\nM1,1,1,2,"Azul"extra,pass,20,30';
  const resultado = validador.validarCsv(csv);
  assert.equal(resultado.valido, false);
  assert.match(resultado.incidencias[0].mensaje, /texto después de cerrar/);
});

test("avisa de columnas que no revisa y exige las dos coordenadas finales en la cabecera", () => {
  const extra = validador.validarCsv("match_id,event_id,period,minute,team,event_type,x,y,provider_grade\nM1,1,1,2,Azul,pass,20,30,alta");
  assert.equal(extra.valido, true);
  assert.equal(extra.avisos, 1);
  assert.match(extra.incidencias[0].mensaje, /no se revisan.*provider_grade/);

  const incompleto = validador.validarCsv("match_id,event_id,period,minute,team,event_type,x,y,end_x\nM1,1,1,2,Azul,pass,20,30,");
  assert.equal(incompleto.valido, false);
  assert.ok(incompleto.incidencias.some(({ mensaje }) => /end_x.*end_y.*deben aparecer juntas/.test(mensaje)));
});

test("mantiene los recuentos completos y limita las descripciones almacenadas", () => {
  const filas = ["match_id,event_id,period,minute,team,event_type,x,y"];
  for (let i = 1; i <= 30; i += 1) filas.push(`M1,${i},,,,,,`);

  const resultado = validador.validarCsv(filas.join("\n"));
  assert.equal(resultado.valido, false);
  assert.equal(resultado.errores, 210);
  assert.equal(resultado.avisos, 0);
  assert.equal(resultado.totalIncidencias, 210);
  assert.equal(resultado.incidencias.length, 200);
  assert.equal(resultado.incidenciasOmitidas, 10);
});

test("indica las columnas que faltan sin intentar interpretar las filas", () => {
  const resultado = validador.validarCsv("match_id,event_id,team\nM1,1,Azul");
  assert.equal(resultado.valido, false);
  assert.match(resultado.incidencias[0].mensaje, /period, minute, event_type, x, y/);
});
