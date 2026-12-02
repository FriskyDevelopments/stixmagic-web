import { expect, test } from '@playwright/test';

test.describe('Stix Magic studio', () => {
  test('builds a sticker, previews it, reacts, and downloads a pack', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Make it here.');
    await expect(page.getByRole('link', { name: 'Stix Magic' }).first()).toBeVisible();
    await expect(page.getByText('Bot of Bots')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Apply to my image ✦' })).toBeVisible();

    await page.getByRole('link', { name: 'Apply to my image ✦' }).click();
    await expect(page.locator('#studio')).toBeInViewport();
    await expect(page.getByRole('img', { name: 'Styled sticker preview' }).first()).toBeVisible();

    const preview = page.locator('.preview-sticker');
    const before = await preview.getAttribute('src');
    await page.getByRole('radio', { name: /Neon Outline/ }).click();
    await expect(preview).not.toHaveAttribute('src', before ?? '');
    await page.getByRole('button', { name: 'Nova', exact: true }).click();
    await expect(page.getByText('Using Nova')).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles('/tmp/stix-subject.png');
    await expect(page.getByText('Using stix-subject')).toBeVisible();

    await page.getByRole('radio', { name: 'Discord' }).click();
    await expect(page.locator('#platform-discord')).toHaveClass(/is-featured/);
    await expect(page.getByText('112px')).toBeVisible();
    await expect(page.getByText('28px')).toBeVisible();

    await page.getByRole('button', { name: 'Chat' }).click();
    await expect(page.getByTestId('stage-ticker')).toContainText('the sticker just waved');
    await page.getByRole('button', { name: 'Hype raid' }).click();
    await expect(page.getByTestId('stage-ticker')).toContainText('Hype');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download ✦' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('stix-magic-pack.zip');

    const serious = errors.filter((error) => !/favicon|Failed to load resource/i.test(error));
    expect(serious).toEqual([]);
  });

  test('switches to Spanish and stays inside the viewport on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Hazlo aquí.');
    await expect(page.getByRole('link', { name: 'Aplicar a mi imagen ✦' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: 'Menú' }).click();
    await expect(page.locator('#site-menu').getByRole('link', { name: 'Estudio' })).toBeVisible();
  });

  test('records desktop verification stills', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('.preview-sticker')).toBeVisible();
    await page.screenshot({ path: '/opt/cursor/artifacts/stix-hero-desktop.png' });
    await page.locator('#studio').screenshot({ path: '/opt/cursor/artifacts/stix-studio-desktop.png' });
    await page.locator('#everywhere').screenshot({ path: '/opt/cursor/artifacts/stix-platforms-desktop.png' });
  });
});
