import { expect, test } from '@playwright/test';
import type { Doc } from '../../src/lib/search';

test('searching from the library, opening a passage and coming back', async ({ page }) => {
  await page.goto('/library/');
  await page.getByRole('searchbox').fill('dogen');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/search\/\?q=dogen/);
  await expect(page.locator('.results li').first()).toContainText('Dōgen');
  await page.getByRole('searchbox').fill('is mu a mantra');
  const passage = page.locator('.results li').first().locator('.passage').first();
  await expect(passage).toContainText('Is Mu a mantra?');
  await passage.click();
  await expect(page.locator('#is-mu-a-mantra')).toBeInViewport();
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('is mu a mantra');
  await expect(page.locator('.results li').first()).toContainText('Mantras and dharanis');
});

test('a slip is mended, nonsense is admitted, and markup stays text', async ({ page }) => {
  await page.goto('/search/?q=bodhidarma');
  await expect(page.getByRole('status')).toContainText('for “bodhidharma”');
  await page.getByRole('searchbox').fill('<img src=x> qqqq');
  await expect(page.getByRole('status')).toContainText('Nothing found');
  await expect(page.locator('main img')).toHaveCount(0);
});

test('results open the koan or the folded part they name', async ({ page }) => {
  await page.goto('/inquire/koan/?koan=who');
  await expect(page.locator('blockquote:visible')).toContainText('Bassui');
  await page.goto('/zen/#teaching-impermanence');
  await expect(page.locator('#teaching-impermanence')).toHaveAttribute('open', '');
});

test('every address in the index exists', async ({ request }) => {
  const docs: Doc[] = await (await request.get('/search.json')).json(), pages = new Map<string, string>(), missing: string[] = [];
  for (const url of new Set(docs.flatMap(d => [d.url, ...d.passages.map(p => p.url)]))) {
    const [path, id] = url.split('#');
    if (!pages.has(path)) { const r = await request.get(path); pages.set(path, r.ok() ? await r.text() : ''); }
    if (!pages.get(path) || id && !pages.get(path)!.includes(`id="${id}"`)) missing.push(url);
  }
  expect(docs.length).toBeGreaterThan(100);
  expect(missing).toEqual([]);
});
