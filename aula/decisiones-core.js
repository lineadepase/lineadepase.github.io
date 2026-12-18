// Cálculos locales para escenarios hipotéticos sobre un campo normalizado.
(function (raiz) {
  "use strict";
  function variables(x, y, u, v) {
    const dx = u - x, dy = v - y;
    return [x, y, dx, dy, Math.abs(dy), Math.hypot(dx, dy), dx * dx / 100, dy * dy / 100];
  }
  function zona(x, y) {
    return Math.min(7, Math.max(0, Math.floor(x * 8 / 100))) * 6
      + Math.min(5, Math.max(0, Math.floor(y * 6 / 100)));
  }
  function apoyo(x, y) {
    return Math.min(3, Math.max(0, Math.floor(x / 25))) * 3
      + Math.min(2, Math.max(0, Math.floor(y * 3 / 100)));
  }
  function impulso(motor, entradas) {
    let z = motor.base;
    for (const arbol of motor.arboles) {
      let nodo = arbol[0];
      while (nodo.length > 1) nodo = arbol[entradas[nodo[0]] <= nodo[1] ? nodo[2] : nodo[3]];
      z += nodo[0];
    }
    return 1 / (1 + Math.exp(-(motor.pendiente * z + motor.intercepto)));
  }
  function estimar(datos, x, y, u, v, motor) {
    if (![x, y, u, v].every((n) => Number.isFinite(n) && n >= 0 && n <= 100)) {
      throw new RangeError("Las coordenadas deben estar entre 0 y 100.");
    }
    const entradas = variables(x, y, u, v);
    const logit = datos.intercepto + entradas.reduce((s, n, i) => s + n * datos.coeficientes[i], 0);
    const probabilidad = motor ? impulso(motor, entradas) : 1 / (1 + Math.exp(-logit));
    const origen = datos.amenaza[zona(x, y)], destino = datos.amenaza[zona(u, v)];
    return { probabilidad, origen, destino, valor: probabilidad * destino - origen,
      ejemplos: datos.apoyo[apoyo(x, y)][apoyo(u, v)] };
  }
  const api = { variables, zona, apoyo, estimar, impulso };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.DECISIONES_CORE = api;
})(typeof window !== "undefined" ? window : globalThis);
