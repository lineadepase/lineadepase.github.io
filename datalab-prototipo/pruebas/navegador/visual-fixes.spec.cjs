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
