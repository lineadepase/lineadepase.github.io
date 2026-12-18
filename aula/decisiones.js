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
    filas.replaceChildren();
    const avisos = [];
    for (let i = 1; i < puntos.length; i++) {
      const r = modelo.estimar(datos, ...puntos[0], ...puntos[i]);
      const fila = document.createElement("tr");
      celda(fila, "th", nombres[i]);
      celda(fila, "td", formato.format(100 * r.probabilidad) + " %");
      celda(fila, "td", formato.format(100 * r.valor) + " puntos de valor");
      celda(fila, "td", formato.format(r.ejemplos));
      filas.append(fila);
      if (r.ejemplos < 30) avisos.push(String(i));
    }
    document.getElementById("aviso-decision").textContent = avisos.length
      ? "Poco apoyo histórico en las zonas del destino " + avisos.join(", ") + ". Las estimaciones pueden ser poco fiables."
      : "";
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
