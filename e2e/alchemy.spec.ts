import { expect, test } from '@playwright/test';
import path from 'node:path';

test('landing, studio alchemy, reactions, and export', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Make it here.');
  await expect(page.getByText('Pick a style and the magic happens ✦').first()).toBeVisible();
  await page.getByRole('button', { name: 'ES', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hazlo aquí.');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('everywhere.');

  await page.getByRole('link', { name: 'Apply to my image ✦' }).click();
  await expect(page).toHaveURL(/\/studio/);
  const preview = page.getByTestId('sticker-preview');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('alt', /Nova sticker/);

  await page.locator('#sticker-file').setInputFiles(path.join(process.cwd(), 'apps/web/public/brand/icon-tile.png'));
  await expect(preview).toHaveAttribute('alt', /icon-tile sticker/, { timeout: 15000 });

  await page.getByRole('radio', { name: 'Neon Outline' }).click();
  await expect(preview).toHaveAttribute('alt', /Neon Outline/);
  await page.getByRole('radio', { name: 'Holo Foil' }).click();
  await page.getByRole('radio', { name: 'Float' }).click();
  await page.getByRole('tab', { name: 'Discord' }).click();
  await expect(page.getByRole('tab', { name: 'Discord' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Emotes' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('28 px');

  await page.getByRole('button', { name: 'Chat', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Chat · the sticker heard you' })).toBeVisible();
  await page.getByRole('button', { name: 'New sub' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'New sub · the mark wakes up' })).toBeVisible();

  await expect(page.getByText('Local alchemy')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download ✦' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('stix-magic-pack.zip');
  expect(errors).toEqual([]);
});
