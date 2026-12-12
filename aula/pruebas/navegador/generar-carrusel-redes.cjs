// Genera láminas PNG y SVG a partir de cifras verificadas del experimento.
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
const salida = path.join(raiz, "aula", "redes");
const tinta = "#14221c";
const verde = "#17664f";
const verdeClaro = "#e4f0e8";
const naranja = "#a74813";
const papel = "#fbfaf6";
const gris = "#53645b";

// Cada frase se parte aquí para controlar su ancho y conservar la misma
// composición al exportar el SVG y la imagen PNG.
const laminas = [
  {
    tipo: "portada",
    etiqueta: "MACHINE LEARNING Y FÚTBOL",
    titulo: ["¿Qué podemos", "concluir del", "experimento?"],
    acento: "mirando fútbol?",
    texto: ["Una demostración para entender cómo se", "entrena y se examina una predicción."],
  },
  {
    tipo: "datos",
    etiqueta: "01 · LOS DATOS",
    titulo: ["Empezamos con", "240 perfiles"],
    acento: "inventados",
    texto: ["No son futbolistas ni partidos reales.", "Las variables y los pases se simularon", "para explicar el método sin usar datos", "de proveedores ni de clubes."],
  },
  {
    tipo: "prueba",
    etiqueta: "02 · EL EXAMEN",
    titulo: ["Separamos", "los perfiles"],
    acento: "antes de probar",
    texto: ["180 perfiles se usaron para ajustar la", "recta. Otros 60 quedaron reservados", "para comprobar sus estimaciones."],
  },
  {
    tipo: "metricas",
    etiqueta: "03 · LA COMPARACIÓN",
    titulo: ["El modelo tuvo", "menos error"],
    acento: "Pases por 90",
    texto: ["Error medio en los mismos", "60 perfiles de examen. No es un", "porcentaje ni una nota de jugador."],
  },
  {
    tipo: "lectura",
    etiqueta: "04 · QUÉ APRENDIÓ",
    titulo: ["Recuperó parte", "de un patrón"],
    acento: "que ya estaba programado",
    texto: ["La simulación había introducido una", "relación entre variables y pases.", "El modelo recuperó parte de ella."],
  },
  {
    tipo: "limites",
    etiqueta: "05 · EL LÍMITE",
    titulo: ["Esto no demuestra", "que funcione en"],
    acento: "el fútbol real",
    texto: ["No evalúa jugadores ni clubes, ni prueba", "que mejore el scouting o las decisiones.", "Para investigar fútbol real hacen falta", "datos autorizados, una prueba pertinente", "y revisión profesional.", "Consulta las conclusiones en:", "lineadepase.com/aula/conclusiones.html"],
  },
];

// Escapa el texto porque las frases se insertan dentro de nodos SVG.
function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[caracter]);
}

