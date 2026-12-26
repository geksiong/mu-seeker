import { expect, test, type Page } from '@playwright/test';

const seen = (page: Page) => page.addInitScript(() => localStorage.setItem('seeker.seen', 'true'));

test('a first visit opens with one breath, a second does not', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/begin/');
  await expect(page.getByText('Breathe in.')).toBeVisible();
  await page.getByRole('link', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Who is looking?' })).toBeVisible();
});

test('day and night are remembered', async ({ page }) => {
  await seen(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Night' }).click();
  await page.goto('/library/');
  await expect(page.getByRole('button', { name: 'Day' })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(19, 19, 20)');
});

test('the river opens a linked entry and changes its telling', async ({ page }) => {
  await page.goto('/trace/#linji');
  const row = page.locator('#linji');
  await expect(row.locator('[data-tells=story]')).toBeVisible();
  await row.getByRole('button', { name: 'What historians say' }).click();
  await expect(row.locator('[data-tells=history]')).toBeVisible();
  await expect(row.locator('[data-tells=story]')).toBeHidden();
  const all = await page.locator('.threads path').count();
  await page.getByRole('button', { name: 'Texts', exact: true }).click();
  expect(await page.locator('.threads path').count()).toBeLessThan(all);
});

test('a comparison can be linked to', async ({ page }) => {
  await page.goto('/compare/');
  await page.getByRole('button', { name: 'Stoicism' }).click();
  await page.locator('[data-choice=question] button').last().click();
  await expect(page).toHaveURL(/q=death&with=stoic/);
  await page.reload();
  await expect(page.locator('[data-pair]:visible')).toHaveAttribute('data-pair', 'death stoic');
  await page.locator('[data-pair]:visible').getByRole('link').click();
  await expect(page).toHaveURL('/library/stoicism/');
});

test('Taoist, Buddhist or both runs to its end', async ({ page }) => {
  await page.goto('/compare/');
  const box = page.locator('[data-influences]');
  for (let i = 0; i < 8; i++) { await box.getByRole('button', { name: 'Both' }).click(); await box.locator('.main').click(); }
  await expect(box).toContainText('agreed on');
  await expect(page.locator('[data-pattern]')).toBeVisible();
});

test('taking everything out of Zen leaves nothing', async ({ page }) => {
  await page.goto('/zen/');
  for (const part of await page.locator('[data-part]').all()) await part.click();
  await expect(page.locator('[data-remains]')).toContainText('Nothing left.');
});

test('shelves are folded, and the way back from an article opens its own', async ({ page }) => {
  await seen(page);
  await page.goto('/library/');
  const poet = page.getByRole('link', { name: /Ryōkan and the hermit poets/ });
  await expect(poet).toBeHidden();
  await page.getByText('Zen and beauty').click();
  await poet.click();
  await page.getByRole('link', { name: 'Library' }).first().click();
  await expect(page).toHaveURL('/library/#arts');
  await expect(poet).toBeVisible();
  await expect(page.locator('#arts summary')).toBeInViewport();
  await expect(page.locator('details.shelf[open]')).toHaveCount(1);
});

test('the home page leads to the short path', async ({ page }) => {
  await seen(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'A short path' }).click();
  await expect(page).toHaveURL('/library/short-path/');
});
