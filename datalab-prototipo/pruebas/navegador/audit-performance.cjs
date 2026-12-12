#!/usr/bin/env node
// Medición sintética de carga fría; no sustituye a CrUX ni a datos de usuarios.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const PAGES = [
  ['Inicio', '/'], ['DataLab', '/datalab/'], ['Museo', '/museo/'], ['Juegos', '/play/'],
  ['Real Zaragoza', '/zaragoza/'], ['Pro', '/pro/'], ['Studio', '/studio/'],
  ['Media', '/media/'], ['Aula', '/aula/'],
];
const VIEWS = {
  desktop: { viewport: { width: 1440, height: 1000 }, isMobile: false, hasTouch: false },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: false, hasTouch: true },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};
// Limites preventivos sobre bytes transferidos por visita sin caché.
const BUDGETS = { sameOriginBytesPerPage: 1_200_000, singleResourceBytes: 512_000 };

function options(argv) {
  const parsed = { baseUrl: 'https://lineadepase.com', views: ['desktop', 'tablet', 'mobile'], paths: null, repeats: 1, output: path.join(os.tmpdir(), 'lineadepase-rendimiento.json') };
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (key === '--base-url' && argv[i + 1]) parsed.baseUrl = argv[++i].replace(/\/+$/, '');
    else if (key === '--views' && argv[i + 1]) parsed.views = argv[++i].split(',').map(x => x.trim()).filter(Boolean);
    else if (key === '--paths' && argv[i + 1]) parsed.paths = argv[++i].split(',').map(x => x.trim()).filter(Boolean);
    else if (key === '--repeat' && argv[i + 1]) parsed.repeats = Number(argv[++i]);
    else if (key === '--output' && argv[i + 1]) parsed.output = path.resolve(argv[++i]);
    else if (key === '--help') parsed.help = true;
    else throw new Error(`Opción desconocida o incompleta: ${key}`);
  }
  if (!parsed.views.length || parsed.views.some(view => !VIEWS[view])) throw new Error('Vistas válidas: desktop,tablet,mobile.');
  if (!Number.isInteger(parsed.repeats) || parsed.repeats < 1 || parsed.repeats > 5) throw new Error('--repeat debe estar entre 1 y 5.');
  if (parsed.paths && parsed.paths.some(route => !PAGES.some(([, knownRoute]) => knownRoute === route))) throw new Error('--paths debe contener rutas del sitio, por ejemplo /,/datalab/.');
  const base = new URL(parsed.baseUrl);
  if (!['http:', 'https:'].includes(base.protocol)) throw new Error('La URL base debe usar HTTP o HTTPS.');
  parsed.baseOrigin = base.origin;
  return parsed;
}

