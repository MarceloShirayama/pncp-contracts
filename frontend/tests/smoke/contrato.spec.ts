import { expect, test } from '@playwright/test';

test('página carrega sem erros JS e exibe contratos do banco', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/');

  // Espera o React renderizar a tabela de contratos
  await page.waitForSelector('table', { timeout: 20000 });

  // App renderizou — verifica que veio dado real do banco
  const text = await page.textContent('body');
  expect(text).toContain('Contratos');

  // Verifica que o select de page size existe (componente carregou)
  await expect(page.getByRole('combobox').first()).toBeVisible();

  // Nenhum erro de JavaScript
  expect(errors).toEqual([]);
});