// Escribe cada línea en su propio tspan; SVG no ajusta el texto automáticamente.
function bloqueTexto(lineas, x, y, tamano, color, peso = 500, alto = tamano * 1.28) {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="Arial, Helvetica, sans-serif" font-size="${tamano}" font-weight="${peso}">${lineas.map((linea, indice) => `<tspan x="${x}" dy="${indice ? alto : 0}">${escapar(linea)}</tspan>`).join("")}</text>`;
}

// Dibuja un esquema distinto según el tema de la lámina.
function decoracionCampo(tipo) {
  if (["portada", "lectura"].includes(tipo)) {
    return `<g fill="none" stroke="${verdeClaro}" stroke-width="3" opacity=".9"><rect x="760" y="138" width="230" height="320" rx="8"/><line x1="875" y1="138" x2="875" y2="458"/><circle cx="875" cy="298" r="44"/><rect x="760" y="215" width="46" height="166"/><rect x="944" y="215" width="46" height="166"/></g><g fill="${verde}" stroke="${papel}" stroke-width="5"><circle cx="795" cy="251" r="12"/><circle cx="854" cy="300" r="12"/><circle cx="913" cy="250" r="12"/><circle cx="959" cy="331" r="12"/></g><path d="M795 251 L854 300 L913 250 L959 331" fill="none" stroke="${naranja}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 13"/>`;
  }
  if (tipo === "datos") {
    return `<g fill="${verdeClaro}">${Array.from({ length: 36 }, (_, i) => `<circle cx="${780 + (i % 6) * 38}" cy="${190 + Math.floor(i / 6) * 38}" r="12"/>`).join("")}</g><text x="890" y="490" text-anchor="middle" fill="${verde}" font-family="Arial, sans-serif" font-size="28" font-weight="700">240</text>`;
  }
  if (tipo === "prueba") {
    return `<rect x="740" y="176" width="250" height="120" rx="18" fill="${verdeClaro}"/><text x="865" y="226" text-anchor="middle" fill="${verde}" font-family="Arial, sans-serif" font-size="42" font-weight="800">180</text><text x="865" y="265" text-anchor="middle" fill="${tinta}" font-family="Arial, sans-serif" font-size="22">para ajustar</text><rect x="740" y="322" width="250" height="120" rx="18" fill="#f7e9de"/><text x="865" y="372" text-anchor="middle" fill="${naranja}" font-family="Arial, sans-serif" font-size="42" font-weight="800">60</text><text x="865" y="411" text-anchor="middle" fill="${tinta}" font-family="Arial, sans-serif" font-size="22">para examinar</text>`;
  }
  if (tipo === "metricas") {
    return `<rect x="704" y="164" width="326" height="142" rx="18" fill="${verdeClaro}"/><text x="738" y="213" fill="${gris}" font-family="Arial, sans-serif" font-size="22" font-weight="700">MODELO LINEAL</text><text x="738" y="276" fill="${verde}" font-family="Arial, sans-serif" font-size="56" font-weight="800">3,80</text><rect x="704" y="328" width="326" height="142" rx="18" fill="#f7e9de"/><text x="738" y="377" fill="${gris}" font-family="Arial, sans-serif" font-size="22" font-weight="700">REFERENCIA SENCILLA</text><text x="738" y="440" fill="${naranja}" font-family="Arial, sans-serif" font-size="56" font-weight="800">5,62</text>`;
  }
  return `<g fill="none" stroke="${verde}" stroke-width="5"><circle cx="850" cy="250" r="47"/><circle cx="750" cy="390" r="34"/><circle cx="950" cy="390" r="34"/><path d="M823 286 L770 360 M878 286 L930 360"/></g><g fill="${verdeClaro}"><circle cx="850" cy="250" r="28"/><circle cx="750" cy="390" r="18"/><circle cx="950" cy="390" r="18"/></g><text x="850" y="500" text-anchor="middle" fill="${gris}" font-family="Arial, sans-serif" font-size="21">variables → estimación</text>`;
}

// La lámina vertical está pensada para carruseles 4:5 de redes sociales.
// El título, la explicación y el pie conservan siempre las mismas posiciones.
function svgLamina(lamina, numero, formato) {
  const { ancho, alto } = formato;
  const grande = ancho === 1200;
  const margen = grande ? 88 : 78;
  const yTitulo = grande ? 240 : 300;
  const tamanoTitulo = grande ? 68 : 70;
  const cuerpoY = grande ? 480 : 635;
  const tamanoCuerpo = grande ? 28 : 30;
  const titulo = bloqueTexto(lamina.titulo, margen, yTitulo, tamanoTitulo, tinta, 800, tamanoTitulo * 1.1);
  const yAcento = yTitulo + lamina.titulo.length * tamanoTitulo * 1.1 + (grande ? 6 : 8);
  const tituloAcento = bloqueTexto([lamina.acento], margen, yAcento, grande ? 48 : 48, verde, 800, 54);
  const cuerpo = bloqueTexto(lamina.texto, margen, cuerpoY, tamanoCuerpo, gris, 500, tamanoCuerpo * 1.45);
  const adornos = !grande ? decoracionCampo(lamina.tipo) : "";
  const tarjeta = lamina.tipo === "metricas" && grande
    ? `<g><rect x="660" y="202" width="470" height="150" rx="24" fill="${verdeClaro}"/><text x="706" y="258" fill="${gris}" font-family="Arial,sans-serif" font-size="24" font-weight="700">MODELO LINEAL</text><text x="706" y="322" fill="${verde}" font-family="Arial,sans-serif" font-size="60" font-weight="800">3,80</text><rect x="660" y="378" width="470" height="150" rx="24" fill="#f7e9de"/><text x="706" y="434" fill="${gris}" font-family="Arial,sans-serif" font-size="24" font-weight="700">REFERENCIA SENCILLA</text><text x="706" y="498" fill="${naranja}" font-family="Arial,sans-serif" font-size="60" font-weight="800">5,62</text></g>`
    : "";
  const miniTexto = grande ? "" : cuerpo;
  const miniTitulo = grande ? bloqueTexto(lamina.titulo, margen, 270, 46, tinta, 800, 52) : titulo;
  const miniAcento = grande ? bloqueTexto([lamina.acento], margen, 390, 40, verde, 800, 46) : tituloAcento;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" role="img" aria-labelledby="titulo descripcion"><title id="titulo">${escapar(lamina.etiqueta)} — Línea de Pase</title><desc id="descripcion">${escapar([...lamina.titulo, lamina.acento, ...lamina.texto].join(". "))}</desc><rect width="100%" height="100%" fill="${papel}"/><rect x="0" y="0" width="${ancho}" height="22" fill="${verde}"/><text x="${margen}" y="${grande ? 112 : 144}" fill="${verde}" font-family="Arial,sans-serif" font-size="${grande ? 22 : 24}" font-weight="800" letter-spacing="3">${escapar(lamina.etiqueta)}</text>${adornos}${miniTitulo}${miniAcento}${miniTexto}${tarjeta}<line x1="${margen}" y1="${alto - 118}" x2="${ancho - margen}" y2="${alto - 118}" stroke="#d5ded6" stroke-width="2"/><text x="${margen}" y="${alto - 70}" fill="${tinta}" font-family="Arial,sans-serif" font-size="22" font-weight="700">LÍNEA DE PASE</text><text x="${ancho - margen}" y="${alto - 70}" text-anchor="end" fill="${gris}" font-family="Arial,sans-serif" font-size="21">${String(numero).padStart(2, "0")} / 06</text><text x="${margen}" y="${alto - 34}" fill="${gris}" font-family="Arial,sans-serif" font-size="18" letter-spacing="1">DEMOSTRACIÓN DIDÁCTICA · PERFILES INVENTADOS</text></svg>`;
}

