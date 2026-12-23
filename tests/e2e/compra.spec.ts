import { expect, test } from "@playwright/test";
import { abrirCarrinho, falsificarViaCep } from "./auxiliares";

test("cardápio → carrinho → checkout → confirmação", async ({ page }) => {
  await falsificarViaCep(page);
  await page.goto("/cardapio?categoria=salgados");
  await expect(page.getByRole("button", { name: "Salgados e lanches" })).toHaveAttribute("aria-pressed", "true");

  // adicionar não abre a gaveta: mostra um aviso
  const card = page.getByRole("article").filter({ hasText: "Coxinha Lowcarb de Frango" });
  await card.getByRole("button", { name: /Adicionar/ }).click();
  await expect(page.getByText("Coxinha Lowcarb de Frango adicionado")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // o botão vira − n + no mesmo lugar
  for (let i = 0; i < 3; i++) await card.getByRole("button", { name: /^Aumentar/ }).click();
  await expect(card.getByRole("group", { name: /Quantidade/ }).locator("output")).toHaveText("4");

  await abrirCarrinho(page);
  const gaveta = page.getByRole("dialog");
  await expect(gaveta.getByText("Pedido mínimo atingido")).toBeVisible();
  await gaveta.getByRole("link", { name: "Finalizar pedido" }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByText("Simulação: nenhum pagamento é feito")).toBeVisible();

  // envio vazio mostra os erros e não navega
  await page.getByRole("button", { name: "Confirmar pedido" }).filter({ visible: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: /Faltam/ })).toContainText(/Faltam \d+ campos/);

  await page.getByLabel("Nome").fill("Maria Teste");
  await page.getByLabel("WhatsApp").fill("12999998888");
  await page.getByLabel("CEP").fill("12230000");
  await expect(page.getByLabel("Rua")).toHaveValue("Rua Teste");
  await expect(page.getByText("Cidade: São José dos Campos")).toBeVisible();
  await page.getByLabel("Número").fill("10");
  await page.locator("#campo-data label").first().click();
  await page.getByLabel("9h–12h").check();
  await page.getByRole("button", { name: "Confirmar pedido" }).filter({ visible: true }).click();

  await expect(page).toHaveURL(/\/checkout\/confirmacao\?pedido=MD-\d{4}/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: /Pedido simulado MD-\d{4}/ })).toBeVisible();
  // 4 × R$ 34,90 + frete SJC R$ 10,00 = R$ 149,60 (recalculado no servidor)
  await expect(page.getByText("R$ 149,60")).toBeVisible();
  // o carrinho foi esvaziado
  await expect(page.getByRole("button", { name: "Carrinho, 0 itens" })).toBeVisible();
});

test("CEP fora da área sugere retirada e a retirada não cobra frete", async ({ page }) => {
  await page.goto("/cardapio?categoria=salgados");
  const card = page.getByRole("article").filter({ hasText: "Coxinha Lowcarb de Frango" });
  await card.getByRole("button", { name: /Adicionar/ }).click();
  for (let i = 0; i < 3; i++) await card.getByRole("button", { name: /^Aumentar/ }).click();
  await page.goto("/checkout");
  await page.getByLabel("CEP").fill("01001000");
  await expect(page.getByText("Ainda não entregamos nesse CEP")).toBeVisible();
  await page.getByRole("button", { name: "Escolher retirada" }).click();
  await expect(page.getByText("Escolha a loja")).toBeVisible();
  await page.getByLabel("Nome").fill("João Teste");
  await page.getByLabel("WhatsApp").fill("12988887777");
  await page.locator("#campo-data label").first().click();
  await page.getByRole("button", { name: "Confirmar pedido" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/confirmacao/, { timeout: 15_000 });
  await expect(page.getByText(/· Retirada na loja/)).toBeVisible();
  await expect(page.getByText("R$ 139,60").last()).toBeVisible();
});

test("abaixo do mínimo não finaliza e diz quanto falta", async ({ page }) => {
  await page.goto("/cardapio");
  await page.getByRole("article").filter({ hasText: "Brownie de Tâmara" }).getByRole("button", { name: /Adicionar/ }).click();
  await abrirCarrinho(page);
  const gaveta = page.getByRole("dialog");
  await expect(gaveta.getByRole("button", { name: "Finalizar pedido" })).toBeDisabled();
  await expect(gaveta.getByText(/Falta R\$ [\d,]+ para o pedido mínimo/).first()).toBeVisible();
});
