// Ayuda a encontrar términos sin alterar el glosario cuando JavaScript no está disponible.
(function () {
  "use strict";

  const searchBox = document.querySelector("[data-glossary-search]");
  const searchInput = document.getElementById("glossarySearch");
  const result = document.getElementById("glossaryResult");
  const clearButton = document.querySelector("[data-glossary-clear]");
  const emptyMessage = document.querySelector("[data-glossary-empty]");
  const terms = [...document.querySelectorAll(".glossary-grid > div")];

  if (!searchBox || !searchInput || !result || !clearButton || !emptyMessage || !terms.length) return;

  // Ignora mayúsculas y tildes para facilitar la búsqueda con distintas escrituras.
  const normalize = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");

  searchBox.hidden = false;

  searchInput.addEventListener("input", () => {
    const query = normalize(searchInput.value.trim());
    let visibleCount = 0;

    for (const term of terms) {
      const matches = !query || normalize(term.textContent).includes(query);
      term.hidden = !matches;
      if (matches) visibleCount += 1;
    }

    clearButton.hidden = !query;
    emptyMessage.hidden = visibleCount > 0;
    result.textContent = query
      ? `${visibleCount} ${visibleCount === 1 ? "definición encontrada" : "definiciones encontradas"}.`
      : `Hay ${terms.length} definiciones disponibles.`;
  });

  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    searchInput.focus();
  });
})();
