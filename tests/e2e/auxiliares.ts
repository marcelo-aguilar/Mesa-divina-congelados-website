import { type Page, expect } from "@playwright/test";

/** Responde a busca de CEP sem depender da internet. */
export async function falsificarViaCep(page: Page) {
  await page.route("https://viacep.com.br/**", (rota) =>
    rota.fulfill({ json: { logradouro: "Rua Teste", bairro: "Jardim Satélite", localidade: "São José dos Campos" } }),
  );
}

/** Abre a gaveta do carrinho pelo cabeçalho. */
export async function abrirCarrinho(page: Page) {
  await page.getByRole("button", { name: /^Carrinho, \d+/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}
