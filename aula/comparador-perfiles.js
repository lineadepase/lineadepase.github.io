// Los filtros y las comparaciones se resuelven localmente en el navegador.
(function () {
  "use strict";
  const datos = window.PERFILES_PASE;
  const core = window.COMPARADOR_PERFILES;
  const selector = document.getElementById("referencia");
  const rol = document.getElementById("rol-comparador");
  const enfoque = document.getElementById("enfoque");
  const tabla = document.getElementById("comparaciones");
  const estado = document.getElementById("estado-comparador");
  const guardar = document.getElementById("guardar-perfil");
  const vaciar = document.getElementById("vaciar-lista");
  const lista = document.getElementById("lista-observacion");
  const estadoLista = document.getElementById("estado-lista");
  const imprimir = document.getElementById("imprimir-lista");
  const listaImpresion = document.getElementById("lista-impresion");
  let guardados = [];
  const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
  const signo = (v) => (v > 0 ? "+" : "") + numero.format(v);
  const decimal = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
  const evaluacion = datos.evaluacion_contexto;
  const metricas = document.getElementById("metricas-contexto");
  for (const [clave, etiqueta] of [["origen", "Solo origen"], ["contexto", "Origen, equipo y tipo"]]) {
    const fila = document.createElement("tr");
    const titulo = document.createElement("th");
    titulo.scope = "row";
    titulo.textContent = etiqueta;
    fila.append(titulo);
    for (const campo of ["brier", "log_loss", "auc"]) {
      const celda = document.createElement("td");
      celda.textContent = decimal.format(evaluacion[clave][campo]);
      fila.append(celda);
    }
    metricas.append(fila);
  }
  document.getElementById("diferencia-contexto").textContent =
    "Contexto menos origen " + decimal.format(evaluacion.diferencia_brier_por_partido) +
    ". Intervalo orientativo del 95 % " + evaluacion.intervalo_95.map((v) => decimal.format(v)).join(" a ") + ".";
  let opciones = [];
  function mostrar() {
    tabla.replaceChildren();
    const referencia = opciones[Number(selector.value)];
    if (!referencia) return;
    const similares = core.distancias(datos.perfiles, referencia, enfoque.value).slice(0, 5);
    for (const [p, distancia] of [[referencia, 0], ...similares.map((s) => [s.perfil, s.distancia])]) {
      const tr = document.createElement("tr");
      const nombre = document.createElement("th");
      nombre.scope = "row";
      nombre.textContent = p.nombre + (p === referencia ? " · Referencia" : "") + " · " + p.equipos.join(" / ");
      tr.append(nombre);
      for (const valor of [numero.format(distancia), signo(p.ajustada_contexto) + " pp",
        signo(p.intervalo_contexto[0]) + " a " + signo(p.intervalo_contexto[1]) + " pp",
        numero.format(p.pases_90), numero.format(p.avances_90),
        p.zonas.map((z) => numero.format(z) + " %").join(" / "), numero.format(p.minutos)]) {
        const celda = document.createElement("td");
        celda.textContent = valor;
        tr.append(celda);
      }
      tabla.append(tr);
    }
    estado.textContent = "Referencia " + referencia.nombre + ". Se muestran los cinco perfiles más próximos de su demarcación.";
  }
  function cambiarRol() {
    opciones = datos.perfiles.filter((p) => p.rol === rol.value)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es") || a.equipos.join().localeCompare(b.equipos.join()));
    selector.replaceChildren(...opciones.map((p, i) => {
      const opcion = document.createElement("option");
      opcion.value = String(i);
      opcion.textContent = p.nombre + " · " + p.equipos.join(" / ");
      return opcion;
    }));
    mostrar();
  }
  function mostrarLista(mensaje = "") {
    lista.replaceChildren();
    listaImpresion.replaceChildren();
    for (const entrada of guardados) {
      const p = entrada.perfil;
      const elemento = document.createElement("li");
      elemento.append(document.createTextNode(p.nombre + " · " + p.equipos.join(" / ") + " "));
      const etiqueta = document.createElement("label");
      etiqueta.textContent = "Nota de vídeo para " + p.nombre;
      const nota = document.createElement("textarea");
      nota.maxLength = 500;
      nota.value = entrada.nota;
      nota.addEventListener("input", () => { entrada.nota = nota.value; });
      etiqueta.append(nota);
      elemento.append(etiqueta);
      const lineaImpresion = document.createElement("li");
      const actualizarNota = () => { lineaImpresion.textContent = p.nombre + " · " + (entrada.nota || "Sin nota"); };
      nota.addEventListener("input", actualizarNota);
      actualizarNota();
      listaImpresion.append(lineaImpresion);
      const quitar = document.createElement("button");
      quitar.type = "button";
      quitar.className = "secondary";
      quitar.textContent = "Quitar";
      quitar.setAttribute("aria-label", "Quitar " + p.nombre);
      quitar.addEventListener("click", () => {
        guardados = guardados.filter((otro) => otro !== entrada);
        mostrarLista("Perfil retirado.");
      });
      elemento.append(quitar);
      lista.append(elemento);
    }
    vaciar.hidden = !guardados.length;
    imprimir.hidden = !guardados.length;
    estadoLista.textContent = mensaje || "Perfiles en la lista " + guardados.length + " de 5.";
  }
  guardar.addEventListener("click", () => {
    const p = opciones[Number(selector.value)];
    if (!p) return;
    if (guardados.some((entrada) => entrada.perfil === p)) return mostrarLista("El perfil ya está en la lista.");
    if (guardados.length >= 5) return mostrarLista("La lista está completa. Quita un perfil para añadir otro.");
    guardados.push({ perfil: p, nota: "" });
    mostrarLista("Perfil añadido. " + guardados.length + " de 5.");
  });
  vaciar.addEventListener("click", () => { guardados = []; mostrarLista("Lista vaciada."); });
  imprimir.addEventListener("click", () => {
    document.body.classList.add("imprimir-observacion");
    try { window.print(); } finally { document.body.classList.remove("imprimir-observacion"); }
  });
  rol.addEventListener("change", cambiarRol);
  selector.addEventListener("change", mostrar);
  enfoque.addEventListener("change", mostrar);
  cambiarRol();
  mostrarLista();
})();
