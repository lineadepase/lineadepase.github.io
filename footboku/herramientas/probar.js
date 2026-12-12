// Prueba de extremo a extremo: juega todos los casos en un navegador real.
// Requiere Playwright:  npm install playwright && npx playwright install chromium
// Uso: node herramientas/probar.js
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const { chromium } = require(process.env.FOOTBOKU_PLAYWRIGHT || 'playwright');
const F = require('../motor.js');
const raiz = path.join(__dirname, '..');
const ctx = { window: {} };
for (const f of ['plantilla.js', 'casos.js']) vm.runInNewContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx);
const PL = ctx.window.FOOTBOKU_PLANTILLA, casos = ctx.window.FOOTBOKU_CASOS;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(ok => server.listen(0, ok));
  const base = `http://localhost:${server.address().port}/`;
  const navegador = await chromium.launch();
  let fallos = 0;
  for (const bruto of casos) {
    const c = F.preparar(JSON.parse(JSON.stringify(bruto)), PL);
    const sol = F.soluciones(c, null, 2)[0], resp = F.culpableDe(c, sol);
    const page = await navegador.newPage({ viewport: { width: 1200, height: 1400 } });
    const errores = []; page.on('pageerror', e => errores.push(e.message));
    // Simula la fecha del caso y marca el tutorial como visto
    await page.addInitScript(fecha => {
      const R = Date, t = new R(fecha + 'T10:00:00').getTime();
      window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } };
      localStorage.setItem('footboku-tutorial-visto', 'true');
    }, c.fecha);
    try {
      await page.goto(base);
      const titulo = await page.textContent('#title');
      if (titulo !== c.titulo) throw new Error(`Se esperaba «${c.titulo}» y se muestra «${titulo}»`);
      if (!(await page.textContent('#ranking')).includes('Aún no')) throw new Error('La clasificación revela casos sin resolver');
      await page.click('#hint');
      for (const id of c.ids) if (id !== c.fijo.id) {
        await page.click(`#players .player:has(.number:text-is("${id}"))`);
        await page.click(`#board .cell:nth-child(${sol[id] + 1})`);
      }
      await page.click('#check');
      if (await page.isHidden('#accusation')) throw new Error('La solución correcta no se acepta: ' + await page.textContent('#status'));
      const otro = c.ids.find(id => id !== resp);
      await page.click(`#accuse-choices button:has-text("${c.jugadores.find(p => p.id === otro).nombre}")`);
      await page.click(`#accuse-choices button:has-text("${c.jugadores.find(p => p.id === resp).nombre}")`);
      if (await page.isHidden('#win')) throw new Error('No aparece la pantalla de victoria');
      const share = await page.textContent('#share-preview');
      if (!share.includes(`#${c.numero}`)) throw new Error('El texto para compartir no es correcto');
      if (!share.includes(`?caso=${c.numero}`)) throw new Error('Falta el enlace permanente al caso');
      if (!(await page.isDisabled('#undo'))) throw new Error('Se permite deshacer después de ganar');
      if (share.includes(c.jugadores.find(p => p.id === resp).nombre)) throw new Error('El texto para compartir revela al responsable');
      const ranking = await page.textContent('#ranking');
      if (!ranking.includes(c.jugadores.find(p => p.id === resp).nombre)) throw new Error('El responsable no aparece en la clasificación');
      if (errores.length) throw new Error('Errores de JavaScript: ' + errores.join(' | '));
      console.log(`✓ #${c.numero} ${c.titulo} · ${c.jugadores.find(p => p.id === resp).nombre}`);
    } catch (e) { fallos++; console.log(`✗ #${c.numero} ${c.titulo}: ${e.message}`); }
    await page.close();
  }
  // Caso futuro bloqueado, tutorial y móvil
  const p = await navegador.newPage({ viewport: { width: 375, height: 800 } });
  await p.addInitScript(() => { const R = Date, t = new R('2026-12-12T10:00:00').getTime(); window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }; });
  await p.goto(base + '?caso=9');
  const bloqueado = (await p.textContent('#title')) !== casos.find(x => x.numero === 9).titulo;
  const tutorial = await p.evaluate(() => document.getElementById('tutorial').open);
  const desborda = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(`${bloqueado ? '✓' : '✗'} Los casos futuros no se pueden abrir`);
  console.log(`${tutorial ? '✓' : '✗'} El tutorial aparece en la primera visita`);
  console.log(`${!desborda ? '✓' : '✗'} En móvil (375 px) no hay desbordamiento horizontal`);
  if (!bloqueado || !tutorial || desborda) fallos++;
  await navegador.close(); server.close();
  console.log(fallos ? `\n${fallos} pruebas fallidas` : '\nTodo correcto');
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