async function measure(browser, config, viewName, label, route, baseUrl, baseOrigin, repeat) {
  const context = await browser.newContext({ ...config, locale: 'es-ES', timezoneId: 'Europe/Madrid', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const failures = [];
  page.on('response', response => {
    if (response.status() >= 400 && new URL(response.url()).origin === baseOrigin) {
      failures.push({ status: response.status(), url: response.url() });
    }
  });
  await page.addInitScript(() => {
    window.__ldpMetrics = { lcp: null, cls: 0, longTasks: [] };
    if (!('PerformanceObserver' in window)) return;
    const supported = PerformanceObserver.supportedEntryTypes || [];
    if (supported.includes('largest-contentful-paint')) {
      new PerformanceObserver(list => {
        const last = list.getEntries().at(-1);
        if (last) {
          const element = last.element;
          window.__ldpMetrics.lcp = {
            ms: Math.round(last.startTime),
            tag: element?.tagName?.toLowerCase() || null,
            id: element?.id || null,
            className: typeof element?.className === 'string' ? element.className : null,
            source: last.url || element?.currentSrc || element?.src || null,
          };
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    }
    if (supported.includes('layout-shift')) {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__ldpMetrics.cls += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    }
    if (supported.includes('longtask')) {
      new PerformanceObserver(list => {
        window.__ldpMetrics.longTasks.push(...list.getEntries().map(entry => Math.round(entry.duration)));
      }).observe({ type: 'longtask', buffered: true });
    }
  });

  let navigationStatus = null;
  let gotoError = null;
  try {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'load', timeout: 45000 });
    navigationStatus = response?.status() ?? null;
    await page.waitForTimeout(400);
  } catch (error) {
    gotoError = error.message;
  }
  let metrics = null;
  if (navigationStatus === 200) {
    metrics = await page.evaluate(origin => {
      const nav = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      const sameOrigin = resources.filter(entry => {
        try { return new URL(entry.name).origin === origin; } catch { return false; }
      });
      const paints = performance.getEntriesByType('paint');
      const fcp = paints.find(entry => entry.name === 'first-contentful-paint');
      const imageResources = sameOrigin.filter(entry => entry.initiatorType === 'img');
      const transfer = entries => entries.reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
      const largestResources = sameOrigin.map(entry => ({
        url: entry.name,
        bytes: entry.transferSize || 0,
        initiator: entry.initiatorType,
      })).sort((a, b) => b.bytes - a.bytes).slice(0, 8);
      const meter = window.__ldpMetrics || {};
      return {
        htmlBytes: nav?.transferSize || 0,
        responseStartMs: Math.round(nav?.responseStart || 0),
        domContentLoadedMs: Math.round(nav?.domContentLoadedEventEnd || 0),
        loadEventMs: Math.round(nav?.loadEventEnd || 0),
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        lcpMs: meter.lcp?.ms ?? null,
        lcpElement: meter.lcp ? { tag: meter.lcp.tag, id: meter.lcp.id, className: meter.lcp.className, source: meter.lcp.source } : null,
        cls: Number((meter.cls || 0).toFixed(4)),
        estimatedTbtMs: (meter.longTasks || []).reduce((sum, duration) => sum + Math.max(0, duration - 50), 0),
        sameOriginResourceBytes: transfer(sameOrigin),
        sameOriginImageBytes: transfer(imageResources),
        resourceCount: sameOrigin.length,
        largestResources,
      };
    }, baseOrigin);
  }
  await context.close();
  return { view: viewName, repeat, area: label, path: route, status: navigationStatus, metrics, resourceFailures: failures, error: gotoError };
}

async function main() {
  const config = options(process.argv);
  if (config.help) {
    console.log('Uso: node audit-performance.cjs [--base-url URL] [--views desktop,tablet,mobile] [--paths /,/datalab/] [--repeat 1..5] [--output archivo.json]');
    return;
  }
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    const selectedPages = config.paths ? PAGES.filter(([, route]) => config.paths.includes(route)) : PAGES;
    for (const view of config.views) {
      for (let repeat = 1; repeat <= config.repeats; repeat++) {
        for (const [label, route] of selectedPages) results.push(await measure(browser, VIEWS[view], view, label, route, config.baseUrl, config.baseOrigin, repeat));
      }
    }
  } finally {
    await browser.close();
  }
  const report = {
    baseUrl: config.baseUrl,
    measuredAt: new Date().toISOString(),
    views: config.views,
    repeats: config.repeats,
    method: 'Chromium sin throttling de red/CPU; contextos nuevos y consentimiento por defecto. Métricas de laboratorio, no CrUX/RUM ni Core Web Vitals de campo.',
    budgets: BUDGETS,
    pages: results,
    ok: results.every(result => result.status === 200 && result.metrics && result.resourceFailures.length === 0
      && result.metrics.sameOriginResourceBytes <= BUDGETS.sameOriginBytesPerPage
      && result.metrics.largestResources.every(resource => resource.bytes <= BUDGETS.singleResourceBytes)),
  };
  await fs.mkdir(path.dirname(config.output), { recursive: true });
  await fs.writeFile(config.output, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`Vistas: ${config.views.join(', ')} · páginas: ${results.length} · estado: ${report.ok ? 'OK' : 'REVISAR'}`);
  for (const result of results) {
    const m = result.metrics;
    console.log(`${result.view.padEnd(7)} #${result.repeat} ${result.area.padEnd(14)} HTTP ${result.status ?? '—'} · LCP ${m?.lcpMs ?? 'n/d'} ms · CLS ${m?.cls ?? 'n/d'} · HTML ${m?.htmlBytes ?? 'n/d'} B · recursos ${m?.sameOriginResourceBytes ?? 'n/d'} B`);
    if (m && m.sameOriginResourceBytes > BUDGETS.sameOriginBytesPerPage) console.log(`  PRESUPUESTO: recursos de la página ${m.sameOriginResourceBytes} B > ${BUDGETS.sameOriginBytesPerPage} B`);
    for (const resource of m?.largestResources || []) {
      if (resource.bytes > BUDGETS.singleResourceBytes) console.log(`  PRESUPUESTO: recurso ${resource.bytes} B > ${BUDGETS.singleResourceBytes} B · ${resource.url}`);
    }
    if (m?.lcpElement) console.log(`  LCP: ${m.lcpElement.tag || 'elemento'}${m.lcpElement.id ? `#${m.lcpElement.id}` : ''}${m.lcpElement.className ? `.${m.lcpElement.className.trim().replace(/\s+/g,'.')}` : ''}${m.lcpElement.source ? ` · ${m.lcpElement.source}` : ''}`);
    for (const failure of result.resourceFailures) console.log(`  RECURSO ${failure.status} ${failure.url}`);
    if (result.error) console.log(`  ERROR ${result.error}`);
  }
  console.log(`Informe: ${config.output}`);
  if (!report.ok) process.exitCode = 1;
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
