// Pinta la tabla de calibración y actualiza la explicación del modo elegido.
// La representación usa las mismas filas que la tabla para facilitar su lectura.
(function () {
  "use strict";
  const C = window.RECORRIDO,
    $ = (id) => document.getElementById(id),
    f = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  function render() {
    const d = C.calibration($("calibrationMode").value);
    $("calibrationRows").innerHTML = d.rows
      .map(
        (r) =>
          `<tr><th scope="row">${r.group}</th><td>${r.n}</td><td>${f(r.p * 100)} %</td><td>${r.goals}</td><td>${f(r.observed * 100)} %</td></tr>`,
      )
      .join("");
    $("calibrationResult").textContent =
      `Mismos 100 tiros inventados: ${d.correct} aciertos al usar un umbral del 50 %. Diferencia absoluta media entre probabilidades y frecuencias de estos grupos: ${f(d.gap * 100)} puntos porcentuales.`;
    const x = (v) => 70 + v * 510,
      y = (v) => 300 - v * 250;
    let s =
      '<title id="calibrationTitle">Probabilidades anunciadas y frecuencias observadas</title><desc id="calibrationDesc">Cinco grupos de veinte tiros inventados. La diagonal marca coincidencia; la tabla expone todos los valores.</desc><path d="M70 50 V300 H580 M70 300 L580 50" fill="none" stroke="#52665e" stroke-dasharray="6 4"/>';
    for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1])
      s += `<text x="${x(v)}" y="326" text-anchor="middle">${Math.round(v * 100)}</text><text x="57" y="${y(v) + 5}" text-anchor="end">${Math.round(v * 100)}</text>`;
    s +=
      '<text x="330" y="355" text-anchor="middle">Probabilidad anunciada (%)</text><text x="75" y="27">Frecuencia de goles observada (%)</text>';
    for (const r of d.rows)
      s += `<circle cx="${x(r.p)}" cy="${y(r.observed)}" r="6" fill="#146350"/>`;
    $("calibrationChart").innerHTML = s;
  }
  $("calibrationMode").addEventListener("input", render);
  $("storyDecision").addEventListener("submit", (e) => {
    e.preventDefault();
    const choice = new FormData(e.target).get("choice"),
      node = $("storyFeedback");
    node.replaceChildren();
    if (!choice) {
      node.textContent =
        "Elige un paso para recibir un comentario; no hay una puntuación de fichajes.";
      node.focus();
      return;
    }
    const d = C.decision(choice),
      title = document.createElement("h3"),
      p = document.createElement("p"),
      warning = document.createElement("p");
    title.textContent = d.action;
    p.textContent = d.reason;
    warning.textContent =
      (!$("storyContext").open || !$("storyObservation").open
        ? "Hay capas de contexto u observación cerradas: ábrelas y contrasta tu elección. "
        : "") + d.warning;
    node.append(title, p, warning);
    node.focus();
  });
  $("storyDecision").addEventListener("reset", () => {
    $("storyFeedback").replaceChildren();
    $("storyContext").open = false;
    $("storyObservation").open = false;
  });
  let details = [];
  window.addEventListener("beforeprint", () => {
    details = [...document.querySelectorAll("details")].map((el) => ({
      el,
      open: el.open,
    }));
    for (const d of details) d.el.open = true;
  });
  window.addEventListener("afterprint", () => {
    for (const d of details) d.el.open = d.open;
    details = [];
  });
  render();
})();
