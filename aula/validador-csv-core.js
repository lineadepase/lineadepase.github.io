// Lee y comprueba el formato didáctico del CSV sin depender del proveedor de datos.
(function (root) {
  "use strict";

  const ESQUEMA = root.ValidadorCsvEsquema
    || (typeof module !== "undefined" && module.exports ? require("./validador-csv-esquema.js") : null);
  if (!ESQUEMA) throw new Error("Carga el esquema CSV antes de iniciar el validador.");

  const COLUMNAS = ESQUEMA.columns;
  const OBLIGATORIAS = Object.entries(COLUMNAS).filter(([, detalle]) => detalle.required).map(([nombre]) => nombre);
  const OPCIONALES = Object.entries(COLUMNAS).filter(([, detalle]) => !detalle.required).map(([nombre]) => nombre);
  const PARES_OPCIONALES = Object.entries(COLUMNAS)
    .filter(([nombre, detalle]) => detalle.pairWith && nombre < detalle.pairWith)
    .map(([nombre, detalle]) => [nombre, detalle.pairWith]);
  const MAX_FILAS = ESQUEMA.limits.maxEventRows;
  const MAX_INCIDENCIAS_GUARDADAS = ESQUEMA.limits.maxStoredIssueDescriptions;

  function fueraDeRango(nombre, valor) {
    const detalle = COLUMNAS[nombre];
    return !Number.isFinite(valor)
      || (Number.isFinite(detalle.minimum) && valor < detalle.minimum)
      || (Number.isFinite(detalle.maximum) && valor > detalle.maximum);
  }

  // Elige el separador más frecuente de la primera fila, ignorando comillas.
  function detectarSeparador(texto) {
    const primeraLinea = String(texto).split(/\r?\n/, 1)[0] || "";
    let entreComillas = false;
    const recuento = Object.fromEntries(ESQUEMA.csv.delimiters.map((delimitador) => [delimitador, 0]));

    for (let i = 0; i < primeraLinea.length; i += 1) {
      const caracter = primeraLinea[i];
      if (caracter === '"' && primeraLinea[i + 1] === '"' && entreComillas) {
        i += 1;
      } else if (caracter === '"') {
        entreComillas = !entreComillas;
      } else if (!entreComillas && Object.prototype.hasOwnProperty.call(recuento, caracter)) {
        recuento[caracter] += 1;
      }
    }

    return Object.entries(recuento).sort((a, b) => b[1] - a[1])[0][0];
  }

  // Divide el fichero respetando separadores y saltos de línea dentro de comillas.
  function analizarCsv(texto, separador) {
    const filas = [];
    let fila = [];
    let campo = "";
    let entreComillas = false;
    let comillaCerrada = false;
    const entrada = String(texto).replace(/^\uFEFF/, "");

    function terminarFila() {
      fila.push(campo);
      if (!ESQUEMA.csv.skipBlankRows || fila.some((valor) => valor.trim() !== "")) filas.push(fila);
      fila = [];
      campo = "";
      comillaCerrada = false;
    }

    for (let i = 0; i < entrada.length; i += 1) {
      const caracter = entrada[i];

      if (entreComillas) {
        if (caracter === '"' && entrada[i + 1] === '"') {
          campo += '"';
          i += 1;
        } else if (caracter === '"') {
          entreComillas = false;
          comillaCerrada = true;
        } else {
          campo += caracter;
        }
        continue;
      }

      if (comillaCerrada) {
        if (caracter === separador) {
          fila.push(campo);
          campo = "";
          comillaCerrada = false;
        } else if (caracter === "\n" || caracter === "\r") {
          if (caracter === "\r" && entrada[i + 1] === "\n") i += 1;
          terminarFila();
        } else if (/\s/.test(caracter)) {
          // Acepta espacios finales habituales, pero no texto pegado a la celda.
        } else {
          throw new Error("Hay texto después de cerrar una celda entrecomillada.");
        }
        continue;
      }

      if (caracter === '"') {
        if (campo.length !== 0) throw new Error("Hay una comilla en una posición no válida.");
        entreComillas = true;
      } else if (caracter === separador) {
        fila.push(campo);
        campo = "";
      } else if (caracter === "\n" || caracter === "\r") {
        if (caracter === "\r" && entrada[i + 1] === "\n") i += 1;
        terminarFila();
      } else {
        campo += caracter;
      }
    }

    if (entreComillas) throw new Error("Hay una celda entre comillas que no se ha cerrado.");
    fila.push(campo);
    if (!ESQUEMA.csv.skipBlankRows || fila.some((valor) => valor.trim() !== "")) filas.push(fila);
    return filas;
  }

  function validarCsv(texto) {
    const incidencias = [];
    const conteo = { error: 0, aviso: 0 };
    const separador = detectarSeparador(texto);

    // Guarda solo una muestra manejable; los totales incluyen todas las incidencias.
    function registrar(nivel, fila, mensaje) {
      conteo[nivel] += 1;
      if (incidencias.length < MAX_INCIDENCIAS_GUARDADAS) incidencias.push({ nivel, fila, mensaje });
    }

    function resultado(filas) {
      const totalIncidencias = conteo.error + conteo.aviso;
      return {
        valido: conteo.error === 0,
        filas,
        separador,
        errores: conteo.error,
        avisos: conteo.aviso,
        totalIncidencias,
        incidenciasOmitidas: totalIncidencias - incidencias.length,
        incidencias,
      };
    }

    let filas;
    try {
      filas = analizarCsv(texto, separador);
    } catch (error) {
      registrar("error", 1, error.message);
      return resultado(0);
    }

    if (filas.length < 2) {
      registrar("error", 1, "Incluye una cabecera y al menos una fila de eventos.");
      return resultado(0);
    }
    if (filas.length - 1 > MAX_FILAS) {
      registrar("error", 1, `El límite de esta herramienta es ${MAX_FILAS.toLocaleString("es-ES")} filas de eventos.`);
      return resultado(filas.length - 1);
    }

    const cabeceras = filas[0].map((valor) => {
      let nombre = ESQUEMA.csv.trimHeaderWhitespace ? valor.trim() : valor;
      if (ESQUEMA.csv.headerCaseInsensitive) nombre = nombre.toLowerCase();
      return nombre;
    });
    const indices = new Map();
    cabeceras.forEach((cabecera, indice) => {
      if (!cabecera) registrar("error", 1, `La columna ${indice + 1} no tiene nombre.`);
      if (indices.has(cabecera)) registrar("error", 1, `La columna «${cabecera}» aparece más de una vez.`);
      else indices.set(cabecera, indice);
    });

    const faltantes = OBLIGATORIAS.filter((nombre) => !indices.has(nombre));
    if (faltantes.length) {
      registrar("error", 1, `Faltan columnas obligatorias: ${faltantes.join(", ")}.`);
      return resultado(filas.length - 1);
    }

    PARES_OPCIONALES.forEach(([primera, segunda]) => {
      if (indices.has(primera) !== indices.has(segunda)) {
        registrar("error", 1, `Las columnas opcionales «${primera}» y «${segunda}» deben aparecer juntas.`);
      }
    });

    const columnasConocidas = new Set([...OBLIGATORIAS, ...OPCIONALES]);
    const noRevisadas = cabeceras.filter((nombre) => nombre && !columnasConocidas.has(nombre));
    if (noRevisadas.length) {
      const muestra = noRevisadas.slice(0, 8).map((nombre) => `«${nombre}»`).join(", ");
      const resto = noRevisadas.length > 8 ? ` y ${noRevisadas.length - 8} más` : "";
      registrar("aviso", 1, `Estas columnas no se revisan: ${muestra}${resto}.`);
    }

    const vistos = new Set();
    filas.slice(1).forEach((valores, indiceFila) => {
      const numeroFila = indiceFila + 2;
      if (valores.length !== cabeceras.length) {
        registrar("error", numeroFila, `Tiene ${valores.length} celdas y la cabecera tiene ${cabeceras.length}.`);
        return;
      }

      OBLIGATORIAS.forEach((nombre) => {
        const valor = (valores[indices.get(nombre)] || "").trim();
        if (!valor) registrar("error", numeroFila, `Falta un valor en «${nombre}».`);
      });

      const leerNumero = (nombre) => {
        const bruto = (valores[indices.get(nombre)] || "").trim();
        const normalizado = ESQUEMA.csv.allowDecimalCommaInsideCell ? bruto.replace(",", ".") : bruto;
        return Number(normalizado);
      };
      const periodo = leerNumero("period");
      const minuto = leerNumero("minute");
      const x = leerNumero("x");
      const y = leerNumero("y");
      const periodoCfg = COLUMNAS.period;
      if (!Number.isInteger(periodo) || fueraDeRango("period", periodo)) {
        registrar("error", numeroFila, `«period» debe ser un entero entre ${periodoCfg.minimum} y ${periodoCfg.maximum}.`);
      }
      if (fueraDeRango("minute", minuto)) registrar("error", numeroFila, `«minute» debe estar entre ${COLUMNAS.minute.minimum} y ${COLUMNAS.minute.maximum}.`);
      if (fueraDeRango("x", x)) registrar("error", numeroFila, `«x» debe estar entre ${COLUMNAS.x.minimum} y ${COLUMNAS.x.maximum} metros.`);
      if (fueraDeRango("y", y)) registrar("error", numeroFila, `«y» debe estar entre ${COLUMNAS.y.minimum} y ${COLUMNAS.y.maximum} metros.`);

      const tieneFinX = indices.has("end_x") && (valores[indices.get("end_x")] || "").trim() !== "";
      const tieneFinY = indices.has("end_y") && (valores[indices.get("end_y")] || "").trim() !== "";
      if (tieneFinX !== tieneFinY) registrar("error", numeroFila, "«end_x» y «end_y» deben aparecer juntas o dejarse ambas vacías.");
      if (tieneFinX && fueraDeRango("end_x", leerNumero("end_x"))) registrar("error", numeroFila, `«end_x» debe estar entre ${COLUMNAS.end_x.minimum} y ${COLUMNAS.end_x.maximum} metros.`);
      if (tieneFinY && fueraDeRango("end_y", leerNumero("end_y"))) registrar("error", numeroFila, `«end_y» debe estar entre ${COLUMNAS.end_y.minimum} y ${COLUMNAS.end_y.maximum} metros.`);

      const clave = `${(valores[indices.get("match_id")] || "").trim()}\u0000${(valores[indices.get("event_id")] || "").trim()}`;
      if (vistos.has(clave)) registrar("error", numeroFila, "La combinación «match_id» + «event_id» está repetida.");
      vistos.add(clave);

      if (indices.has("player") && !(valores[indices.get("player")] || "").trim()) {
        registrar("aviso", numeroFila, "No se indica «player»; comprueba si esa ausencia es intencionada.");
      }
    });

    return resultado(filas.length - 1);
  }

  const api = {
    analizarCsv,
    detectarSeparador,
    validarCsv,
    columnasObligatorias: OBLIGATORIAS.slice(),
    maxFilas: MAX_FILAS,
    maxIncidenciasGuardadas: MAX_INCIDENCIAS_GUARDADAS,
  };
  root.ValidadorCsv = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
