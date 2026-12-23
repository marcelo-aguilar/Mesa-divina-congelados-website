import { expect, test } from "@playwright/test";

test("home sem WebGL: versão estática com texto e botões funcionando", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Comida de verdade, pronta quando você precisar." })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Frango, abóbora, linhaça/ })).toBeVisible();
  await page.getByRole("link", { name: "Ver cardápio", exact: true }).first().click();
  await expect(page).toHaveURL(/\/cardapio/);
});
