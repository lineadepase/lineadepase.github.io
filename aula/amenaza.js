// Presenta la cuadrícula y los resúmenes históricos sin enviar consultas.
(function () {
  "use strict";
  const datos = window.AMENAZA_DATOS;
  const rejilla = document.getElementById("rejilla");
  const valor = document.getElementById("valor-zona");
  const rol = document.getElementById("rol-amenaza");
  const buscar = document.getElementById("buscar-amenaza");
  const filas = document.getElementById("filas-amenaza");
  const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 4 });
  const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const maximo = Math.max(...datos.valores);
  const botones = [];
  function seleccionar(i) {
    botones.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    valor.textContent = "Zona " + (Math.floor(i / datos.rejilla.y) + 1) + " de 8 desde la portería propia, fila "
      + (i % datos.rejilla.y + 1) + " de 6. Valor estimado " + numero.format(100 * datos.valores[i]) + " %.";
  }
  for (let fila = 0; fila < datos.rejilla.y; fila++) {
    for (let columna = 0; columna < datos.rejilla.x; columna++) {
      const i = columna * datos.rejilla.y + fila;
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "zona-amenaza nivel-" + Math.min(5, Math.floor(5 * datos.valores[i] / maximo));
      boton.textContent = numero.format(100 * datos.valores[i]) + " %";
      boton.setAttribute("aria-label", "Zona " + (columna + 1) + ", fila " + (fila + 1) + ", " + boton.textContent);
      boton.addEventListener("click", () => seleccionar(i));
      botones[i] = boton;
      rejilla.append(boton);
    }
  }
  seleccionar(0);
  function mostrar() {
    filas.replaceChildren();
    const consulta = normalizar(buscar.value.trim());
    const perfiles = datos.perfiles.filter((p) => p.rol === rol.value && normalizar(p.nombre).includes(consulta))
      .sort((a, b) => b.amenaza_90 - a.amenaza_90 || a.nombre.localeCompare(b.nombre, "es"));
    for (const p of perfiles) {
      const tr = document.createElement("tr");
      const nombre = document.createElement("th");
      nombre.scope = "row";
      nombre.textContent = p.nombre + " · " + p.equipos.join(" / ");
      tr.append(nombre);
      for (const v of [p.minutos, p.validos, numero.format(p.amenaza_90),
        p.intervalo_95.map((x) => numero.format(x)).join(" a ")]) {
        const celda = document.createElement("td");
        celda.textContent = v;
        tr.append(celda);
      }
      filas.append(tr);
    }
    document.getElementById("estado-amenaza").textContent = perfiles.length + " perfiles encontrados.";
  }
  rol.addEventListener("change", mostrar);
  buscar.addEventListener("input", mostrar);
  mostrar();
  const tabla = document.getElementById("metricas-amenaza");
  for (const [clave, etiqueta] of [["evaluacion_temporal", "LaLiga, fechas posteriores"], ["evaluacion_italia", "Serie A"]]) {
    const m = datos[clave], tr = document.createElement("tr"), th = document.createElement("th");
    th.scope = "row";
    th.textContent = etiqueta;
    tr.append(th);
    for (const v of [m.partidos, m.amenaza.brier, m.referencia_zona.brier, m.amenaza.auc]) {
      const td = document.createElement("td");
      td.textContent = numero.format(v);
      tr.append(td);
    }
    tabla.append(tr);
  }
})();
