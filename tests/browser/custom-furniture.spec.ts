import { expect, test } from '@playwright/test';

test('custom furniture can be designed, saved, placed and survives reload', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('floorplan:guide-enabled:v1', '0');
    localStorage.setItem('floorplan:guide-seen:v1', '1');
  });
  await page.goto('/');
  await expect(page.locator('[data-editor-ready="true"]')).toBeVisible();
  await page.locator('#customFurniture').click();
  const dialog = page.getByRole('dialog', { name: 'Custom furniture' });
  await expect(dialog).toBeVisible();
  await dialog.locator('input[type=text]').fill('My wardrobe');
  await dialog.locator('input[type=number]').nth(0).fill('2100');
  await dialog.locator('input[type=number]').nth(1).fill('650');
  await dialog.locator('input[type=number]').nth(2).fill('2450');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('My wardrobe');
  await dialog.getByRole('button', { name: 'Place on plan' }).click();
  await expect(dialog).toBeHidden();
  const placed = await page.evaluate(async () => {
    const host = await (await import('/src/services/editorHost.ts')).getEditorHost();
    const list = host.getProject().furniture;
    return list[list.length - 1];
  });
  expect(placed.type).toBe('wardrobe');
  expect(placed.name).toBe('My wardrobe');
  expect(placed.w).toBe(2100);
  expect(placed.d).toBe(650);
  expect(placed.h).toBe(2450);
  expect(placed.catalogItemId).toMatch(/^floorcery:custom:/);
  await page.reload();
  await expect(page.locator('[data-editor-ready="true"]')).toBeVisible();
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('floorplan:custom-furniture:v1') || '[]'),
  );
  expect(stored).toHaveLength(1);
  expect(stored[0].name).toBe('My wardrobe');
  await page.locator('#customFurniture').click();
  const reopened = page.getByRole('dialog', { name: 'Custom furniture' });
  await expect(reopened.getByRole('button', { name: /My wardrobe/ })).toBeVisible();
  await reopened.getByRole('button', { name: /My wardrobe/ }).click();
  await expect(reopened.locator('input[type=text]')).toHaveValue('My wardrobe');
  await expect(reopened.locator('input[type=number]').nth(0)).toHaveValue('2100');
});
