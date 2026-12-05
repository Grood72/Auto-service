import { test, expect } from '@playwright/test';
test('demo customer flow appears in owner preview', async ({ page }) => {
  await page.goto('/s/graphite-detailing/');
  await page.getByRole('button', {name:/Записаться/}).first().click();
  await page.getByLabel('Имя').fill('Тестовый клиент');
  await page.getByLabel('Телефон').fill('+7 900 123-45-67');
  await page.getByLabel('Автомобиль').fill('BMW X5');
  await page.getByRole('button', {name:/Подтвердить демо-запись/}).click();
  await expect(page.getByText('Заявка собрана')).toBeVisible();
  await page.goto('/s/graphite-detailing/owner/');
  await expect(page.getByText('Тестовый клиент')).toBeVisible();
});
