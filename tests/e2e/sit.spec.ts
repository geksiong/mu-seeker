import { expect, test, type Page } from '@playwright/test';

/* Counts the bells: each starts eight oscillators, in one go. */
const countBells = (page: Page) => page.addInitScript(() => {
  const w = window as any, start = OscillatorNode.prototype.start;
  w.strikes = [];
  OscillatorNode.prototype.start = function (at = 0) { w.strikes.push({ at, pitch: this.frequency.value }); return start.call(this, at); };
});
const bells = (page: Page) => page.evaluate(() => (window as any).strikes.filter((s: any) => Math.abs(s.pitch - 130) < 0.01).map((s: any) => Math.round(s.at)));

test.beforeEach(async ({ page }) => { await countBells(page); await page.clock.install(); });

test('a whole five-minute sit', async ({ page }) => {
  await page.goto('/sit/count/');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('#stage')).toBeVisible();
  expect(await bells(page)).toEqual([2, 18, 34, 300]);
  await expect(page.locator('.prompt')).toHaveText('');
  await page.clock.runFor(48_000);
  await expect(page.locator('.prompt')).toHaveText('Let your weight drop into the seat.');
  await page.getByRole('button', { name: 'Time' }).click();
  await expect(page.locator('.time')).toContainText('4:1');
  await page.clock.runFor(253_000);
  await expect(page.locator('#stage')).toContainText('Stay a moment before you move.');
  await expect(page.locator('#stage journal-note')).toHaveAttribute('about', 'Sit: Counting the breath, 5 min');
  await page.getByRole('button', { name: 'Back to the world' }).click();
  await expect(page.locator('#stage')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Begin' })).toBeFocused();
});

test('a pause stops the time and queues the remaining bells again', async ({ page }) => {
  await page.goto('/sit/timer/');
  await page.locator('[data-choice=minutes] button[value="3"]').click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(20_000);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.runFor(600_000);
  await expect(page.locator('#stage')).not.toContainText('Stay a moment');
  await page.getByRole('button', { name: 'Go on' }).click();
  expect(await bells(page)).toHaveLength(4 + 2);
  await page.clock.runFor(161_000);
  await expect(page.locator('#stage')).toContainText('Stay a moment');
});

test('Escape ends a sit early, and choices are remembered', async ({ page }) => {
  await page.goto('/sit/koan/');
  await page.locator('[data-choice=minutes] button[value="20"]').click();
  await page.getByRole('button', { name: 'Silent' }).click();
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#stage')).toContainText('That was sitting too.');
  await page.reload();
  await expect(page.locator('[data-choice=minutes] [aria-pressed=true]')).toHaveText('20');
  await expect(page.locator('[data-choice=talk] [aria-pressed=true]')).toHaveText('Silent');
});

test('chanting the four vows, once through, with a pause', async ({ page }) => {
  await page.goto('/sit/chant/?chant=vows');
  await expect(page.locator('[data-chant=vows]')).toBeVisible();
  await expect(page.locator('[data-chant=mantra]')).toBeHidden();
  await page.locator('[data-choice=rounds] button[value="1"]').click();
  await expect(page.locator('[data-length]')).toHaveText('About a minute.');
  await page.getByRole('button', { name: 'Begin' }).click();
  expect(await bells(page)).toEqual([2, 53]);
  await page.clock.runFor(15_000);
  await expect(page.locator('.prompt')).toContainText('Living beings');
  await expect(page.locator('.next')).toContainText('Next: Afflictions');
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.runFor(60_000);
  await expect(page.locator('.prompt')).toContainText('Living beings');
  await page.getByRole('button', { name: 'Go on' }).click();
  await page.clock.runFor(9_000);
  await expect(page.locator('.prompt')).toContainText('Afflictions');
  await page.clock.runFor(31_000);
  await expect(page.locator('#stage')).toContainText('Listen to the room.');
  await expect(page.locator('#stage journal-note')).toHaveAttribute('about', 'Chant: The four vows, 1 min');
});

test('one everyday practice is offered, then another', async ({ page }) => {
  await page.goto('/sit/everyday/');
  const first = await page.locator('[data-today] h3').innerText();
  await page.getByRole('button', { name: 'Another one' }).click();
  await expect(page.locator('[data-today] h3')).not.toHaveText(first);
});

test('one minute, one bell; a long silent sit can have a bell halfway', async ({ page }) => {
  await page.goto('/sit/timer/?minutes=1');
  await expect(page.locator('#halfway')).toBeHidden();
  await page.getByRole('button', { name: 'Begin' }).click();
  expect(await bells(page)).toEqual([2, 60]);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Back to the world' }).click();
  await page.locator('[data-choice=minutes] button[value="20"]').click();
  await page.locator('#halfway').check();
  await page.evaluate(() => { (window as any).strikes = []; });
  await page.getByRole('button', { name: 'Begin' }).click();
  const half = await page.evaluate(() => (window as any).strikes.filter((s: any) => s.pitch === 260).map((s: any) => Math.round(s.at)));
  expect(half).toHaveLength(1);
  expect(await bells(page)).toHaveLength(4);
});

test('lying down can end without a bell', async ({ page }) => {
  await page.goto('/sit/count/');
  await expect(page.locator('#quietEnd')).toBeHidden();
  await page.getByRole('button', { name: 'Lying down' }).click();
  await page.locator('#quietEnd').check();
  await expect(page.locator('#chime')).toBeHidden();
  await page.getByRole('button', { name: 'Begin' }).click();
  expect(await bells(page)).toEqual([2, 18, 34]);
  await page.clock.runFor(48_000);
  await expect(page.locator('.prompt')).toHaveText('Let the bed or the floor carry all of your weight.');
  await page.clock.runFor(254_000);
  await expect(page.locator('#stage')).toContainText('good night');
});

test('rounds change from sitting to walking and back', async ({ page }) => {
  await page.goto('/sit/rounds/');
  await page.locator('[data-choice=sitting] button[value="5"]').click();
  await page.locator('[data-choice=walking] button[value="3"]').click();
  await expect(page.locator('[data-length]')).toHaveText('About 14 minutes in all.');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.clock.runFor(332_000);
  await expect(page.locator('.prompt')).toContainText('Walk.');
  await page.clock.runFor(152_000);
  await expect(page.locator('.prompt')).toContainText('Walk back to your seat');
  await page.clock.runFor(345_000);
  await expect(page.locator('#stage')).toContainText('Stay a moment');
  await expect(page.locator('#stage journal-note')).toHaveAttribute('about', 'Rounds, 14 min');
});
