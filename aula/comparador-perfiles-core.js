// Compara perfiles históricos de una misma demarcación con escalas comunes.
(function (raiz) {
  "use strict";
  function distancias(perfiles, referencia, enfoque = "equilibrado") {
    const grupo = perfiles.filter((p) => p.rol === referencia.rol);
    const campos = ["ajustada_contexto", "avances_90", "pases_90", ...[0, 1, 2].map((i) => "zona" + i)];
    const valor = (p, campo) => campo.startsWith("zona") ? p.zonas[Number(campo.slice(4))] : p[campo];
    const pesos = { equilibrado: [1, 1, 1, 1], progresion: [1, 3, 1, 1], volumen: [1, 1, 3, 1] }[enfoque]
      || [1, 1, 1, 1];
    const escalas = campos.map((campo) => {
      const valores = grupo.map((p) => valor(p, campo));
      const media = valores.reduce((a, b) => a + b, 0) / valores.length;
      return Math.sqrt(valores.reduce((a, b) => a + (b - media) ** 2, 0) / valores.length);
    });
    return grupo.filter((p) => p !== referencia).map((p) => {
      const diferencias = campos.map((campo, i) => escalas[i] > 0
        ? (valor(p, campo) - valor(referencia, campo)) / escalas[i] : 0);
      // Las tres zonas comparten un peso total para evitar que dominen la distancia.
      const bloques = [diferencias[0] ** 2, diferencias[1] ** 2, diferencias[2] ** 2,
        diferencias.slice(3).reduce((a, b) => a + b ** 2, 0) / 3];
      const distancia = Math.sqrt(bloques.reduce((total, b, i) => total + b * pesos[i], 0)
        / pesos.reduce((a, b) => a + b, 0));
      return { perfil: p, distancia };
    }).sort((a, b) => a.distancia - b.distancia || a.perfil.nombre.localeCompare(b.perfil.nombre, "es"));
  }
  const api = { distancias };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.COMPARADOR_PERFILES = api;
})(typeof window !== "undefined" ? window : globalThis);
