// Construye el campo y calcula las alternativas en el navegador.
(function () {
  "use strict";
  const datos = window.DECISIONES_DATOS, modelo = window.DECISIONES_CORE;
  const inicial = [[52, 50], [40, 50], [75, 20], [85, 65]];
  const nombres = ["Balón", "Destino 1", "Destino 2", "Destino 3"];
  const ns = "http://www.w3.org/2000/svg";
  const formato = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const controles = document.getElementById("controles-decision");
  const marcas = document.getElementById("marcas-decision");
  const filas = document.getElementById("resultados-decision");
  let puntos = inicial.map((p) => p.slice());
  function svg(tipo, atributos, texto) {
    const nodo = document.createElementNS(ns, tipo);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  }
  function posicion(p) { return [3 + .94 * p[0], 3 + .58 * p[1]]; }
  function celda(fila, tipo, texto) {
    const c = document.createElement(tipo);
    if (tipo === "th") c.scope = "row";
    c.textContent = texto;
    fila.append(c);
  }
  const validacion = window.VALIDACION_DECISIONES;
  const comparacion = window.COMPARACION_MODELOS;
  const secuencias = window.SECUENCIAS_PASES;
  const estilos = window.ESTILOS_PASES;
  const contexto = window.CONTEXTO_COLECTIVO.ligas;
  const ajusteRival = window.AJUSTE_RIVAL.ligas;
  const ligaContexto = document.getElementById("liga-contexto");
  const ventanasModelo = window.VENTANAS_PASES.ventanas;
  document.getElementById("ventanas-validacion").textContent = "Brier por ventana de ajuste · "
    + Object.entries(ventanasModelo).map(([s, r]) => s + " s: " + decimal.format(r.brier)).join(" · ") + ".";
  const ligaEstilos = document.getElementById("liga-estilos");
  const coste = document.getElementById("coste-perdida");
  const diagnostico = window.DIAGNOSTICO_PASES;
  const ligaDiagnostico = document.getElementById("liga-diagnostico");
  const grupoDiagnostico = document.getElementById("grupo-diagnostico");
  const modeloElegido = document.getElementById("modelo-decision");
  const tipoLiga = document.getElementById("tipo-liga");
  const liga = document.getElementById("liga-decision");
  const porcentaje = (n) => formato.format(100 * n) + " %";
  const intervalo = (r) => r.map((n) => formato.format(100 * n)).join(" a ") + " pp";
  function filaTabla(tabla, nombre, valores) {
    const fila = document.createElement("tr");
    celda(fila, "th", nombre);
    valores.forEach((v) => celda(fila, "td", v));
    tabla.append(fila);
  }
  function mostrarContexto() {
    const r = contexto[ligaContexto.value], tabla = document.getElementById("contexto-tabla");
    tabla.replaceChildren();
    for (const e of r.estados) {
      filaTabla(tabla, e.estado, [e.sede, formato.format(e.pases), porcentaje(e.acierto), formato.format(e.avance)]);
    }
    document.getElementById("contexto-resumen").textContent = formato.format(r.partidos)
      + " partidos con marcador reconciliado. De " + formato.format(r.recuperaciones)
      + " retornos observados, " + formato.format(r.con_tiro) + " ("
      + porcentaje(r.proporcion_tiro || 0) + ") incluyeron un tiro en la secuencia definida.";
    document.getElementById("estabilidad-contexto").textContent = "Estabilidad del avance · "
      + r.estabilidad.equipos + " equipos. Correlación de rangos "
      + (r.estabilidad.rho === null ? "sin datos" : formato.format(r.estabilidad.rho))
      + ". Cambio absoluto medio " + formato.format(r.estabilidad.cambio_absoluto || 0) + " unidades.";
    const amenaza = ajusteRival[ligaContexto.value].amenaza_retorno;
    const rival = ajusteRival[ligaContexto.value];
    document.getElementById("intervalo-rival").textContent = "Diferencia de error cuadrático por partido, con rival menos sin rival · "
      + decimal.format(rival.diferencia_error_cuadratico) + ". Intervalo orientativo del 95 % "
      + rival.intervalo_95.map(n => decimal.format(n)).join(" a ")
      + ". Si incluye cero, la mejora resulta incierta en esta muestra.";
    document.getElementById("amenaza-retorno").textContent = formato.format(amenaza.con_zona)
      + " de " + formato.format(amenaza.retornos) + " retornos tienen zona disponible. Valor espacial medio "
      + (amenaza.valor_medio === null ? "sin datos" : decimal.format(amenaza.valor_medio)) + ".";
  }
  for (const [clave, nombre] of [["Spain", "LaLiga"], ["Italy", "Serie A"], ["England", "Premier League"],
    ["France", "Ligue 1"], ["Germany", "Bundesliga"]]) {
    const r = ajusteRival[clave];
    filaTabla(document.getElementById("ajuste-rival-tabla"), nombre, [formato.format(r.partidos_prueba),
      decimal.format(r.rmse_sin_rival), decimal.format(r.rmse_con_rival)]);
  }
  ligaContexto.addEventListener("change", mostrarContexto);
  mostrarContexto();
  function mostrarEstilos() {
    const r = estilos.ligas[ligaEstilos.value];
    const ventanas = document.getElementById("ventanas-tabla");
    const patrones = document.getElementById("patrones-tabla");
    ventanas.replaceChildren(); patrones.replaceChildren();
    for (const [t, v] of Object.entries(r.ventanas)) {
      filaTabla(ventanas, t + " s", [formato.format(v.pares), v.acierto === null ? "—" : porcentaje(v.acierto),
        v.segundos_medios === null ? "—" : formato.format(v.segundos_medios) + " s"]);
    }
    r.patrones.forEach((v, i) => filaTabla(patrones, ["Menor avance", "Avance intermedio", "Mayor avance"][i],
      [v.equipos_partido, ...[v.avance, v.distancia, v.anchura].map((n) => n === null ? "—" : formato.format(n))]));
    const p = r.recuperaciones;
    document.getElementById("recuperaciones-resumen").textContent = formato.format(p.retornos)
      + " retornos observados tras " + formato.format(p.perdidas) + " pases fallidos. Proporción "
      + (p.proporcion === null ? "sin datos" : porcentaje(p.proporcion)) + ". Tiempo mediano "
      + (p.segundos_medianos === null ? "sin datos" : formato.format(p.segundos_medianos) + " s") + ".";
  }
  ligaEstilos.addEventListener("change", mostrarEstilos);
  mostrarEstilos();
  for (const [clave, nombre] of [["Spain", "LaLiga"], ["Italy", "Serie A"], ["England", "Premier League"],
    ["France", "Ligue 1"], ["Germany", "Bundesliga"]]) {
    const r = secuencias.ligas[clave], e = r.estabilidad;
    filaTabla(document.getElementById("secuencias-tabla"), nombre, [decimal.format(r.sin_contexto),
      decimal.format(r.con_contexto), e.mejora + " de " + e.partidos,
      decimal.format(e.diferencia_media) + " (" + e.intervalo.map((n) => decimal.format(n)).join(" a ") + ")"]);
  }
  document.getElementById("estabilidad-equipos").textContent = "Equipos con menor error al añadir contexto · "
    + [["Spain", "LaLiga"], ["Italy", "Serie A"], ["England", "Premier League"], ["France", "Ligue 1"], ["Germany", "Bundesliga"]]
      .map(([clave, nombre]) => nombre + " " + secuencias.ligas[clave].equipos.mejora + "/" + secuencias.ligas[clave].equipos.equipos)
      .join(" · ") + ". Los equipos tienen muestras distintas.";
  coste.addEventListener("change", () => mostrar());
  function mostrarDiagnostico() {
    const tabla = document.getElementById("tabla-diagnostico");
    const origen = diagnostico.ligas[ligaDiagnostico.value].solo_origen;
    document.getElementById("comparacion-origen").textContent = "En esta liga, Brier solo con origen "
      + decimal.format(origen.brier) + " y con destino " + decimal.format(origen.con_destino)
      + ". Un valor menor indica menos error.";
    tabla.replaceChildren();
    for (const d of diagnostico.ligas[ligaDiagnostico.value][grupoDiagnostico.value]) {
      filaTabla(tabla, d.tramo, d.publicable
        ? [formato.format(d.pases), porcentaje(d.previsto), porcentaje(d.observado),
          formato.format(100 * (d.observado - d.previsto)) + " pp (" + intervalo(d.diferencia_95) + ")", decimal.format(d.brier)]
        : ["Grupo pequeño", "—", "—", "—", "—"]);
    }
  }
  ligaDiagnostico.addEventListener("change", mostrarDiagnostico);
  grupoDiagnostico.addEventListener("change", mostrarDiagnostico);
  mostrarDiagnostico();
  document.getElementById("ver-caso").addEventListener("click", () => {
    const entrada = document.getElementById("caso-estimacion");
    const salida = document.getElementById("resultado-caso");
    if (!entrada.checkValidity() || entrada.value === "") {
      salida.textContent = "Escribe un porcentaje entre 0 y 100.";
      return;
    }
    const d = diagnostico.ligas.Spain.distancias[Number(document.getElementById("caso-distancia").value)];
    salida.textContent = d.publicable
      ? "Tu estimación fue " + entrada.value + " %. Se completó el " + porcentaje(d.observado)
        + " de " + formato.format(d.pases) + " pases en " + d.partidos + " partidos. El modelo estimó "
        + porcentaje(d.previsto) + " de media. Las diferencias pueden depender del contexto."
      : "Este grupo tiene pocos ejemplos para mostrar un resumen.";
  });
  function mostrarTipos() {
    const tabla = document.getElementById("tipos-decision");
    tabla.replaceChildren();
    for (const t of comparacion.resultados[tipoLiga.value].tipos) {
      filaTabla(tabla, t.tipo, [formato.format(t.pases), porcentaje(t.observado),
        porcentaje(t.previsto), decimal.format(t.brier)]);
    }
  }
  for (const [clave, nombre] of [["Spain", "LaLiga"], ["Italy", "Serie A"], ["England", "Premier League"],
    ["France", "Ligue 1"], ["Germany", "Bundesliga"]]) {
    const r = comparacion.resultados[clave], m = r.modelos;
    const [d, inferior, superior] = r.comparacion;
    filaTabla(document.getElementById("comparacion-modelos"), nombre, [decimal.format(m.logistica.brier),
      decimal.format(m.impulso_calibrado.brier), decimal.format(m.impulso_calibrado.auc),
      decimal.format(d) + " (" + decimal.format(inferior) + " a " + decimal.format(superior) + ")"]);
  }
  tipoLiga.addEventListener("change", mostrarTipos);
  mostrarTipos();
  modeloElegido.addEventListener("change", () => mostrar());
  function mostrarValidacion() {
    const grupo = validacion[liga.value];
    const historial = document.getElementById("historial-decision");
    const calibracion = document.getElementById("calibracion-tabla");
    const equipos = document.getElementById("equipos-decision");
    historial.replaceChildren(); calibracion.replaceChildren(); equipos.replaceChildren();
    const curva = document.getElementById("puntos-curva");
    curva.replaceChildren();
    for (const banda of grupo.probabilidades) {
      if (!banda.pases) continue;
      const punto = svg("circle", { cx: 42 + 258 * banda.previsto, cy: 235 - 223 * banda.observado, r: 4 });
      const titulo = svg("title", {}, "Previsto " + porcentaje(banda.previsto) + ", observado " + porcentaje(banda.observado));
      punto.append(titulo);
      curva.append(punto);
    }
    puntos.slice(1).forEach((p, i) => {
      const dato = grupo.parejas[modelo.apoyo(...puntos[0])][modelo.apoyo(...p)];
      filaTabla(historial, nombres[i + 1], dato
        ? [formato.format(dato.pases), porcentaje(dato.observado), porcentaje(dato.previsto)]
        : ["Menos de 50", "Sin resumen", "Sin resumen"]);
    });
    for (const d of grupo.distancias) {
      if (!d.pases) { filaTabla(calibracion, d.tramo, ["0", "—", "—", "—"]); continue; }
      filaTabla(calibracion, d.tramo, [formato.format(d.pases), porcentaje(d.previsto),
        porcentaje(d.observado), d.diferencia_95.length ? intervalo(d.diferencia_95) : "Sin intervalo"]);
    }
    for (const e of grupo.equipos) {
      filaTabla(equipos, e.equipo, [e.partidos, porcentaje(e.previsto), porcentaje(e.observado),
        formato.format(100 * e.diferencia) + " pp (" + intervalo(e.intervalo_95) + ")"]);
    }
  }
  liga.addEventListener("change", mostrarValidacion);
  document.getElementById("revelar-decision").addEventListener("click", () => {
    const opcion = document.querySelector('input[name="opcion"]:checked');
    const respuesta = document.getElementById("respuesta-decision");
    respuesta.textContent = !opcion ? "Elige una opción para continuar."
      : opcion.value === "contexto" ? "La posición de compañeros y rivales ayudaría a valorar las opciones. El modelo solo conoce la geometría del pase."
      : "Ese pase puede tener sentido según la jugada. Para valorar la elección también hacen falta las posiciones de compañeros y rivales. Prueba los tres destinos en el campo.";
  });
  function mostrar() {
    marcas.replaceChildren();
    const [x, y] = posicion(puntos[0]);
    for (let i = 1; i < puntos.length; i++) {
      const [u, v] = posicion(puntos[i]);
      marcas.append(svg("line", { x1:x, y1:y, x2:u, y2:v, class:"trayectoria" }));
    }
    for (let i = 0; i < puntos.length; i++) {
      const [cx, cy] = posicion(puntos[i]);
      marcas.append(svg("circle", { cx, cy, r:2.2, class:"marca" + (i === 0 ? " marca-balon" : "") }),
        svg("text", { x:cx, y:cy }, i === 0 ? "B" : String(i)));
    }
    mostrarValidacion();
    filas.replaceChildren();
    const sensibilidad = document.getElementById("sensibilidad-tabla");
    sensibilidad.replaceChildren();
    const avisos = [];
    for (let i = 1; i < puntos.length; i++) {
      const r = modelo.estimar(datos, ...puntos[0], ...puntos[i],
        modeloElegido.value === "impulso" ? comparacion.motor : undefined);
      const fila = document.createElement("tr");
      celda(fila, "th", nombres[i]);
      celda(fila, "td", formato.format(100 * r.probabilidad) + " %");
      celda(fila, "td", formato.format(100 * r.valor) + " puntos de valor");
      celda(fila, "td", formato.format(r.ejemplos));
      filas.append(fila);
      filaTabla(sensibilidad, nombres[i], [formato.format(100 * r.valor - (1 - r.probabilidad) * Number(coste.value)) + " puntos"]);
      if (r.ejemplos < 30) avisos.push(String(i));
    }
    document.getElementById("aviso-decision").textContent = avisos.length
      ? "Poco apoyo histórico en las zonas del destino " + avisos.join(", ") + ". Las estimaciones pueden ser poco fiables."
      : "";
    const referencias = diagnostico.ligas.Spain.distancias;
    const bandas = [15, 30, 50, 75, Infinity];
    const lectura = document.getElementById("referencia-incertidumbre");
    lectura.replaceChildren();
    puntos.slice(1).forEach((p, i) => {
      const distancia = Math.hypot(p[0] - puntos[0][0], p[1] - puntos[0][1]);
      const d = referencias[bandas.findIndex((limite) => distancia < limite)];
      const item = document.createElement("li");
      item.textContent = nombres[i + 1] + " · " + (d.publicable
        ? "En LaLiga, distancia " + d.tramo + " hubo " + formato.format(d.pases) + " pases, con "
          + porcentaje(d.observado) + " de acierto y " + porcentaje(d.previsto) + " previsto."
        : "Sin suficientes pases para resumir esta distancia.");
      lectura.append(item);
    });
  }
  function crearControles() {
    controles.replaceChildren();
    puntos.forEach((p, i) => {
      const grupo = document.createElement("fieldset");
      const titulo = document.createElement("legend");
      titulo.textContent = nombres[i];
      grupo.append(titulo);
      ["Avance", "Anchura"].forEach((nombre, eje) => {
        const etiqueta = document.createElement("label");
        const salida = document.createElement("output");
        const entrada = document.createElement("input");
        entrada.type = "range"; entrada.min = "0"; entrada.max = "100"; entrada.step = "1";
        entrada.id = "coord-" + i + "-" + nombre;
        entrada.value = p[eje];
        etiqueta.htmlFor = entrada.id;
        etiqueta.append(nombre + " ", salida);
        salida.setAttribute("for", entrada.id);
        salida.value = entrada.value;
        entrada.addEventListener("input", () => {
          puntos[i][eje] = Number(entrada.value);
          salida.value = entrada.value;
          mostrar();
        });
        grupo.append(etiqueta, entrada);
      });
      controles.append(grupo);
    });
  }
  const tabla = document.getElementById("metricas-decision");
  for (const [clave, nombre] of [["temporal", "LaLiga, fechas posteriores"], ["serie_a", "Serie A"]]) {
    const m = datos[clave], fila = document.createElement("tr");
    celda(fila, "th", nombre);
    for (const valor of [m.partidos, decimal.format(m.brier), decimal.format(m.brier_referencia), decimal.format(m.auc)]) {
      celda(fila, "td", valor);
    }
    tabla.append(fila);
  }
  document.getElementById("reiniciar-decision").addEventListener("click", () => {
    puntos = inicial.map((p) => p.slice());
    crearControles();
    mostrar();
    document.getElementById("reiniciar-decision").focus();
  });
  crearControles();
  mostrar();
})();
