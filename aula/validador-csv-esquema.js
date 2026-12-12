// Define el contrato neutral que usa el validador y se publica en formato JSON.
(function (root) {
  "use strict";

  const esquema = {
    format: "lineadepase-eventos-csv",
    schemaVersion: "1.0.0",
    title: "Esquema didáctico para eventos de fútbol",
    description: "Formato de trabajo de Línea de Pase; no es un estándar de ningún proveedor de datos.",
    csv: {
      encoding: "UTF-8, con o sin BOM",
      delimiters: [",", ";", "\t"],
      headerRow: true,
      oneEventPerRow: true,
      trimHeaderWhitespace: true,
      headerCaseInsensitive: true,
      skipBlankRows: true,
      allowDecimalCommaInsideCell: true,
    },
    limits: {
      maxFileSizeBytes: 5242880,
      maxEventRows: 10000,
      maxStoredIssueDescriptions: 200,
      maxDisplayedIssueExamples: 12,
    },
    columns: {
      match_id: {
        required: true,
        type: "string",
        description: "Identificador del partido dentro de la tabla.",
      },
      event_id: {
        required: true,
        type: "string",
        uniqueWith: "match_id",
        description: "Identificador del evento; la pareja partido-evento debe ser única.",
      },
      period: {
        required: true,
        type: "integer",
        minimum: 1,
        maximum: 4,
        description: "Periodo simplificado del partido.",
      },
      minute: {
        required: true,
        type: "number",
        minimum: 0,
        maximum: 150,
        unit: "minuto de partido",
        description: "Minuto de juego; admite valores decimales.",
      },
      team: {
        required: true,
        type: "string",
        description: "Etiqueta local del equipo que realiza el evento.",
      },
      event_type: {
        required: true,
        type: "string",
        description: "Tipo de evento según la fuente; no se valida contra una lista universal.",
      },
      x: {
        required: true,
        type: "number",
        minimum: 0,
        maximum: 105,
        unit: "metros",
        description: "Coordenada horizontal de inicio en un campo de 105 por 68 metros.",
      },
      y: {
        required: true,
        type: "number",
        minimum: 0,
        maximum: 68,
        unit: "metros",
        description: "Coordenada vertical de inicio en un campo de 105 por 68 metros.",
      },
      player: {
        required: false,
        type: "string",
        description: "Etiqueta local opcional de quien interviene.",
      },
      end_x: {
        required: false,
        type: "number",
        minimum: 0,
        maximum: 105,
        unit: "metros",
        pairWith: "end_y",
        description: "Coordenada horizontal final; debe aparecer junto a end_y.",
      },
      end_y: {
        required: false,
        type: "number",
        minimum: 0,
        maximum: 68,
        unit: "metros",
        pairWith: "end_x",
        description: "Coordenada vertical final; debe aparecer junto a end_x.",
      },
      outcome: {
        required: false,
        type: "string",
        description: "Resultado opcional del evento; sus categorías dependen de la fuente.",
      },
    },
    coordinateNotes: [
      "Las distancias deben estar expresadas en metros sobre una superficie de 105 por 68 metros.",
      "El esquema no establece el punto de origen ni la dirección de ataque; hay que confirmarlos para cada fuente.",
    ],
    validationNotes: [
      "Las columnas adicionales se señalan, pero sus valores no se validan.",
      "La herramienta no comprueba licencias, exactitud de los eventos, entrenamiento ni rendimiento predictivo.",
      "Si el delimitador es coma, las celdas que contengan comas decimales deben ir entre comillas.",
    ],
  };

  root.ValidadorCsvEsquema = esquema;
  if (typeof module !== "undefined" && module.exports) module.exports = esquema;
})(typeof globalThis !== "undefined" ? globalThis : window);
