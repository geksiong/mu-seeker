import { expect, test } from '@playwright/test';

const after = '[data-after]';

test('find the self, then keep a note', async ({ page }) => {
  await page.goto('/inquire/self/');
  for (let i = 0; i < 10; i++) { await page.getByRole('button', { name: 'Mine' }).click(); await page.locator('.reply .main').click(); }
  await expect(page.locator('.lab')).toContainText('You called 10 of them “mine”');
  await page.getByLabel('Which one was hardest to place?').fill('<b>the chooser</b>');
  await page.getByRole('button', { name: 'Keep in journal' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();

  await page.goto('/journal/');
  const entry = page.locator('.entries li');
  await expect(entry).toContainText('Find the self');
  await expect(entry).toContainText('<b>the chooser</b>');
  await page.getByRole('button', { name: 'Let go' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(entry).toContainText('the chooser');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download as text' }).click();
  expect((await download).suggestedFilename()).toBe('seeker-journal.txt');
});

test('thought stream', async ({ page }) => {
  await page.clock.install();
  await page.goto('/inquire/stream/');
  for (let i = 0; i < 8; i++) { await page.getByLabel('Your thought', { exact: true }).fill(`thought ${i}`); await page.getByRole('button', { name: 'Let go' }).click(); }
  await page.getByRole('button', { name: 'Have no thoughts' }).click();
  for (let i = 0; i < 3; i++) await page.locator('.tapper').click();
  await page.clock.runFor(21_000);
  await expect(page.locator('.lab')).toContainText('3 got through.');
  await expect(page.locator(after)).toBeVisible();
});

test('the second arrow', async ({ page }) => {
  await page.goto('/inquire/arrow/');
  await page.getByLabel(/What happened/).fill('No reply');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Look at the arrows' }).click();
  await expect(page.getByRole('status').first()).toHaveText('Tap at least one, or write your own.');
  await page.getByRole('button', { name: 'It’s my fault.' }).click();
  await page.getByLabel('Another sentence').fill('Typical.');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('button', { name: 'Look at the arrows' }).click();
  for (const arrow of await page.locator('.arrows button').all()) await arrow.click();
  await expect(page.locator('.lab')).toContainText('2 more were added');
  await expect(page.locator(after)).toBeVisible();
  await page.getByRole('button', { name: 'Try another' }).click();
  await expect(page.locator(after)).toBeHidden();
});

test('a cup of tea', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/inquire/tea/');
  await page.getByRole('button', { name: 'cup of tea' }).press('Enter');
  await expect(page.locator('.node')).toHaveCount(6);
  await page.getByRole('button', { name: 'Open everything' }).click();
  await page.getByRole('button', { name: 'Take one thing away' }).click();
  await page.getByRole('button', { name: 'rain', exact: true }).press('Enter');
  await expect(page.locator('.say')).toContainText('and you are one of them');
  await expect(page.locator(after)).toBeVisible();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.node')).toHaveCount(1);
});

test('picking and choosing', async ({ page }) => {
  await page.goto('/inquire/choose/');
  for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Like', exact: true }).click();
  await expect(page.locator('.lab')).toContainText('on the one day you had planned to be outside');
  for (const verdict of ['Dislike', 'Dislike', 'Dislike', 'Like', 'Like', 'Like']) await page.getByRole('button', { name: verdict, exact: true }).click();
  await expect(page.locator('.lab')).toContainText('3 of 6 changed sides.');
  await page.getByRole('button', { name: 'One more thing' }).click();
  for (let i = 0; i < 3; i++) { await expect(page.locator(after)).toBeHidden(); await page.getByRole('button', { name: 'Cut off' }).click(); }
  await expect(page.locator(after)).toBeVisible();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.lab')).toContainText('1 of 6');
  await expect(page.locator(after)).toBeHidden();
});

test('looking for anger', async ({ page }) => {
  await page.goto('/inquire/anger/');
  const tap = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await tap('I can feel it');
  for (const [place, strength] of [['Chest', 'Strong'], ['Chest', 'Clear'], ['Throat', 'Fierce']]) { await tap('I have looked'); await tap(place); await tap(strength); }
  await expect(page.locator(after)).toBeHidden();
  await tap('I have looked'); await tap('I can’t find it');
  await expect(page.locator('.lab')).toContainText('It grew when you told the story again.');
  await expect(page.locator('.lab')).toContainText('in 2 different places');
  await expect(page.locator(after)).toBeVisible();
  await tap('Start again');
  await expect(page.locator(after)).toBeHidden();
  await tap('Nothing comes');
  await expect(page.locator(after)).toContainText('Bring it out');
});

test('the koan room carries its koan into the sit', async ({ page }) => {
  await page.goto('/inquire/koan/');
  await page.locator('[data-choice=koan] button').last().click();
  const id = await page.locator('[data-koan]:visible').first().getAttribute('data-koan');
  await page.getByLabel('Your response').fill('Mu');
  await page.getByRole('button', { name: 'Offer' }).click();
  await expect(page.getByText('The question is still here.')).toBeVisible();
  await page.getByRole('link', { name: 'Carry this into sitting' }).click();
  await expect(page.locator('[data-choice=koan] [aria-pressed=true]')).toHaveAttribute('value', id!);
  await expect(page.locator('[data-choice=koan] [aria-pressed=true]')).toBeInViewport({ ratio: 1 });
});
