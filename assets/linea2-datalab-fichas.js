(function () {
  'use strict';
  const jsonButton = document.getElementById('datalab-ficha-json');
  const csvButton = document.getElementById('datalab-ficha-csv');
  if (!jsonButton || !csvButton || !globalThis.LDP2) return;
  const $ = id => document.getElementById(id);
  const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 6 });
  const pct = value => number.format(value * 100) + ' %';
  const assumptions = 'Experimento didáctico; probabilidades introducidas como supuestos; no estima xG real, talento ni el resultado de un partido.';
  const distribution = values => values.map((probability, goals) => ({ goles: goals, probabilidad: probability }));

  function collect() {
    const n = Number($('tiros').value), p = Number($('prob').value) / 100;
    const outcomes = globalThis.LDP2.distribution(n, p);
    const sampleN = Number($('muestra-tiros').value), sampleGoals = Number($('muestra-goles').value);
    const interval = globalThis.LDP2.wilson(sampleGoals, sampleN);
    const scenarios = ['a', 'b'].map(code => {
      const shots = Number($('escenario-' + code + '-n').value);
      const probability = Number($('escenario-' + code + '-p').value) / 100;
      const result = globalThis.LDP2.scenario(shots, probability);
      return { nombre: code.toUpperCase(), remates: shots, probabilidadPorRemate: probability,
        golesEsperados: result.expected, probabilidadDeAlMenosUnGol: result.atLeastOne };
    });
    const sequence = [...document.querySelectorAll('#secuencia-controles input[type="range"]')]
      .map(input => Number(input.value) / 100);
    const sequenceDistribution = globalThis.LDP2.variedDistribution(sequence);
    return {
      version: 1,
      proyecto: 'Línea de Pase · DataLab',
      generado: new Date().toISOString(),
      aviso: 'Fichas didácticas con parámetros elegidos en esta sesión. No contienen datos de partidos ni valores de un proveedor.',
      experimentos: [
        { id: 'probabilidad-al-menos-un-gol', titulo: '¿Cuántas ocasiones necesitas?', parametros: { remates: n, probabilidadPorRemate: p },
          formula: '1 − (1 − p)^n', resultados: { golesEsperados: n * p, probabilidadDeAlMenosUnGol: 1 - (1 - p) ** n },
          supuestos: 'Remates independientes con una probabilidad idéntica p. ' + assumptions },
        { id: 'distribucion-binomial', titulo: 'El promedio no es un destino', parametros: { remates: n, probabilidadPorRemate: p },
          formula: 'P(X = k) = C(n,k) · p^k · (1 − p)^(n−k)', resultados: distribution(outcomes),
          supuestos: 'Distribución binomial exacta de remates independientes e idénticos. ' + assumptions },
        { id: 'intervalo-wilson', titulo: '¿Cuánto sabes con pocos remates?', parametros: { remates: sampleN, golesObservados: sampleGoals },
          formula: 'Intervalo de Wilson bilateral al 95 % para una proporción binomial.',
          resultados: { tasaObservada: interval.rate, limiteInferior: interval.low, limiteSuperior: interval.high, nivelNominal: 0.95 },
          supuestos: 'Ensayos independientes con probabilidad común. El 95 % es cobertura nominal a largo plazo, no probabilidad de este intervalo concreto. ' + assumptions },
        { id: 'comparacion-escenarios', titulo: 'Mismo xG, distinta historia', parametros: scenarios,
          formula: 'E[X] = n · p; P(X ≥ 1) = 1 − (1 − p)^n.', resultados: scenarios,
          supuestos: 'Dentro de cada escenario, remates independientes con probabilidad constante. No incluye rivales, tiempo, posesiones o dificultad variable. ' + assumptions },
        { id: 'secuencia-poisson-binomial', titulo: 'Construye tu secuencia de remates', parametros: { probabilidadesPorRemate: sequence },
          formula: 'Esperanza = Σpᵢ; distribución de Poisson-binomial para probabilidades individuales.',
          resultados: { golesEsperados: sequence.reduce((sum, value) => sum + value, 0),
            probabilidadDeAlMenosUnGol: 1 - sequenceDistribution[0], distribucion: distribution(sequenceDistribution) },
          supuestos: 'Probabilidades individuales introducidas por quien usa la herramienta; se supone independencia. ' + assumptions }
      ]
    };
  }

  function download(content, mime, filename) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = document.createElement('a');
    link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function csv(book) {
    const rows = [['Experimento', 'Parámetros (JSON)', 'Fórmula', 'Resultados (JSON)', 'Supuestos y límites']];
    for (const item of book.experimentos) rows.push([item.titulo, JSON.stringify(item.parametros), item.formula,
      JSON.stringify(item.resultados), item.supuestos]);
    const cell = value => '"' + String(value).replace(/"/g, '""') + '"';
    return '\ufeff' + rows.map(row => row.map(cell).join(';')).join('\r\n') + '\r\n';
  }
  jsonButton.addEventListener('click', () => {
    download(JSON.stringify(collect(), null, 2), 'application/json;charset=utf-8', 'linea-de-pase-datalab-cuaderno.json');
    $('datalab-ficha-estado').textContent = 'Cuaderno reproducible descargado con cinco experimentos y sus supuestos.';
  });
  csvButton.addEventListener('click', () => {
    download(csv(collect()), 'text/csv;charset=utf-8', 'linea-de-pase-datalab-resumen.csv');
    $('datalab-ficha-estado').textContent = 'Resumen CSV descargado con cinco experimentos, parámetros y resultados.';
  });
})();
