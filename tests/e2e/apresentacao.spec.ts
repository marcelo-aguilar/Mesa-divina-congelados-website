import { expect, test } from "@playwright/test";

test("apresentação: fora do menu e dos buscadores, com comparação e calculadora funcionando", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="/apresentacao"]')).toHaveCount(0);

  await page.goto("/apresentacao");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const comparacao = page.locator("[data-comparacao]");
  await comparacao.scrollIntoViewIfNeeded();
  await page.getByRole("heading", { name: "Pelo site" }).evaluate((el) => el.scrollIntoView({ block: "start" }));
  await expect(comparacao).toHaveAttribute("data-comparacao", "andando");
  await expect(comparacao).toHaveAttribute("data-comparacao", "fim", { timeout: 15_000 });
  await expect(page.getByRole("img", { name: /Pedido completo/ })).toBeVisible();

  await expect(page.getByText("14 horas")).toBeVisible();
  await page.getByRole("slider", { name: /Pedidos por semana/ }).fill("40");
  await expect(page.getByText("29 horas")).toBeVisible();
});
