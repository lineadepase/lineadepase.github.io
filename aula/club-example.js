// Guía, paso a paso, la priorización ficticia de acciones de un caso de scouting.
// La persona controla el ritmo y puede consultar de nuevo los pasos ya recorridos.
(() => {
  const root = document.querySelector("#ejemplo-priorizacion");
  if (!root) return;
  const steps = [...root.querySelectorAll(".club-example-flow > li")];
  const start = root.querySelector("[data-club-start]");
  const controls = root.querySelector("[data-club-controls]");
  const status = root.querySelector("[data-club-status]");
  const progress = root.querySelector("[data-club-progress]");
  const previous = root.querySelector("[data-club-prev]");
  const next = root.querySelector("[data-club-next]");
  const all = root.querySelector("[data-club-all]");
  if (
    steps.length !== 6 ||
    !start ||
    !controls ||
    !status ||
    !progress ||
    !previous ||
    !next ||
    !all
  )
    return;
  let current = -1;
  const showAll = () => {
    current = -1;
    steps.forEach((step) => {
      step.hidden = false;
    });
    controls.hidden = true;
    start.hidden = false;
    start.focus();
  };
  const showStep = (index) => {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== current;
    });
    const heading =
      steps[current].querySelector("strong")?.textContent ||
      `Paso ${current + 1}`;
    const description = steps[current].querySelector("span")?.textContent || "";
    status.textContent = `Paso ${current + 1} de ${steps.length}: ${heading} ${description}`;
    progress.value = current + 1;
    previous.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    next.textContent =
      current === steps.length - 1 ? "Fin del recorrido" : "Siguiente paso";
  };
  start.hidden = false;
  start.addEventListener("click", () => {
    controls.hidden = false;
    start.hidden = true;
    showStep(0);
    next.focus();
  });
  previous.addEventListener("click", () => showStep(current - 1));
  next.addEventListener("click", () => showStep(current + 1));
  all.addEventListener("click", showAll);
})();
