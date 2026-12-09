// Coordina búsqueda, fichas, listas, importación y guardado del laboratorio.
// Los archivos elegidos se procesan en el navegador; no se envían a un servidor.
(function () {
  "use strict";
  const C = window.SCOUT_CORE,
    D = window.SCOUT_PUBLIC_DATA,
    S = window.SITE_CONFIG,
    $ = (id) => document.getElementById(id),
    KEY = "lineadepase-public-v6";
  const metricLabel = (id, p) =>
    p?.synthetic
      ? D.metrics[id].label
      : D.metrics[id].label.replace(/ fictici[oa]/g, "");
  const f = (n) =>
    Number.isFinite(n)
      ? Number(n).toLocaleString("es-ES", { maximumFractionDigits: 2 })
      : "—";
  const dateEs = (value) => {
    const [year, month, day] = String(value).split("-");
    return day && month && year ? `${day}/${month}/${year}` : String(value);
  };
  let state = C.initial(),
    selected = null,
    page = 1,
    sort = "name",
    ascending = true,
    draft = [],
    currentIdentity = null,
    verifiedReceipt = null,
    videoUrl = null,
    videoName = "",
    recoveryRaw = null,
    queue = Promise.resolve();
  const notice = (message) => {
    $("message").textContent = message;
  };
  const catalogs = () => [...D.catalogs, ...(state.own ? [state.own] : [])];
  const catalog = () => catalogs().find((c) => c.id === state.active);
  const allPlayers = () =>
    catalogs().flatMap((c) =>
      c.players.map((p) => ({
        ...p,
        synthetic: c.synthetic,
        catalog: c.label,
      })),
    );
  const playerById = (id) => allPlayers().find((p) => p.id === id);
  const rule = () => state.rules.find((r) => r.id === state.rule) || null;
  function persist() {
    if (recoveryRaw !== null) {
      notice(
        "La sesión anterior no se ha sobrescrito. Descarga una copia o abre una sesión válida.",
      );
      return;
    }
    try {
      if (state.remember) localStorage.setItem(KEY, JSON.stringify(state));
      else localStorage.removeItem(KEY);
    } catch (e) {
      notice(
        "No se pudo guardar en el navegador; tu trabajo sigue en memoria. Descarga la sesión JSON.",
      );
    }
  }
  async function change(action, payload, fn) {
    const work = queue.then(async () => {
      const ledger = await C.appendLedger(state.ledger, action, payload);
      fn();
      state.ledger = ledger;
      persist();
      render();
    });
    queue = work.catch(() => {});
    return work;
  }
  function on(id, fn) {
    $(id).addEventListener("click", async () => {
      if (id === "saveReview") {
        const saved = $("reviewSaveStatus"),
          error = $("reviewErrorStatus");
        saved.classList.add("sr-only");
        saved.classList.remove("saved");
        saved.textContent = "";
        saved.removeAttribute("aria-label");
        error.classList.add("sr-only");
        error.textContent = "";
        error.removeAttribute("aria-label");
      }
      try {
        await fn();
      } catch (e) {
        if (id === "saveReview") {
          const error = $("reviewErrorStatus");
          const message = e.message || "No se pudo guardar la revisión.";
          error.textContent = message;
          error.setAttribute("aria-label", message);
          error.classList.remove("sr-only");
          error.focus();
        }
        notice(e.message || "No se pudo completar la acción.");
      }
    });
  }
  function download(name, value, type = "application/json") {
    const content =
      typeof value === "string" ? value : JSON.stringify(value, null, 2);
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function readFile(id, max = 2 * 1024 * 1024) {
    const file = $(id).files[0];
    if (!file) throw new Error("Selecciona un archivo.");
    if (file.size > max)
      throw new Error("El archivo supera el límite permitido.");
    return { file, text: await file.text() };
  }
  function activateTab(id) {
    document.querySelectorAll("[role=tab]").forEach((button) => {
      const active = button.id === "tab-" + id;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document
      .querySelectorAll("[role=tabpanel]")
      .forEach((panel) => (panel.hidden = panel.id !== id));
    if (id === "video") renderVideo();
  }
  document.querySelectorAll("[role=tab]").forEach((button) => {
    button.addEventListener("click", () =>
      activateTab(button.getAttribute("aria-controls")),
    );
    button.addEventListener("keydown", (e) => {
      const buttons = [...document.querySelectorAll("[role=tab]")],
        i = buttons.indexOf(button);
      let next;
      if (e.key === "ArrowRight") next = (i + 1) % buttons.length;
      if (e.key === "ArrowLeft")
        next = (i - 1 + buttons.length) % buttons.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = buttons.length - 1;
      if (next !== undefined) {
        e.preventDefault();
        buttons[next].focus();
        activateTab(buttons[next].getAttribute("aria-controls"));
      }
    });
  });
  document.querySelector("[data-help-link]").addEventListener("click", (e) => {
    e.preventDefault();
    activateTab("help");
    $("tab-help").focus();
  });
  function filtered() {
    const q = C.normalize(state.search.trim()),
      list = state.projects.find((p) => p.id === state.project),
      r = rule();
    return catalog()
      .players.map((p) => ({
        ...p,
        synthetic: catalog().synthetic,
        catalog: catalog().label,
      }))
      .filter(
        (p) =>
          (!q || C.normalize(p.name + " " + p.team).includes(q)) &&
          (!state.position || p.position === state.position) &&
          p.observations >= state.minimum &&
          (!list || list.players.includes(p.id)) &&
          (!state.onlyMatches || C.match(p, r).passes),
      )
      .sort((a, b) => {
        let av = sort === "passes" ? a.metrics.passes : a[sort],
          bv = sort === "passes" ? b.metrics.passes : b[sort];
        const diff =
          typeof av === "string"
            ? av.localeCompare(bv, "es")
            : (av ?? -1) - (bv ?? -1);
        return (ascending ? diff : -diff) || a.id.localeCompare(b.id);
      });
  }
  function controls() {
    const cs = catalogs();
    $("catalog").innerHTML = cs
      .map((c) => `<option value="${C.esc(c.id)}">${C.esc(c.label)}</option>`)
      .join("");
    $("catalog").value = state.active;
    $("search").value = state.search;
    $("position").value = state.position;
    $("minimum").value = String(state.minimum);
    $("onlyMatches").checked = state.onlyMatches;
    $("remember").checked = state.remember;
    $("projectFilter").innerHTML =
      '<option value="">Todo el catálogo</option>' +
      state.projects
        .map(
          (p) =>
            `<option value="${C.esc(p.id)}">${C.esc(p.name)} (${p.players.length})</option>`,
        )
        .join("");
    $("projectFilter").value = state.project;
    $("ruleFilter").innerHTML =
      '<option value="">Sin búsqueda</option>' +
      state.rules
        .map((r) => `<option value="${C.esc(r.id)}">${C.esc(r.name)}</option>`)
        .join("");
    $("ruleFilter").value = state.rule;
    $("profileCount").textContent = catalog().players.length;
    $("listCount").textContent = state.projects.length;
    $("modelError").textContent = f(D.report.test.mae);
    $("baselineError").textContent = f(D.report.baseline.mae);
    $("dataNotice").textContent = catalog().synthetic
      ? "Datos de demostración inventados. La predicción y sus métricas son simulaciones; no describen futbolistas reales."
      : "Tus estadísticas se procesan solo en este navegador. El predictor sintético queda deshabilitado. La procedencia, identidad y derechos son declarados por quien abre el archivo.";
  }
  function render() {
    controls();
    const list = filtered();
    page = Math.max(
      1,
      Math.min(page, Math.max(1, Math.ceil(list.length / 25))),
    );
    const visible = list.slice((page - 1) * 25, page * 25);
    if (!visible.some((p) => p.id === state.selected))
      state.selected = visible[0]?.id ?? null;
    selected = state.selected;
    $("count").textContent =
      `${list.length} resultados · criterios descriptivos, no notas de calidad`;
    $("pageStatus").textContent = list.length
      ? `${(page - 1) * 25 + 1}–${Math.min(page * 25, list.length)} de ${list.length}`
      : "Sin resultados";
    $("previous").disabled = page === 1;
    $("next").disabled = page * 25 >= list.length;
    document
      .querySelectorAll("[data-sort]")
      .forEach((button) =>
        button.parentElement.setAttribute(
          "aria-sort",
          button.dataset.sort === sort
            ? ascending
              ? "ascending"
              : "descending"
            : "none",
        ),
      );
    $("rows").innerHTML = visible.length
      ? visible
          .map((p) => {
            const prediction = C.predict(p, D.model),
              checks = C.match(p, rule());
            return `<tr class="${p.id === selected ? "selected" : ""}"><td><button class="profile-link" data-player="${p.id}"><strong>${C.esc(p.name)}</strong></button><small>${C.esc(p.team)}</small></td><td>${C.esc(p.position)}</td><td>${p.observations}</td><td>${f(p.metrics.passes)}</td><td>${prediction ? f(prediction.score) : "No aplicable"}</td><td>${rule() ? `<span class="match-pill ${checks.passes ? "" : "fail"}">${checks.passes ? "Cumple" : "No cumple"}</span>` : "Sin criterio"}</td></tr>`;
          })
          .join("")
      : '<tr><td colspan="6">No hay perfiles con estos filtros. Puedes restablecerlos.</td></tr>';
    $("rows")
      .querySelectorAll("[data-player]")
      .forEach((button) =>
        button.addEventListener("click", () => {
          state.selected = button.dataset.player;
          render();
          $("detail").focus({ preventScroll: true });
          persist();
        }),
      );
    renderDetail();
    renderProjects();
    renderExperiments();
    renderReviews();
    renderVideo();
    persist();
  }
  function renderDetail() {
    const p = playerById(selected);
    if (!p) {
      $("detail").innerHTML =
        "<h2>Sin perfil seleccionado</h2><p>Ajusta los filtros.</p>";
      return;
    }
    const prediction = C.predict(p, D.model),
      peers = C.peers(p, catalog().players),
      checks = C.match(p, rule());
    $("detail").innerHTML =
      `<div class="detail-top"><div><p class="eyebrow">${p.synthetic ? "PERFIL INVENTADO" : "DATOS DECLARADOS POR EL USUARIO"}</p><h2>${C.esc(p.name)}</h2><p class="muted">${C.esc(p.team)} · ${C.esc(p.position)} · ${p.observations} observaciones · ${f(p.minutes)} minutos</p></div><div class="estimate">${prediction ? `<strong>${f(prediction.score)}</strong><span>Pases / 90 simulados</span><span>Banda sintética ${f(prediction.low)}–${f(prediction.high)}</span>` : "<strong>—</strong><span>ML no validado para tus datos</span>"}</div></div><div class="metric-grid">${C.metricIds
        .map((id) => {
          const value = p.metrics[id],
            percent = C.percentile(
              value,
              peers.map((q) => q.metrics[id]),
            );
          return `<article><span>${C.esc(metricLabel(id, p))}</span><strong>${f(value)}</strong><small>${percent === null ? "Sin cohorte suficiente" : `Percentil ${Math.round(percent)} · misma posición`}</small><div class="mini-chart"><span style="width:${percent ?? 0}%"></span></div></article>`;
        })
        .join(
          "",
        )}</div><p class="muted">Referencia: perfiles de la misma posición y catálogo con al menos dos observaciones. Una tasa mayor no implica mayor calidad.</p>${rule() ? `<section class="profile-section"><h3>Por qué cumple o queda fuera</h3>${checks.checks.map((check) => `<p class="criteria-check ${check.pass ? "" : "fail"}">${check.pass ? "Cumple" : "No cumple"} · ${C.esc(D.metrics[check.label]?.label || check.label)}${check.missing ? " · No hay dato" : check.threshold !== undefined ? ` · ${f(check.value)} ${check.op === "min" ? "≥" : "≤"} ${f(check.threshold)}` : ""}</p>`).join("")}</section>` : ""}<label for="addToProject">Añadir o quitar de una lista</label><select id="addToProject"><option value="">Elige una lista</option>${state.projects.map((list) => `<option value="${C.esc(list.id)}">${C.esc(list.name)} ${list.players.includes(p.id) ? "· incluido" : ""}</option>`).join("")}</select><button id="toggleMembership" class="secondary">Cambiar pertenencia</button><label for="profileNote">Mis notas</label><textarea id="profileNote" class="note-area" maxlength="4000" rows="4">${C.esc(state.notes[p.id] || "")}</textarea><p class="print-only">${C.esc(state.notes[p.id] || "")}</p><p class="muted">Notas locales, hasta 4.000 caracteres por perfil. No modifican el modelo.</p><details class="history-data"><summary>Historial ${p.synthetic ? "simulado" : "aportado"}</summary>${p.history.length ? `<table><thead><tr><th>Fecha</th><th>Minutos</th><th>Pases / 90</th></tr></thead><tbody>${p.history.map((h) => `<tr><td>${h.date}</td><td>${h.minutes}</td><td>${f(h.metrics.passes)}</td></tr>`).join("")}</tbody></table>` : "<p>No se ha aportado historial.</p>"}</details><button id="goVideo" class="secondary">Revisar acciones con mi vídeo</button>`;
    $("profileNote").addEventListener("input", () => {
      const previous = state.notes[p.id] || "",
        value = $("profileNote").value,
        total =
          Object.entries(state.notes)
            .filter(([id]) => id !== p.id)
            .reduce((n, [id, s]) => n + s.length, 0) + value.length;
      if (total > C.limits.notes) {
        $("profileNote").value = previous;
        notice(
          "Límite global de 500.000 caracteres de notas. Conserva una copia antes de dividir tu trabajo.",
        );
        return;
      }
      state.notes[p.id] = value;
      persist();
    });
    $("profileNote").addEventListener("blur", () => {
      const note = state.notes[p.id] || "";
      change(
        "note_saved",
        { playerId: p.id, characters: note.length },
        () => {},
      ).catch((e) => notice(e.message));
    });
    $("toggleMembership").addEventListener("click", async () => {
      try {
        const id = $("addToProject").value,
          list = state.projects.find((v) => v.id === id);
        if (!list) throw new Error("Crea o selecciona una lista.");
        await change("list_membership", { project: id, playerId: p.id }, () => {
          list.players.includes(p.id)
            ? (list.players = list.players.filter((v) => v !== p.id))
            : list.players.push(p.id);
        });
        notice("Lista actualizada.");
      } catch (e) {
        notice(e.message);
      }
    });
    $("goVideo").addEventListener("click", () => {
      activateTab("video");
      $("tab-video").focus();
    });
  }
  function renderProjects() {
    $("projects").innerHTML = state.projects.length
      ? state.projects
          .map(
            (p) =>
              `<div class="project-row"><span><strong>${C.esc(p.name)}</strong> · ${p.players.length} perfiles</span><button class="secondary" data-project="${C.esc(p.id)}">Mostrar lista</button></div>`,
          )
          .join("")
      : '<p class="muted">Todavía no hay listas.</p>';
    $("projects")
      .querySelectorAll("[data-project]")
      .forEach((button) =>
        button.addEventListener("click", () => {
          state.project = button.dataset.project;
          state.search = "";
          page = 1;
          render();
        }),
      );
  }
  function renderVideo() {
    const p = playerById(selected);
    $("videoProfile").textContent = p
      ? p.name + " · " + p.catalog
      : "Selecciona primero un perfil en Explorar.";
    const previous = $("eventSelect").value;
    $("eventSelect").innerHTML = p?.events.length
      ? p.events
          .map(
            (e) =>
              `<option value="${C.esc(e.id)}">${C.esc(e.label)} · minuto ${e.minute}${e.synthetic ? " · ficticio" : ""}</option>`,
          )
          .join("")
      : '<option value="">Sin acciones aportadas</option>';
    if (p?.events.some((e) => e.id === previous))
      $("eventSelect").value = previous;
  }
  function releaseVideo() {
    const video = $("playerVideo");
    video.pause();
    video.removeAttribute("src");
    video.load();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = null;
    videoName = "";
    $("videoFile").value = "";
    $("videoInfo").textContent = "Sin vídeo seleccionado.";
  }
  function renderReviews() {
    const latest = new Map();
    for (const r of state.reviews)
      latest.set(r.playerId + "|" + r.eventId + "|" + r.alias, r);
    const grouped = new Map();
    for (const r of latest.values()) {
      const id = r.playerId + "|" + r.eventId;
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id).push(r);
    }
    const labels = {
      supports: "Respalda la descripción",
      contradicts: "La contradice",
      unclear: "No concluyente",
    };
    $("reviews").innerHTML = grouped.size
      ? [...grouped.values()]
          .map(
            (group) =>
              `<article class="review-card"><h3>${C.esc(playerById(group[0].playerId)?.name || group[0].playerId)}</h3><p class="muted">${C.esc(group[0].eventId)} · ${group.length} alias declarados${group.length > 1 ? (new Set(group.map((r) => r.verdict)).size > 1 ? " · Discrepancia" : " · Coincidencia") : ""}. No verifica independencia de personas.</p>${group.map((r) => `<p><strong>${C.esc(r.alias)}</strong> · ${labels[r.verdict]} · segundo ${f(r.second)}<br>${C.esc(r.note)}<br><small>Vídeo local: ${C.esc(r.videoName)}</small></p>`).join("")}</article>`,
          )
          .join("")
      : "<p>No hay revisiones. El vídeo nunca se incluye en la sesión exportada.</p>";
  }
  function renderExperiments() {
    $("keyInfo").textContent = currentIdentity
      ? "Huella de la clave pública: " + currentIdentity.id
      : "Sin clave activa. Una clave privada de una sesión anterior no se recupera del JSON.";
    const previous = $("experimentSelect").value;
    $("experimentSelect").innerHTML = state.experiments
      .map((e) => `<option value="${e.id}">${C.esc(e.name)}</option>`)
      .join("");
    if (state.experiments.some((e) => e.id === previous))
      $("experimentSelect").value = previous;
    $("experimentList").innerHTML = state.experiments.length
      ? state.experiments
          .map((e) => {
            const receipts = state.receipts.filter(
              (r) => r.payload.experimentId === e.id,
            );
            return `<article class="review-card"><h3>${C.esc(e.name)}</h3><p class="hash-text">${e.hash}</p><p>Plan no ejecutado · prueba prevista ${dateEs(e.testFrom)}–${dateEs(e.testThrough)}</p>${receipts.map((r) => `<p>${r.payload.decision === "approved" ? "Aprobación del plan" : "Rechazo del plan"} por clave ${state.trustedKeys.includes(r.payload.keyId) ? "marcada como contrastada" : "sin confianza declarada"} · alias ${C.esc(r.payload.alias)}<br><small>No equivale a aprobación científica del modelo.</small></p>`).join("")}</article>`;
          })
          .join("")
      : '<p class="muted">Registra un plan antes de su periodo de prueba.</p>';
    $("ledgerInfo").textContent =
      state.ledger.length +
      " acciones · última huella " +
      (state.ledger.at(-1)?.hash || "registro vacío") +
      ". Cada acción tiene su propia huella, enlazada con la anterior. Es un registro local editable, sin sello de tiempo externo.";
  }
  function draftRender() {
    $("criteriaDraft").innerHTML = draft
      .map(
        (c, i) =>
          `<li>${C.esc(D.metrics[c.metric].label)} ${c.op === "min" ? "≥" : "≤"} ${f(c.value)} <button type="button" class="secondary" data-remove-criterion="${i}" aria-label="Quitar condición ${i + 1}">Quitar</button></li>`,
      )
      .join("");
    $("criteriaDraft")
      .querySelectorAll("[data-remove-criterion]")
      .forEach((button) =>
        button.addEventListener("click", () => {
          draft.splice(Number(button.dataset.removeCriterion), 1);
          draftRender();
        }),
      );
  }
  $("projectForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const name = $("projectName").value.trim();
      C.validateRule({
        id: "check",
        name,
        position: "",
        minimum: 1,
        criteria: [],
      });
      const id = "list-" + crypto.randomUUID();
      await change("list_created", { id, name }, () => {
        if (state.projects.length >= C.limits.projects)
          throw new Error("Máximo de 30 listas.");
        state.projects.push({ id, name, players: [] });
      });
      $("projectName").value = "";
      notice("Lista creada.");
    } catch (error) {
      notice(error.message);
    }
  });
  on("addCriterion", () => {
    const criterion = {
      metric: $("criterionMetric").value,
      op: $("criterionOp").value,
      value: Number($("criterionValue").value),
    };
    C.validateRule({
      id: "draft",
      name: "Borrador",
      position: "",
      minimum: 1,
      criteria: [...draft, criterion],
    });
    draft.push(criterion);
    draftRender();
  });
  $("ruleForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = C.validateRule({
        id: "rule-" + crypto.randomUUID(),
        name: $("ruleName").value.trim(),
        position: $("rulePosition").value,
        minimum: Number($("ruleMinimum").value),
        criteria: structuredClone(draft),
      });
      await change("rule_created", { id: r.id }, () => {
        if (state.rules.length >= 30)
          throw new Error("Máximo de 30 búsquedas.");
        state.rules.push(r);
        state.rule = r.id;
        state.onlyMatches = true;
      });
      draft = [];
      draftRender();
      $("ruleName").value = "";
      notice("Búsqueda guardada. No modifica los parámetros del modelo.");
    } catch (error) {
      notice(error.message);
    }
  });
  for (const [id, key] of [
    ["search", "search"],
    ["position", "position"],
    ["minimum", "minimum"],
    ["projectFilter", "project"],
    ["ruleFilter", "rule"],
  ])
    $(id).addEventListener("input", () => {
      state[key] = id === "minimum" ? Number($(id).value) : $(id).value;
      page = 1;
      render();
    });
  $("onlyMatches").addEventListener("change", () => {
    state.onlyMatches = $("onlyMatches").checked;
    page = 1;
    render();
  });
  $("catalog").addEventListener("change", () => {
    state.active = $("catalog").value;
    state.selected = null;
    page = 1;
    render();
  });
  $("remember").addEventListener("change", () => {
    state.remember = $("remember").checked;
    persist();
    notice(
      state.remember
        ? "Guardado local activado. El alojamiento no recibe la sesión."
        : "Guardado desactivado; la copia del navegador se elimina. El trabajo actual permanece en memoria.",
    );
  });
  on("resetFilters", () => {
    Object.assign(state, {
      search: "",
      position: "",
      minimum: 2,
      project: "",
      rule: "",
      onlyMatches: false,
    });
    page = 1;
    render();
  });
  on("previous", () => {
    page--;
    render();
  });
  on("next", () => {
    page++;
    render();
  });
  document.querySelectorAll("[data-sort]").forEach((button) =>
    button.addEventListener("click", () => {
      ascending =
        sort === button.dataset.sort
          ? !ascending
          : ["name", "position"].includes(button.dataset.sort);
      sort = button.dataset.sort;
      page = 1;
      render();
    }),
  );
  on("exportCsv", () =>
    download(
      "linea_de_pase_resultados.csv",
      C.csv([
        [
          "id",
          "nombre",
          "equipo",
          "posicion",
          "observaciones",
          "minutos",
          ...C.metricIds,
          "origen",
          "ml_sintetico",
          "nota",
        ],
        ...filtered().map((p) => [
          p.id,
          p.name,
          p.team,
          p.position,
          p.observations,
          p.minutes,
          ...C.metricIds.map((id) => p.metrics[id] ?? ""),
          p.synthetic ? "inventado" : "aportado por usuario",
          C.predict(p, D.model)?.score ?? "",
          state.notes[p.id] || "",
        ]),
      ]),
      "text/csv;charset=utf-8",
    ),
  );
  on("exportSession", async () => {
    await queue;
    await C.validateState(state, D);
    download("linea_de_pase_sesion.json", state);
    notice(
      "Sesión descargada. Puede contener tus datos y notas; consérvala de forma privada.",
    );
  });
  on("importSession", () => $("sessionFile").click());
  $("sessionFile").addEventListener("change", async () => {
    try {
      const { text } = await readFile("sessionFile", 16 * 1024 * 1024);
      await queue;
      const validated = await C.validateState(JSON.parse(text), D);
      releaseVideo();
      state = validated;
      selected = state.selected;
      recoveryRaw = null;
      $("recover").hidden = true;
      page = 1;
      render();
      notice(
        "Sesión validada e importada. Los vídeos y claves privadas deben seleccionarse o generarse de nuevo.",
      );
    } catch (e) {
      notice("No se importó la sesión: " + e.message);
    }
    $("sessionFile").value = "";
  });
  on("recover", () => {
    if (recoveryRaw !== null)
      download("linea_de_pase_sesion_anterior.json", recoveryRaw);
  });
  on("clearStorage", async () => {
    if (!$("confirmClear").checked)
      throw new Error("Marca la confirmación antes de borrar.");
    await queue;
    localStorage.removeItem(KEY);
    releaseVideo();
    currentIdentity = null;
    verifiedReceipt = null;
    state = C.initial();
    recoveryRaw = null;
    $("recover").hidden = true;
    $("confirmClear").checked = false;
    page = 1;
    render();
    notice("Trabajo local borrado. No afecta a tus archivos descargados.");
  });
  on("loadData", async () => {
    const { file, text } = await readFile("dataFile");
    const raw = file.name.toLowerCase().endsWith(".csv")
      ? C.parseCSV(text)
      : JSON.parse(text);
    const own = await C.importCatalog(raw, $("dataPermission").checked);
    if (state.own && state.own.id !== own.id)
      throw new Error(
        "Ya hay datos propios en esta sesión. Descarga una copia y empieza otra sesión antes de sustituirlos.",
      );
    await change(
      "own_data_opened",
      { digest: own.digest, profiles: own.players.length },
      () => {
        state.own = own;
        state.active = own.id;
        state.project = "";
        state.search = "";
        state.rule = "";
        state.onlyMatches = false;
        state.minimum = 1;
        page = 1;
      },
    );
    notice(
      "Datos abiertos localmente. El predictor sintético no se les aplica.",
    );
  });
  $("videoFile").addEventListener("change", () => {
    try {
      const file = $("videoFile").files[0];
      if (!file) return;
      if (!file.type.startsWith("video/"))
        throw new Error("Selecciona un archivo de vídeo compatible.");
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      videoUrl = URL.createObjectURL(file);
      videoName = file.name;
      $("playerVideo").src = videoUrl;
      $("videoInfo").textContent =
        file.name + " · archivo local, no incluido en las exportaciones.";
    } catch (e) {
      notice(e.message);
    }
  });
  $("playerVideo").addEventListener("error", () => {
    if (videoUrl)
      notice(
        "No se puede reproducir este archivo. Prueba un formato o códec compatible con tu navegador.",
      );
  });
  on("releaseVideo", releaseVideo);
  on("seekVideo", () => {
    if (!videoUrl) throw new Error("Abre primero un vídeo.");
    const second = Number($("videoSecond").value),
      video = $("playerVideo");
    if (
      !Number.isFinite(second) ||
      second < 0 ||
      second > 86400 ||
      (Number.isFinite(video.duration) && second > video.duration)
    )
      throw new Error("El instante queda fuera de este vídeo.");
    video.currentTime = second;
  });
  on("captureTime", () => {
    if (!videoUrl) throw new Error("Abre primero un vídeo.");
    $("videoSecond").value = $("playerVideo").currentTime.toFixed(1);
  });
  on("saveReview", async () => {
    const p = playerById(selected),
      event = p?.events.find((e) => e.id === $("eventSelect").value),
      second = Number($("videoSecond").value),
      alias = $("reviewAlias").value.trim(),
      note = $("reviewNote").value.trim();
    if (!p || !event || !videoUrl || $("playerVideo").readyState < 1)
      throw new Error("Selecciona perfil, acción y vídeo local.");
    if (
      !alias ||
      alias.length > 80 ||
      !note ||
      note.length > 2000 ||
      !Number.isFinite(second) ||
      second < 0 ||
      second > 86400 ||
      (Number.isFinite($("playerVideo").duration) &&
        second > $("playerVideo").duration)
    )
      throw new Error("Completa alias, evidencia e instante válido.");
    const review = {
      id: "review-" + crypto.randomUUID(),
      playerId: p.id,
      eventId: event.id,
      second,
      alias,
      note,
      verdict: $("reviewVerdict").value,
      videoName,
      at: new Date().toISOString(),
    };
    await change(
      "video_review_saved",
      { id: review.id, playerId: p.id, eventId: event.id },
      () => {
        if (state.reviews.length >= C.limits.reviews)
          throw new Error("Máximo de 1.000 revisiones.");
        state.reviews.push(review);
      },
    );
    const saved = $("reviewSaveStatus");
    const message = `✓ Guardada en este navegador · ${event.label} · segundo ${f(second)}. El vídeo no se copia en la sesión.`;
    saved.textContent = message;
    saved.setAttribute("aria-label", message);
    saved.classList.remove("sr-only");
    saved.classList.add("saved");
    saved.focus();
  });
  on("createIdentity", async () => {
    currentIdentity = await C.identity();
    renderExperiments();
    notice(
      "Nueva clave generada solo en memoria; ninguna clave privada se exporta.",
    );
  });
  $("experimentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const success = $("experimentSuccess"),
      failure = $("experimentError");
    success.classList.add("sr-only");
    success.textContent = "";
    success.removeAttribute("aria-label");
    failure.classList.add("sr-only");
    failure.textContent = "";
    failure.removeAttribute("aria-label");
    try {
      const input = { name: $("experimentName").value.trim() };
      for (const key of [
        "trainThrough",
        "calibrationFrom",
        "calibrationThrough",
        "testFrom",
        "testThrough",
      ])
        input[key] = $(key).value;
      const experiment = await C.plan(
        input,
        catalog(),
        currentIdentity,
        D.model,
      );
      await change(
        "experiment_registered",
        { id: experiment.id, hash: experiment.hash },
        () => {
          if (state.experiments.length >= C.limits.experiments)
            throw new Error("Máximo de 50 planes.");
          state.experiments.push(experiment);
        },
      );
      const message = "Plan registrado. No se ha ejecutado un entrenamiento.";
      success.textContent = message;
      success.setAttribute("aria-label", message);
      success.classList.remove("sr-only");
      success.focus();
      notice(
        "Plan congelado con huella. No se ha ejecutado un entrenamiento ni se ha sellado externamente.",
      );
    } catch (error) {
      const message = error.message || "No se pudo registrar el plan.";
      failure.textContent = message;
      failure.setAttribute("aria-label", message);
      failure.classList.remove("sr-only");
      failure.focus();
      notice(message);
    }
  });
  const clearExperimentStatus = (event) => {
    if (!event.target.closest("#experimentForm")) return;
    for (const id of ["experimentSuccess", "experimentError"]) {
      const status = $(id);
      status.classList.add("sr-only");
      status.textContent = "";
      status.removeAttribute("aria-label");
    }
  };
  document
    .getElementById("experimentForm")
    .addEventListener("input", clearExperimentStatus);
  document
    .getElementById("experimentForm")
    .addEventListener("change", clearExperimentStatus);
  on("signDecision", async () => {
    const experiment = state.experiments.find(
      (e) => e.id === $("experimentSelect").value,
    );
    if (!experiment) throw new Error("Selecciona un plan.");
    const receipt = await C.signDecision(
      experiment,
      currentIdentity,
      $("decision").value,
      $("signAlias").value.trim(),
    );
    download("linea_de_pase_revision_firmada.json", receipt);
    notice(
      "Revisión firmada y descargada. La firma no verifica la identidad del alias.",
    );
  });
  on("verifyReceipt", async () => {
    verifiedReceipt = null;
    $("acceptReceipt").disabled = true;
    $("trustKey").checked = false;
    const { text } = await readFile("receiptFile", 64 * 1024),
      receipt = JSON.parse(text),
      experiment = state.experiments.find(
        (e) => e.id === receipt.payload?.experimentId,
      );
    if (!experiment)
      throw new Error(
        "No existe en esta sesión el plan al que se refiere la firma.",
      );
    const checked = await C.verifyDecision(receipt, experiment);
    verifiedReceipt = { receipt, checked };
    $("receiptInfo").textContent =
      "Firma válida. Huella: " +
      checked.keyId +
      " · alias declarado: " +
      checked.alias +
      ". Contrasta la clave por otro canal antes de confiar.";
    $("acceptReceipt").disabled = false;
  });
  on("acceptReceipt", async () => {
    if (!verifiedReceipt || !$("trustKey").checked)
      throw new Error("Verifica la firma y confirma el contraste de la clave.");
    const { receipt, checked } = verifiedReceipt;
    await change(
      "review_signature_accepted",
      { experiment: receipt.payload.experimentId, keyId: checked.keyId },
      () => {
        if (state.receipts.length >= 100)
          throw new Error("Máximo de 100 revisiones firmadas.");
        if (state.receipts.some((r) => r.signature === receipt.signature))
          throw new Error("La revisión ya está guardada.");
        state.receipts.push(receipt);
        if (!state.trustedKeys.includes(checked.keyId))
          state.trustedKeys.push(checked.keyId);
      },
    );
    verifiedReceipt = null;
    $("acceptReceipt").disabled = true;
    notice(
      "Revisión y confianza declarada guardadas. No acredita independencia ni eficacia del modelo.",
    );
  });
  on("checkLedger", async () => {
    const status = $("ledgerCheckStatus");
    status.classList.add("sr-only");
    status.textContent = "";
    status.removeAttribute("aria-label");
    await queue;
    await C.verifyLedger(state.ledger);
    const message =
      "Registro verificado: cada huella coincide con su acción y enlaza con la anterior. Los números son distintos porque cada acción tiene su propia huella. Es una comprobación local, no un sello de tiempo externo ni un registro inmutable.";
    status.textContent = message;
    status.setAttribute("aria-label", message);
    status.classList.remove("sr-only");
    status.focus();
    notice(message);
  });
  on("exportLedger", async () => {
    await queue;
    download("linea_de_pase_manifiesto.json", {
      schema: 1,
      experiments: state.experiments,
      receipts: state.receipts,
      ledger: state.ledger,
      warning:
        "Registro local; confianza e identidades no certificadas externamente.",
    });
  });
  on("exportReport", () => {
    const project = state.projects.find((p) => p.id === state.project);
    if (!project) throw new Error("Selecciona una lista activa.");
    const players = project.players.map(playerById).filter(Boolean);
    if (!players.length) throw new Error("La lista está vacía.");
    const html =
      "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\"><title>Informe de " +
      C.esc(project.name) +
      "</title><style>body{font:15px/1.5 system-ui;max-width:950px;margin:32px auto;padding:0 20px;color:#173b30}article{padding:18px 0;border-top:1px solid #ccc;break-inside:avoid}table{width:100%;border-collapse:collapse}td,th{padding:7px;border-bottom:1px solid #ddd;text-align:left}.note{white-space:pre-wrap;overflow-wrap:anywhere}code{overflow-wrap:anywhere;font-size:11px}@media print{body{margin:0}}</style></head><body><main><h1>" +
      C.esc(S.name) +
      " · " +
      C.esc(project.name) +
      "</h1><p>Informe local de observación. Las simulaciones solo usan datos inventados; no son recomendaciones de fichaje.</p><p>Referencia del modelo sintético: <code>" +
      D.model.sha256 +
      "</code></p>" +
      players
        .map(
          (p) =>
            "<article><h2>" +
            C.esc(p.name) +
            "</h2><p>" +
            C.esc(p.team) +
            " · " +
            C.esc(p.position) +
            " · " +
            (p.synthetic
              ? "Perfil inventado"
              : "Dato aportado por el usuario; ML sintético deshabilitado") +
            "</p><table><thead><tr><th>Métrica observada</th><th>Valor</th></tr></thead><tbody>" +
            C.metricIds
              .map(
                (id) =>
                  "<tr><td>" +
                  C.esc(metricLabel(id, p)) +
                  "</td><td>" +
                  f(p.metrics[id]) +
                  "</td></tr>",
              )
              .join("") +
            '</tbody></table><h3>Notas del usuario</h3><p class="note">' +
            C.esc(state.notes[p.id] || "Sin notas") +
            "</p></article>",
        )
        .join("") +
      "<footer><p>Titular: " +
      C.esc(S.owner) +
      " · " +
      C.esc(S.email) +
      ". Revisa los derechos de tus datos antes de compartir el informe.</p></footer></main></body></html>";
    download("linea_de_pase_informe.html", html, "text/html;charset=utf-8");
  });
  async function boot() {
    $("criterionMetric").innerHTML = C.metricIds
      .map(
        (id) => `<option value="${id}">${C.esc(D.metrics[id].label)}</option>`,
      )
      .join("");
    $("criterionMetric").value = "accuracy";
    $("ownerInfo").textContent = "Titular: " + S.owner + ".";
    $("contactInfo").innerHTML =
      `Contacto público: <a href="mailto:${C.esc(S.email)}">${C.esc(S.email)}</a>`;
    $("syntheticReport").innerHTML =
      `<p>El modelo lineal se ajusta con 180 perfiles inventados y se examina con otros ${D.report.test.n}, que no intervienen en el ajuste.</p><p>En ese examen, el error medio fue de ${f(D.report.test.mae)} pases por 90. La referencia sencilla (la media del grupo de ajuste) tuvo un error de ${f(D.report.baseline.mae)}. En este ejemplo, un número menor indica que las estimaciones quedaron más cerca de los valores inventados.</p><details><summary>Ver otros indicadores</summary><p>El RMSE, que penaliza más los errores grandes, fue ${f(D.report.test.rmse)} para el modelo y ${f(D.report.baseline.rmse)} para la referencia. La banda del modelo cubrió el valor del examen en el ${f(D.report.coverage * 100)} % de los casos de esta simulación.</p></details><p>${C.esc(D.report.warning)} Estas cifras resumen esta simulación, no el rendimiento en fútbol real.</p>`;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        recoveryRaw = raw;
        const loaded = await C.validateState(JSON.parse(raw), D);
        state = loaded;
        recoveryRaw = null;
      }
    } catch (e) {
      notice(
        "No se recuperó la sesión anterior; se conserva sin sobrescribir.",
      );
    }
    $("recover").hidden = recoveryRaw === null;
    render();
    if (recoveryRaw === null)
      notice(
        "Laboratorio listo. Los datos de ejemplo son inventados; puedes abrir tus estadísticas para análisis local.",
      );
  }
  window.addEventListener("hashchange", () => {
    if (location.hash === "#help") activateTab("help");
  });
  window.addEventListener("beforeunload", () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  });
  boot()
    .then(() => {
      if (location.hash === "#help") activateTab("help");
    })
    .catch((e) => notice("No se pudo iniciar: " + e.message));
  const clearReviewSaveStatus = (event) => {
    if (
      ![
        "videoFile",
        "eventSelect",
        "videoSecond",
        "reviewAlias",
        "reviewVerdict",
        "reviewNote",
      ].includes(event.target.id)
    )
      return;
    const saved = $("reviewSaveStatus"),
      error = $("reviewErrorStatus");
    saved.classList.add("sr-only");
    saved.classList.remove("saved");
    saved.textContent = "";
    saved.removeAttribute("aria-label");
    error.classList.add("sr-only");
    error.textContent = "";
    error.removeAttribute("aria-label");
  };
  document.addEventListener("input", clearReviewSaveStatus);
  document.addEventListener("change", clearReviewSaveStatus);
})();
