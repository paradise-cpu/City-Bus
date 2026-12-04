import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const sizes = [
  { name: 'mobile 390x844', width: 390, height: 844 },
  { name: 'tablet 768x1024', width: 768, height: 1024 },
  { name: 'desktop 1440x900', width: 1440, height: 900 }
];

for (const size of sizes) {
  test(`layout has no horizontal overflow at ${size.name}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
    expect(dimensions.document, `document overflows viewport: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport + 1);
    await expect(page.locator('#journey-form')).toBeVisible();
  });
}

test('navigation and mobile menu open, navigate, and close', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('link', { name: 'Explore routes' }).click();
  await expect(page).toHaveURL(/#routes$/);
  await expect(page.getByRole('heading', { name: 'Explore routes' })).toBeVisible();
  await expect(page.locator('#main-nav')).not.toHaveClass(/open/);
  await page.getByRole('link', { name: 'Bus map' }).click();
  await expect(page.getByRole('heading', { name: 'Phnom Penh bus map' })).toBeVisible();
});

test('journey search suggestions, keyboard selection, swapping, and matching results', async ({ page }) => {
  await page.goto('/');
  const origin = page.getByRole('textbox', { name: 'Starting point' });
  const destination = page.getByRole('textbox', { name: 'Your destination' });
  await origin.fill('Wat');
  await expect(page.getByRole('option', { name: /Wat Phnom/ })).toBeVisible();
  await origin.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(origin).toHaveValue('Wat Phnom');
  await destination.fill('Central');
  await page.getByRole('option', { name: /Central Market/ }).click();
  await page.getByRole('button', { name: /Find my bus/ }).click();
  await expect(page.locator('.journey-card')).toContainText('SAMPLE ROUTE 01');
  await page.getByRole('button', { name: 'Swap starting point and destination' }).click();
  await expect(origin).toHaveValue('Central Market');
  await expect(destination).toHaveValue('Wat Phnom');
});

test('route filtering and route detail selection work', async ({ page }) => {
  await page.goto('/#routes');
  await page.getByLabel('Search routes').fill('Russian Market');
  await expect(page.locator('.route-list-item')).toHaveCount(1);
  await expect(page.locator('.route-list-item')).toContainText('Russian Market');
  await page.getByLabel('Search routes').fill('');
  await page.getByRole('button', { name: /Route 03/ }).first().click();
  await expect(page.locator('#route-details')).toContainText('Route 03');
});

test('map zoom, route filter, map stop selection and saved stop toggle work', async ({ page }) => {
  await page.goto('/#map');
  const map = page.locator('#main-map');
  const svg = map.locator('.map-svg');
  await map.getByRole('button', { name: 'Zoom in' }).click();
  await expect(svg).toHaveAttribute('data-zoom', '1.08');
  await map.getByRole('button', { name: 'Reset map' }).click();
  await expect(svg).toHaveAttribute('data-zoom', '1');
  await page.getByLabel('Filter by route').selectOption('02');
  await page.locator('[data-map-stop="s4"]').click();
  await expect(page.locator('#selected-stop-panel')).toContainText('Royal Palace');
  await page.getByRole('button', { name: /Save stop/ }).click();
  await expect(page.locator('#selected-stop-panel')).toContainText('Remove favorite');
  await page.reload();
  await page.locator('[data-map-stop="s4"]').click();
  await expect(page.locator('#selected-stop-panel')).toContainText('Remove favorite');
  await page.getByRole('button', { name: /Remove favorite/ }).click();
  await expect(page.locator('#selected-stop-panel')).toContainText('Save stop');
});

test('stops can be searched and selected', async ({ page }) => {
  await page.goto('/#stops');
  await page.getByLabel('Search bus stops').fill('Night Market');
  await expect(page.locator('#stop-list')).toContainText('Night Market');
  await page.locator('#stop-list [data-stop="s2"]').click();
  await expect(page.locator('#selected-stop-panel')).toContainText('Night Market');
});

test('language and theme preferences persist after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Change language' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'km');
  await expect(page.locator('h1')).toContainText('ទីក្រុង');
  await page.getByRole('button', { name: 'Change language' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('body')).toHaveClass(/theme-dark/);
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/theme-dark/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).not.toHaveClass(/theme-dark/);
});

test('keyboard users can reach skip link and interactive controls have names', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const skipStyle = await page.getByRole('link', { name: 'Skip to content' }).evaluate(el => getComputedStyle(el).outlineStyle);
  expect(skipStyle).not.toBe('none');
  await expect(page.getByRole('textbox', { name: 'Starting point' })).toHaveAttribute('aria-controls', 'origin-suggestions');
  await expect(page.getByRole('textbox', { name: 'Your destination' })).toHaveAttribute('aria-controls', 'destination-suggestions');
});

test('axe accessibility scan on homepage and map', async ({ page }) => {
  await page.goto('/');
  const homeResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(homeResults.violations, JSON.stringify(homeResults.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) }), null, 2)).toBe([]);
  await page.goto('/#map');
  const mapResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(mapResults.violations, JSON.stringify(mapResults.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) }), null, 2)).toBe([]);
});
