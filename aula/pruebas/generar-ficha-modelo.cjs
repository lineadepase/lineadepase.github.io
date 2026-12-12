// Genera la ficha técnica pública directamente desde el modelo del Aula.
// Así se evita copiar a mano cifras que pueden cambiar al modificar el ejemplo.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
require(path.join(root, "data.js"));
require(path.join(root, "core.js"));

const config = fs.readFileSync(path.join(root, "site-config.js"), "utf8");
const version = config.match(/version:\s*"([^"]+)"/)?.[1];
const releaseDate = config.match(/releaseDate:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
if (!version) throw new Error("No se encontró la versión del Aula en site-config.js.");
if (!releaseDate) throw new Error("No se encontró la fecha de entrega en site-config.js.");

const { model, report, catalogs } = global.SCOUT_PUBLIC_DATA;
// Este caso reservado permite comprobar, en pequeño, cada paso del ejemplo público.
const caso = catalogs[0].players.find((perfil) => perfil.id === "perfil-005");
if (!caso || !caso.synthetic) throw new Error("No se encontró el perfil sintético reservado para el ejemplo.");
const prediccionCaso = global.SCOUT_CORE.predict(caso, model);
const indicePrecision = model.features.findIndex((nombre) => nombre === "Precisión de pase ficticia");
const perfilesParaRango = catalogs.flatMap((catalogo) => catalogo.players);
const precisionRange = {
  minimo: Math.min(...perfilesParaRango.map((perfil) => perfil.x[indicePrecision])),
  maximo: Math.max(...perfilesParaRango.map((perfil) => perfil.x[indicePrecision])),
  inicial: caso.x[indicePrecision],
};
const casoConPrecisionMinima = { ...caso, x: caso.x.map((valor, indice) => indice === indicePrecision ? precisionRange.minimo : valor) };
const prediccionPrecisionMinima = global.SCOUT_CORE.predict(casoConPrecisionMinima, model);
const ejemploPasoAPaso = {
  perfil: caso.id,
  rol: caso.position,
  conjunto: "examen reservado; no se usó para ajustar el modelo",
  entradas: Object.fromEntries(model.features.map((nombre, indice) => [nombre, caso.x[indice]])),
  puntoPartida: model.intercept,
  aportes: prediccionCaso.factors.map(({ name, value }) => ({ nombre: name, pasesPor90: value })),
  estimacion: prediccionCaso.score,
  valorRegistrado: caso.metrics.passes,
  errorAbsoluto: Math.abs(caso.metrics.passes - prediccionCaso.score),
  nota: "Un solo perfil ficticio sirve para recorrer el cálculo; no representa el rendimiento medio del conjunto ni el fútbol real.",
};
const card = {
  ficha: "Ficha técnica del modelo didáctico de Línea de Pase",
  version,
  fecha: releaseDate,
  estado: "demostración educativa; no apta para decisiones sobre fútbol real",
  datos: {
    tipo: "sintéticos e inventados",
    perfiles: catalogs[0].players.length,
    procedencia: "generados de forma determinista por data.js; no proceden de partidos, jugadores, clubes ni proveedores",
    objetivo: "pases completados ficticios por 90 minutos",
    variables: model.features,
  },
  metodo: {
    algoritmo: "regresión lineal ordinaria",
    perfilesAjuste: 180,
    perfilesExamen: report.test.n,
    separacion: "cada cuarto perfil se reserva para el examen; la prueba no es temporal ni representa una población real",
    referencia: "media del resultado en los 180 perfiles de ajuste",
    huellaModeloSha256: model.sha256,
    variables: model.features.map((nombre, i) => ({
      nombre,
      mediaAjuste: model.means[i],
      escalaAjuste: model.scales[i],
      pesoEstandarizado: model.weights[i],
    })),
    intercepto: model.intercept,
  },
  ejemploPasoAPaso,
  exploracionInteractiva: {
    perfilBase: caso.id,
    entradaVariable: model.features[indicePrecision],
    rangoSintetico: { minimo: precisionRange.minimo, maximo: precisionRange.maximo },
    valorInicial: precisionRange.inicial,
    otrasEntradasFijas: Object.fromEntries(model.features.map((nombre, indice) => [nombre, caso.x[indice]]).filter(([nombre]) => nombre !== model.features[indicePrecision])),
    estimacionInicial: prediccionCaso.score,
    estimacionConValorMinimo: prediccionPrecisionMinima.score,
    nota: "La variación ilustra la respuesta de la fórmula; no hay un resultado observado para el perfil modificado y no mide habilidad futbolística.",
  },
  resultados: {
    unidadError: "pases ficticios por 90 minutos",
    examen: {
      perfiles: report.test.n,
      modelo: { mae: report.test.mae, rmse: report.test.rmse },
      referencia: { mae: report.baseline.mae, rmse: report.baseline.rmse },
      diagnosticos: report.diagnostics,
    },
    bandaDescriptiva: {
      coberturaObservada: report.coverage,
      casosDentro: Math.round(report.coverage * report.test.n),
      totalCasos: report.test.n,
      nota: "La banda usa el percentil 80 de los errores absolutos del ajuste. La cobertura observada no es una garantía ni un intervalo de confianza.",
    },
    precisionPublicada: "La web redondea las métricas a dos decimales; este archivo conserva el resultado numérico completo.",
  },
  limites: [
    "El generador incorpora de antemano una relación artificial entre entradas y resultado.",
    "Los perfiles no describen fútbol real y el examen no evalúa generalización a otras temporadas, competiciones o equipos.",
    "La comparación de errores no demuestra causalidad, utilidad para un club ni mejora de decisiones.",
    "No usar esta demostración para valorar, seleccionar o fichar futbolistas.",
    "No incluye datos ni derivados de StatsBomb ni de otros proveedores.",
  ],
  reproduccion: {
    comando: "node aula/pruebas/generar-ficha-modelo.cjs",
    datosYModelo: "aula/data.js",
    fichaExplicada: "aula/ficha-modelo.md",
  },
};

const output = path.join(root, "ficha-modelo.json");
fs.writeFileSync(output, `${JSON.stringify(card, null, 2)}\n`, "utf8");
console.log(`Ficha ${version} generada en aula/ficha-modelo.json.`);
