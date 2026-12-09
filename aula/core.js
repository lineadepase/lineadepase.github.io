// Reúne validaciones y operaciones de datos sin depender de elementos visuales.
// Importar un archivo permite describirlo; no entrena el modelo de demostración.
(function (root) {
  "use strict";
  const metricIds = [
    "passes",
    "accuracy",
    "progression",
    "carries",
    "creation",
    "pressure",
    "recovery",
    "shots",
    "xg",
  ];
  const positions = ["Defensa", "Centrocampista", "Extremo", "Delantero"];
  const limits = {
    profiles: 1000,
    notes: 500000,
    projects: 30,
    experiments: 50,
    reviews: 1000,
    ledger: 5000,
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const normalize = (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  function text(s, max, label) {
    if (
      typeof s !== "string" ||
      s.length > max ||
      /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(
        s,
      )
    )
      throw new Error(label + " inválido.");
    return s;
  }
  function canonical(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
    return (
      "{" +
      Object.keys(v)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
        .join(",") +
      "}"
    );
  }
  async function hash(value) {
    if (!root.crypto?.subtle)
      throw new Error(
        "La verificación criptográfica necesita HTTPS o un contexto local compatible.",
      );
    const input = typeof value === "string" ? value : canonical(value);
    const digest = await root.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input),
    );
    return [...new Uint8Array(digest)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("");
  }
  function predict(player, model) {
    if (!player.synthetic || !model.syntheticOnly) return null;
    const x = player.x;
    if (
      !Array.isArray(x) ||
      x.length !== model.weights.length ||
      x.some((v) => !Number.isFinite(v))
    )
      throw new Error("Variables del modelo inválidas.");
    const factors = x.map((v, i) => ({
      name: model.features[i],
      value: (model.weights[i] * (v - model.means[i])) / model.scales[i],
    }));
    const score = Math.max(
      0,
      model.intercept + factors.reduce((a, f) => a + f.value, 0),
    );
    return {
      score,
      low: Math.max(0, score - model.radius80),
      high: score + model.radius80,
      factors: factors.sort((a, b) => Math.abs(b.value) - Math.abs(a.value)),
    };
  }
  function csv(rows) {
    return (
      "\ufeff" +
      rows
        .map((row) =>
          row
            .map((v) => {
              let s = String(v ?? "");
              if (/^[=+\-@\t\r\n]/.test(s)) s = "'" + s;
              return '"' + s.replaceAll('"', '""') + '"';
            })
            .join(","),
        )
        .join("\r\n")
    );
  }
  function parseCSV(input) {
    let row = [],
      rows = [],
      cell = "",
      quoted = false;
    const s = input.replace(/^\ufeff/, "");
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '"') {
        if (quoted && s[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (quoted || cell === "") quoted = !quoted;
        else throw new Error("Comillas CSV inválidas.");
      } else if (c === "," && !quoted) {
        row.push(cell);
        cell = "";
      } else if ((c === "\n" || c === "\r") && !quoted) {
        if (c === "\r" && s[i + 1] === "\n") i++;
        row.push(cell);
        if (row.some((v) => v !== "")) rows.push(row);
        row = [];
        cell = "";
      } else cell += c;
    }
    if (quoted) throw new Error("CSV con comillas sin cerrar.");
    if (cell || row.length) {
      row.push(cell);
      rows.push(row);
    }
    if (rows.length < 2)
      throw new Error("El CSV necesita cabecera y registros.");
    const headers = rows.shift().map((s) => s.trim());
    if (
      new Set(headers).size !== headers.length ||
      headers.some(
        (s) => !s || ["__proto__", "constructor", "prototype"].includes(s),
      )
    )
      throw new Error("Cabeceras CSV inválidas.");
    return rows.map((values) => {
      if (values.length !== headers.length)
        throw new Error("Número de columnas CSV inconsistente.");
      return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
    });
  }
  async function importCatalog(raw, permission) {
    if (permission !== true)
      throw new Error("Confirma que puedes usar estos datos localmente.");
    const rows = Array.isArray(raw) ? raw : raw?.players;
    if (!Array.isArray(rows) || !rows.length || rows.length > limits.profiles)
      throw new Error("Se admiten de 1 a 1.000 perfiles.");
    const seen = new Set(),
      players = rows.map((r) => {
        const id = String(r.id ?? "");
        if (!/^[a-zA-Z0-9._-]{1,60}$/.test(id) || seen.has(id))
          throw new Error("ID duplicado o inválido.");
        seen.add(id);
        const name = text(r.name, 100, "Nombre"),
          team = text(r.team ?? "", 100, "Equipo");
        if (!positions.includes(r.position))
          throw new Error("Posición no admitida.");
        const observations = Number(r.observations),
          minutes = Number(r.minutes);
        if (
          !Number.isInteger(observations) ||
          observations < 1 ||
          observations > 10000 ||
          !Number.isFinite(minutes) ||
          minutes <= 0 ||
          minutes > 1000000
        )
          throw new Error("Muestra o minutos inválidos.");
        const metrics = {};
        for (const key of metricIds) {
          const value = r.metrics?.[key] ?? r[key];
          if (value === null || value === undefined || value === "") {
            metrics[key] = null;
            continue;
          }
          const n = Number(value);
          if (
            !Number.isFinite(n) ||
            n < 0 ||
            n > 1000 ||
            (key === "accuracy" && n > 100)
          )
            throw new Error("Métrica fuera de rango: " + key);
          metrics[key] = n;
        }
        if (metrics.passes === null || metrics.accuracy === null)
          throw new Error("Pases y acierto son obligatorios.");
        const events = r.events ?? [];
        if (!Array.isArray(events) || events.length > 30)
          throw new Error("Demasiadas acciones.");
        return {
          originalId: id,
          name,
          team,
          position: r.position,
          observations,
          minutes,
          metrics,
          history: [],
          synthetic: false,
          events: events.map((e) => {
            const minute = Number(e.minute);
            if (!Number.isFinite(minute) || minute < 0 || minute > 130)
              throw new Error("Minuto de acción inválido.");
            return {
              id: text(String(e.id), 100, "ID de acción"),
              label: text(e.label, 120, "Acción"),
              minute,
              synthetic: false,
            };
          }),
        };
      });
    players.sort((a, b) => a.originalId.localeCompare(b.originalId));
    const digest = await hash(players),
      id = "own-" + digest.slice(0, 12);
    for (const p of players) p.id = id + "-" + p.originalId;
    return {
      id,
      label: "Mis datos · " + players.length + " perfiles",
      synthetic: false,
      permissionDeclared: true,
      digest,
      players,
    };
  }
  function validateRule(rule) {
    text(rule.id, 70, "ID de perfil");
    if (!/^[a-zA-Z0-9._-]+$/.test(rule.id))
      throw new Error("ID de perfil inválido.");
    text(rule.name, 80, "Nombre de búsqueda");
    if (rule.position !== "" && !positions.includes(rule.position))
      throw new Error("Posición de búsqueda inválida.");
    if (
      !Number.isInteger(rule.minimum) ||
      rule.minimum < 1 ||
      rule.minimum > 100 ||
      !Array.isArray(rule.criteria) ||
      rule.criteria.length > 9
    )
      throw new Error("Criterios inválidos.");
    const seen = new Set();
    for (const c of rule.criteria) {
      if (
        !metricIds.includes(c.metric) ||
        seen.has(c.metric) ||
        !["min", "max"].includes(c.op) ||
        !Number.isFinite(c.value) ||
        c.value < 0 ||
        c.value > 1000
      )
        throw new Error("Criterio no admitido.");
      seen.add(c.metric);
    }
    return {
      id: rule.id,
      name: rule.name,
      position: rule.position,
      minimum: rule.minimum,
      criteria: rule.criteria.map((c) => ({
        metric: c.metric,
        op: c.op,
        value: c.value,
      })),
    };
  }
  function match(player, rule) {
    if (!rule) return { passes: true, checks: [] };
    const checks = [
      {
        label: "Posición",
        pass: !rule.position || rule.position === player.position,
      },
      { label: "Muestra mínima", pass: player.observations >= rule.minimum },
    ];
    for (const c of rule.criteria) {
      const value = player.metrics[c.metric];
      checks.push({
        label: c.metric,
        value,
        pass:
          Number.isFinite(value) &&
          (c.op === "min" ? value >= c.value : value <= c.value),
        missing: !Number.isFinite(value),
        op: c.op,
        threshold: c.value,
      });
    }
    return { passes: checks.every((c) => c.pass), checks };
  }
  function peers(player, players) {
    return players.filter(
      (p) => p.position === player.position && p.observations >= 2,
    );
  }
  function percentile(value, values) {
    values = values.filter(Number.isFinite);
    if (!Number.isFinite(value) || values.length < 5) return null;
    return (
      (100 *
        (values.filter((n) => n < value).length +
          0.5 * values.filter((n) => n === value).length)) /
      values.length
    );
  }
  function initial() {
    return {
      schema: 2,
      remember: false,
      active: "sim-a",
      selected: null,
      search: "",
      position: "",
      minimum: 2,
      project: "",
      rule: "",
      onlyMatches: false,
      notes: {},
      projects: [],
      rules: [],
      reviews: [],
      experiments: [],
      receipts: [],
      trustedKeys: [],
      ledger: [],
      own: null,
    };
  }
  async function appendLedger(ledger, action, payload) {
    if (ledger.length >= limits.ledger)
      throw new Error(
        "El registro alcanza 5.000 acciones; guarda una copia antes de iniciar otro registro.",
      );
    const entry = {
      sequence: ledger.length + 1,
      at: new Date().toISOString(),
      action: text(action, 40, "Acción"),
      payload,
      previous: ledger.at(-1)?.hash || "0".repeat(64),
    };
    entry.hash = await hash(entry);
    return [...ledger, entry];
  }
  async function verifyLedger(ledger) {
    if (!Array.isArray(ledger) || ledger.length > limits.ledger)
      throw new Error("Registro inválido.");
    let previous = "0".repeat(64);
    for (let i = 0; i < ledger.length; i++) {
      const e = ledger[i];
      if (
        e.sequence !== i + 1 ||
        e.previous !== previous ||
        !Number.isFinite(Date.parse(e.at))
      )
        throw new Error("La cadena del registro está alterada.");
      const { hash: claimed, ...plain } = e;
      if ((await hash(plain)) !== claimed)
        throw new Error("La huella del registro no coincide.");
      previous = claimed;
    }
    return true;
  }
  async function identity() {
    const pair = await root.crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign", "verify"],
    );
    const jwk = await root.crypto.subtle.exportKey("jwk", pair.publicKey);
    return {
      privateKey: pair.privateKey,
      jwk,
      id: await hash({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y }),
    };
  }
  async function plan(input, source, creator, model, now = new Date()) {
    if (!creator)
      throw new Error("Genera primero una clave de autor en este navegador.");
    const dates = [
      "trainThrough",
      "calibrationFrom",
      "calibrationThrough",
      "testFrom",
      "testThrough",
    ];
    for (const key of dates)
      if (
        typeof input[key] !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(input[key]) ||
        !Number.isFinite(Date.parse(input[key])) ||
        new Date(input[key]).toISOString().slice(0, 10) !== input[key]
      )
        throw new Error("Fecha de plan inválida.");
    if (
      !(
        input.trainThrough < input.calibrationFrom &&
        input.calibrationFrom <= input.calibrationThrough &&
        input.calibrationThrough < input.testFrom &&
        input.testFrom <= input.testThrough
      )
    )
      throw new Error(
        "Entrenamiento, calibración y prueba deben ser consecutivos y separados.",
      );
    if (input.testFrom <= now.toISOString().slice(0, 10))
      throw new Error(
        "La prueba prospectiva debe empezar después de registrar el plan.",
      );
    const value = {
      id: "exp-" + root.crypto.randomUUID(),
      name: text(input.name, 100, "Nombre del experimento"),
      target: "passes",
      trainThrough: input.trainThrough,
      calibrationFrom: input.calibrationFrom,
      calibrationThrough: input.calibrationThrough,
      testFrom: input.testFrom,
      testThrough: input.testThrough,
      sourceHash: await hash(source),
      modelHash: model.sha256,
      creatorKeyId: creator.id,
      createdAt: now.toISOString(),
      kind: "plan_not_executed",
      warning:
        "Reloj local y datos declarados; no es preinscripción externa ni resultado prospectivo.",
    };
    value.hash = await hash(value);
    return value;
  }
  function b64(bytes) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)));
  }
  async function checkPlan(experiment) {
    const { hash: claimed, ...plain } = experiment;
    if ((await hash(plain)) !== claimed)
      throw new Error("Experimento alterado.");
    for (const key of [
      "trainThrough",
      "calibrationFrom",
      "calibrationThrough",
      "testFrom",
      "testThrough",
    ]) {
      const d = experiment[key];
      if (
        typeof d !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
        !Number.isFinite(Date.parse(d)) ||
        new Date(d).toISOString().slice(0, 10) !== d
      )
        throw new Error("Fecha de plan inválida.");
    }
    if (
      !(
        experiment.trainThrough < experiment.calibrationFrom &&
        experiment.calibrationFrom <= experiment.calibrationThrough &&
        experiment.calibrationThrough < experiment.testFrom &&
        experiment.testFrom <= experiment.testThrough
      )
    )
      throw new Error("Periodos del plan inválidos.");
    return true;
  }
  async function signDecision(experiment, who, decision, alias) {
    await checkPlan(experiment);
    if (!who) throw new Error("Falta clave de revisión.");
    if (!["approved", "rejected"].includes(decision))
      throw new Error("Decisión inválida.");
    if (who.id === experiment.creatorKeyId)
      throw new Error("La clave del autor no puede aprobar su propio plan.");
    const payload = {
      experimentId: experiment.id,
      experimentHash: experiment.hash,
      decision,
      alias: text(alias, 80, "Alias declarado"),
      at: new Date().toISOString(),
      keyId: who.id,
    };
    const signature = await root.crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      who.privateKey,
      new TextEncoder().encode(canonical(payload)),
    );
    return {
      schema: 1,
      payload,
      publicKey: who.jwk,
      signature: b64(signature),
    };
  }
  async function verifyDecision(receipt, experiment) {
    await checkPlan(experiment);
    if (
      receipt?.schema !== 1 ||
      !receipt.publicKey ||
      !receipt.payload ||
      typeof receipt.signature !== "string" ||
      receipt.signature.length > 200
    )
      throw new Error("Firma de revisión inválida.");
    const jwk = receipt.publicKey;
    if (
      jwk.d ||
      jwk.kty !== "EC" ||
      jwk.crv !== "P-256" ||
      !/^[-_a-zA-Z0-9]{43}$/.test(jwk.x) ||
      !/^[-_a-zA-Z0-9]{43}$/.test(jwk.y)
    )
      throw new Error("Clave pública no admitida.");
    const keyId = await hash({
      crv: jwk.crv,
      kty: jwk.kty,
      x: jwk.x,
      y: jwk.y,
    });
    const p = receipt.payload;
    if (
      p.keyId !== keyId ||
      p.experimentId !== experiment.id ||
      p.experimentHash !== experiment.hash ||
      keyId === experiment.creatorKeyId ||
      !["approved", "rejected"].includes(p.decision) ||
      !Number.isFinite(Date.parse(p.at))
    )
      throw new Error(
        "La revisión no corresponde a este plan o procede de su autor.",
      );
    text(p.alias, 80, "Alias");
    const publicKey = await root.crypto.subtle.importKey(
      "jwk",
      { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, ext: true },
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"],
    );
    let signature;
    try {
      signature = Uint8Array.from(atob(receipt.signature), (c) =>
        c.charCodeAt(0),
      );
    } catch (e) {
      throw new Error("Firma codificada incorrectamente.");
    }
    if (
      signature.length !== 64 ||
      !(await root.crypto.subtle.verify(
        { name: "ECDSA", hash: "SHA-256" },
        publicKey,
        signature,
        new TextEncoder().encode(canonical(p)),
      ))
    )
      throw new Error("La firma no es válida.");
    return { keyId, decision: p.decision, alias: p.alias };
  }
  async function validateState(raw, data) {
    if (raw?.schema !== 2) throw new Error("Formato de sesión incompatible.");
    const own = raw.own
      ? await importCatalog(
          raw.own.players.map((p) => ({ ...p, id: p.originalId })),
          raw.own.permissionDeclared,
        )
      : null;
    const catalogs = [...data.catalogs, ...(own ? [own] : [])],
      players = catalogs.flatMap((c) => c.players),
      known = new Set(players.map((p) => p.id));
    const result = initial();
    result.own = own;
    if (!catalogs.some((c) => c.id === raw.active))
      throw new Error("Catálogo de sesión desconocido.");
    result.active = raw.active;
    result.remember = raw.remember === true;
    result.search = text(raw.search ?? "", 200, "Búsqueda");
    result.position = raw.position ?? "";
    if (result.position && !positions.includes(result.position))
      throw new Error("Posición desconocida.");
    result.minimum = Number(raw.minimum ?? 2);
    if (![1, 2, 3, 5].includes(result.minimum))
      throw new Error("Muestra inválida.");
    result.selected = raw.selected ?? null;
    if (result.selected !== null && !known.has(result.selected))
      throw new Error("Jugador desconocido.");
    const notes = raw.notes ?? {};
    if (!notes || typeof notes !== "object" || Array.isArray(notes))
      throw new Error("Notas inválidas.");
    let total = 0;
    for (const [id, note] of Object.entries(notes)) {
      if (!known.has(id)) throw new Error("Nota de jugador desconocido.");
      result.notes[id] = text(note, 4000, "Nota");
      total += note.length;
    }
    if (total > limits.notes)
      throw new Error("Se supera el límite global de notas.");
    if (
      !Array.isArray(raw.projects ?? []) ||
      (raw.projects ?? []).length > limits.projects
    )
      throw new Error("Demasiadas listas.");
    result.projects = (raw.projects ?? []).map((p) => {
      text(p.id, 80, "ID de lista");
      if (
        !/^[a-zA-Z0-9._-]+$/.test(p.id) ||
        !Array.isArray(p.players) ||
        p.players.length > 1000 ||
        p.players.some((id) => !known.has(id))
      )
        throw new Error("Lista inválida.");
      return {
        id: p.id,
        name: text(p.name, 80, "Lista"),
        players: [...new Set(p.players)],
      };
    });
    if (
      new Set(result.projects.map((p) => p.id)).size !== result.projects.length
    )
      throw new Error("Listas duplicadas.");
    result.project = raw.project ?? "";
    if (result.project && !result.projects.some((p) => p.id === result.project))
      throw new Error("Lista activa desconocida.");
    if (!Array.isArray(raw.rules ?? []) || (raw.rules ?? []).length > 30)
      throw new Error("Demasiadas búsquedas.");
    result.rules = (raw.rules ?? []).map(validateRule);
    if (new Set(result.rules.map((p) => p.id)).size !== result.rules.length)
      throw new Error("Búsquedas duplicadas.");
    result.rule = raw.rule ?? "";
    if (result.rule && !result.rules.some((p) => p.id === result.rule))
      throw new Error("Búsqueda activa desconocida.");
    result.onlyMatches = raw.onlyMatches === true;
    result.reviews = raw.reviews ?? [];
    if (
      !Array.isArray(result.reviews) ||
      result.reviews.length > limits.reviews
    )
      throw new Error("Revisiones inválidas.");
    for (const r of result.reviews) {
      if (
        !known.has(r.playerId) ||
        !["supports", "contradicts", "unclear"].includes(r.verdict) ||
        !Number.isFinite(r.second) ||
        r.second < 0 ||
        r.second > 86400
      )
        throw new Error("Revisión de vídeo inválida.");
      text(r.eventId, 100, "Evento");
      text(r.alias, 80, "Alias");
      text(r.note, 2000, "Revisión");
      text(r.videoName, 200, "Nombre de vídeo");
      if (
        !players
          .find((p) => p.id === r.playerId)
          .events.some((e) => e.id === r.eventId)
      )
        throw new Error("Evento desconocido.");
    }
    result.experiments = raw.experiments ?? [];
    if (
      !Array.isArray(result.experiments) ||
      result.experiments.length > limits.experiments
    )
      throw new Error("Experimentos inválidos.");
    if (
      new Set(result.experiments.map((e) => e.id)).size !==
      result.experiments.length
    )
      throw new Error("Planes duplicados.");
    for (const e of result.experiments) {
      await checkPlan(e);
      const { hash: claimed, ...plain } = e;
      if (
        (await hash(plain)) !== claimed ||
        !/^exp-[a-zA-Z0-9-]+$/.test(e.id) ||
        e.kind !== "plan_not_executed" ||
        !/^[a-f0-9]{64}$/.test(e.creatorKeyId)
      )
        throw new Error("Experimento alterado.");
      text(e.name, 100, "Experimento");
    }
    result.receipts = raw.receipts ?? [];
    if (!Array.isArray(result.receipts) || result.receipts.length > 100)
      throw new Error("Revisiones de experimento inválidas.");
    for (const receipt of result.receipts) {
      const experiment = result.experiments.find(
        (e) => e.id === receipt.payload?.experimentId,
      );
      if (!experiment) throw new Error("Plan de revisión desconocido.");
      await verifyDecision(receipt, experiment);
    }
    result.trustedKeys = raw.trustedKeys ?? [];
    if (
      !Array.isArray(result.trustedKeys) ||
      result.trustedKeys.length > 100 ||
      result.trustedKeys.some((k) => !/^[a-f0-9]{64}$/.test(k))
    )
      throw new Error("Claves de confianza inválidas.");
    await verifyLedger(raw.ledger ?? []);
    result.ledger = raw.ledger ?? [];
    return result;
  }
  const api = {
    metricIds,
    positions,
    limits,
    esc,
    normalize,
    canonical,
    hash,
    predict,
    csv,
    parseCSV,
    importCatalog,
    validateRule,
    match,
    peers,
    percentile,
    initial,
    appendLedger,
    verifyLedger,
    identity,
    plan,
    signDecision,
    verifyDecision,
    validateState,
  };
  root.SCOUT_CORE = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
