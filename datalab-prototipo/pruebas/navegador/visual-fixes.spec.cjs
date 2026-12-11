const { test, expect } = require('@playwright/test');

test('Museo keeps chronology years clear of their text', async ({ page }) => {
  await page.goto('/museo/');
  const rows = page.locator('.history-timeline > article');
  await expect(rows.first()).toBeVisible();
  const overlaps = await rows.evaluateAll(items => items.flatMap(item => {
    const year = item.querySelector('.history-year').getBoundingClientRect();
    const entry = item.querySelector('.history-entry').getBoundingClientRect();
    return year.right > entry.left + 1 ? [item.querySelector('.history-year').textContent.trim()] : [];
  }));
  expect(overlaps).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual( await page.evaluate(() => window.innerWidth));
});

test('Machine learning print action stays visible and inside the screen', async ({ page }) => {
  await page.goto('/proyectos/ml-tabla/');
  const button = page.locator('.ml-print-button');
  await expect(button).toBeVisible();
  const rect = await button.boundingBox();
  expect(rect).not.toBeNull();
  expect(rect.x).toBeGreaterThanOrEqual(0);
  expect(rect.x + rect.width).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  expect(rect.height).toBeGreaterThanOrEqual(44);
});

test('Female football map names the source and loads its responsive image', async ({ page }) => {
  await page.goto('/proyectos/futbol-femenino/');
  const map = page.locator('img[src^="mapa.png"]');
  await expect(map).toBeVisible();
  await expect(page.getByRole('link', { name: 'IGN-CNIG', exact: true })).toBeVisible();
  await expect(page.locator('figure').filter({ has: map }).locator('figcaption')).toContainText('CC BY 4.0');
  const dimensions = await map.evaluate(img => ({ width: img.naturalWidth, height: img.naturalHeight }));
  expect(dimensions.width).toBeGreaterThan(0);
  expect(dimensions.height).toBeGreaterThan(0);
  expect(dimensions.width / dimensions.height).toBeCloseTo(1.25, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
});
