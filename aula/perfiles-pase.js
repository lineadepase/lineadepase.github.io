// La comparación se realiza en el navegador con resúmenes históricos agregados.
(function () {
  "use strict";
  const datos = window.PERFILES_PASE;
  const rol = document.getElementById("rol");
  const orden = document.getElementById("orden");
  const buscar = document.getElementById("buscar");
  const minutos = document.getElementById("minutos-minimos");
  const filas = document.getElementById("filas-perfiles");
  const estado = document.getElementById("estado-perfiles");
  const mas = document.getElementById("mas-perfiles");
  const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
  const normalizar = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const signo = (valor) => (valor > 0 ? "+" : "") + numero.format(valor);
  let limite = 15;

  function mostrar() {
    if (!datos || !Array.isArray(datos.perfiles)) {
      estado.textContent = "No se pudieron cargar los perfiles.";
      mas.hidden = true;
      return;
    }
    const consulta = normalizar(buscar.value.trim());
    const minimo = Math.max(datos.min_minutos, Number(minutos.value) || datos.min_minutos);
    const perfiles = datos.perfiles.filter((p) => p.rol === rol.value && p.minutos >= minimo && normalizar(p.nombre).includes(consulta))
      .sort((a, b) => b[orden.value] - a[orden.value] || a.nombre.localeCompare(b.nombre, "es"));
    filas.replaceChildren();
    for (const p of perfiles.slice(0, limite)) {
      const tr = document.createElement("tr");
      const nombre = document.createElement("th");
      nombre.scope = "row";
      nombre.textContent = p.nombre + " · " + p.equipos.join(" / ");
      tr.append(nombre);
      for (const valor of [numero.format(p.minutos), numero.format(p.pases), numero.format(p.acierto) + " %",
        signo(p.ajustada) + " pp", signo(p.intervalo[0]) + " a " + signo(p.intervalo[1]) + " pp",
        signo(p.ajustada_contexto) + " pp",
        numero.format(p.avances_90)]) {
        const celda = document.createElement("td");
        celda.textContent = valor;
        tr.append(celda);
      }
      filas.append(tr);
    }
    estado.textContent = perfiles.length
      ? "Se muestran " + Math.min(limite, perfiles.length) + " de " + perfiles.length + " perfiles."
      : "No hay perfiles que coincidan con la búsqueda.";
    mas.hidden = limite >= perfiles.length;
  }
  for (const control of [rol, orden, buscar, minutos]) {
    control.addEventListener(control === buscar || control === minutos ? "input" : "change", () => {
      limite = 15;
      mostrar();
    });
  }
  mas.addEventListener("click", () => { limite += 15; mostrar(); });
  mostrar();
})();