// Prepara una tarjeta horizontal para las vistas previas Open Graph y Twitter.
// Las cifras y el aviso de datos inventados se leen incluso en una miniatura.
function svgVistaPrevia() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="titulo descripcion"><title id="titulo">Conclusiones del experimento de Línea de Pase</title><desc id="descripcion">Una demostración didáctica con perfiles inventados. Compara los errores del modelo y una referencia sencilla; no demuestra rendimiento en fútbol real.</desc><rect width="1200" height="630" fill="${papel}"/><rect width="1200" height="18" fill="${verde}"/><text x="74" y="104" fill="${verde}" font-family="Arial,sans-serif" font-size="21" font-weight="800" letter-spacing="3">AULA DE LÍNEA DE PASE · DATOS INVENTADOS</text><text x="74" y="205" fill="${tinta}" font-family="Arial,sans-serif" font-size="58" font-weight="800">¿Qué podemos</text><text x="74" y="270" fill="${tinta}" font-family="Arial,sans-serif" font-size="58" font-weight="800">concluir del</text><text x="74" y="335" fill="${tinta}" font-family="Arial,sans-serif" font-size="58" font-weight="800">experimento?</text><text x="74" y="398" fill="${gris}" font-family="Arial,sans-serif" font-size="25">240 perfiles ficticios · 180 para ajustar · 60 para examinar</text><rect x="740" y="165" width="390" height="132" rx="20" fill="${verdeClaro}"/><text x="778" y="215" fill="${gris}" font-family="Arial,sans-serif" font-size="21" font-weight="700">MODELO LINEAL</text><text x="778" y="272" fill="${verde}" font-family="Arial,sans-serif" font-size="52" font-weight="800">3,80</text><rect x="740" y="318" width="390" height="132" rx="20" fill="#f7e9de"/><text x="778" y="368" fill="${gris}" font-family="Arial,sans-serif" font-size="21" font-weight="700">REFERENCIA SENCILLA</text><text x="778" y="425" fill="${naranja}" font-family="Arial,sans-serif" font-size="52" font-weight="800">5,62</text><text x="74" y="486" fill="${verde}" font-family="Arial,sans-serif" font-size="22" font-weight="700">Pases por 90 de error medio · experimento sintético</text><line x1="74" y1="530" x2="1126" y2="530" stroke="#d5ded6" stroke-width="2"/><text x="74" y="575" fill="${tinta}" font-family="Arial,sans-serif" font-size="20" font-weight="700">LÍNEA DE PASE</text><text x="1126" y="575" text-anchor="end" fill="${gris}" font-family="Arial,sans-serif" font-size="20">No es una evaluación de futbolistas reales</text></svg>`;
}

async function main() {
  await fs.mkdir(salida, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    // Guarda cada lámina en SVG para editarla y en PNG para subirla directamente.
    const pagina = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
    for (const [indice, lamina] of laminas.entries()) {
      const nombre = `machine-learning-futbol-${String(indice + 1).padStart(2, "0")}`;
      const svg = svgLamina(lamina, indice + 1, { ancho: 1080, alto: 1350 });
      await fs.writeFile(path.join(salida, `${nombre}.svg`), svg, "utf8");
      await pagina.setContent(`<html><head><style>html,body{margin:0;width:1080px;height:1350px;overflow:hidden}svg{display:block;width:1080px;height:1350px}</style></head><body>${svg}</body></html>`);
      await pagina.screenshot({ path: path.join(salida, `${nombre}.png`) });
    }
    const portada = svgVistaPrevia();
    await fs.writeFile(path.join(raiz, "aula", "share-card-conclusiones.svg"), portada, "utf8");
    await pagina.setViewportSize({ width: 1200, height: 630 });
    await pagina.setContent(`<html><head><style>html,body{margin:0;width:1200px;height:630px;overflow:hidden}svg{display:block;width:1200px;height:630px}</style></head><body>${portada}</body></html>`);
    await pagina.screenshot({ path: path.join(raiz, "aula", "share-card-conclusiones.png") });
    console.log(`Se generaron seis láminas 1080×1350 y una vista previa social 1200×630 en ${salida}.`);
  } finally {
    // Cierra Chromium aunque una exportación falle a mitad del proceso.
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
