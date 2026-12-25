import { expect, test } from "@playwright/test";
import { abrirCarrinho } from "./auxiliares";

test("filtros vivem na URL e sobrevivem a recarregar", async ({ page }) => {
  await page.goto("/cardapio?selos=sem-gluten");
  const filtroSG = page.getByRole("checkbox", { name: "Sem glúten" }).filter({ visible: true });
  if (await filtroSG.count()) await expect(filtroSG.first()).toBeChecked();
  await expect(page.getByRole("button", { name: /Sem glúten.*remover filtro/ })).toBeVisible();

  await page.getByRole("button", { name: "Doces" }).click();
  await expect(page).toHaveURL(/categoria=doces/);
  await expect(page).toHaveURL(/selos=sem-gluten/);
  await page.reload();
  await expect(page.getByRole("button", { name: "Doces" })).toHaveAttribute("aria-pressed", "true");

  await page.getByLabel("Buscar prato ou ingrediente").fill("xyz inexistente");
  await expect(page.getByText("Nenhum prato com esses filtros.")).toBeVisible();
  await page.getByRole("button", { name: "Limpar tudo" }).last().click();
  await expect(page).toHaveURL(/\/cardapio$/);
});

test("ficha do produto: adicionar com quantidade e voltar ao cardápio", async ({ page }) => {
  await page.goto("/cardapio?categoria=marmitas");
  await page.getByRole("link", { name: "Carne Desfiada com Purê" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Carne Desfiada com Purê" })).toBeVisible();
  await expect(page.getByText("proteína", { exact: true }).first()).toBeVisible();

  const compra = page.getByRole("group", { name: "Quantidade de Carne Desfiada com Purê" }).filter({ visible: true });
  await compra.getByRole("button", { name: /^Aumentar/ }).click();
  await page.getByRole("button", { name: "Adicionar", exact: true }).filter({ visible: true }).click();
  await expect(page.getByRole("button", { name: "Carrinho, 2 itens" })).toBeVisible();

  await page.getByRole("navigation", { name: "Trilha" }).getByRole("link", { name: "Cardápio" }).click();
  await expect(page).toHaveURL(/\/cardapio\?categoria=marmitas/);
});

test("produto inexistente mostra 404 com destaques", async ({ page }) => {
  // O status pode sair 200 na 1ª visita (o Next já transmitiu o início da página antes do notFound);
  // o conteúdo é sempre o de "não encontrado". Revisar na Fase 6 (docs/DECISOES.md).
  await page.goto("/produto/nao-existe");
  await expect(page.getByRole("heading", { name: "Esse prato não está no cardápio." })).toBeVisible();
});

test("monte seu kit: completa 5 pratos e vira uma linha no carrinho", async ({ page }) => {
  await page.goto("/monte-seu-kit");
  await page.getByRole("button", { name: /^5 pratos/ }).click();
  await expect(page).toHaveURL(/tamanho=5/);
  const adicionarKit = page.getByRole("button", { name: "Adicionar kit" }).filter({ visible: true });
  await expect(adicionarKit).toBeDisabled();

  const card = page.getByRole("article").filter({ hasText: "Canja de Frango" });
  await card.getByRole("button", { name: /Adicionar/ }).click();
  for (let i = 0; i < 4; i++) await card.getByRole("button", { name: /^Aumentar/ }).click();
  // kit completo: não deixa passar do tamanho
  await expect(card.getByRole("button", { name: /Kit completo/ })).toBeDisabled();
  // no computador o freezer está à vista: porta fechada com 5 potes; tirar pela quantidade reabre
  const freezer = page.locator("[data-freezer]").filter({ visible: true });
  if (await freezer.count()) {
    await expect(freezer).toHaveAttribute("data-freezer", "fechado");
    await expect(freezer.locator("[data-pote]")).toHaveCount(5);
    await card.getByRole("button", { name: /^Diminuir/ }).click();
    await expect(freezer).toHaveAttribute("data-freezer", "aberto");
    await freezer.getByRole("button", { name: "Tirar Canja de Frango do freezer" }).first().click();
    await expect(freezer.locator("[data-pote]")).toHaveCount(3);
    for (let i = 0; i < 2; i++) await card.getByRole("button", { name: /^Aumentar/ }).click();
  }
  await adicionarKit.click();
  await expect(page.getByText("Kit 5 adicionado")).toBeVisible();

  await abrirCarrinho(page);
  await expect(page.getByRole("dialog").getByText("Kit 5 refeições")).toBeVisible();
});

test("cartão de produto: a geada derrete e não atrapalha o clique na foto", async ({ page, isMobile }) => {
  await page.goto("/cardapio?categoria=salgados");
  const card = page.getByRole("article").filter({ hasText: "Coxinha Lowcarb de Frango" });
  const degelo = () => card.locator(".geada").evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--degelo")));
  if (!isMobile) {
    expect(await degelo()).toBe(-30);
    await card.hover();
    await expect.poll(degelo).toBe(130);
    await page.mouse.move(0, 0);
    await expect.poll(degelo).toBe(-30);
  }
  await card.locator(".geada").click();
  await expect(page).toHaveURL(/\/produto\/coxinha-lowcarb-frango/);
});

test("quem faz: a digital do logo se completa com o scroll", async ({ page }) => {
  await page.goto("/");
  const simbolo = page.locator("#quem-faz svg[data-tracado]");
  await expect(simbolo).toHaveAttribute("data-tracado", "0.00");
  await simbolo.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(simbolo).toHaveAttribute("data-tracado", "1.00");
  await expect(simbolo.locator("[data-digital]")).not.toHaveAttribute("mask", /./);
  await expect(page.getByText("Patricia Medeiros Sette")).toBeVisible();
});

test("home com 3D: abre só com os alimentos, o texto surge com o scroll e não há erros no console", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(String(e)));
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  const botao = page.getByRole("link", { name: "Ver cardápio", exact: true }).first();
  await expect(botao).toBeHidden();
  // a loja continua a um clique, mesmo antes de rolar
  await expect(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Cardápio" }).filter({ visible: true })).toBeVisible();
  const rolarAte = (p: number) =>
    page.evaluate((v) => {
      const s = document.querySelector<HTMLElement>('section[aria-label="Do congelado à mesa"]')!;
      window.scrollTo({ top: s.offsetTop + (s.offsetHeight - window.innerHeight) * v, behavior: "instant" });
    }, p);
  await rolarAte(0.36);
  await expect(botao).toBeVisible();
  await expect(page.locator('[data-overlay="0"] [data-letra]').last()).toHaveCSS("opacity", "1");
  // reversível: voltar ao topo congela de novo e esconde o texto
  await rolarAte(0);
  await expect(botao).toBeHidden();
  await rolarAte(1);
  await expect(page.getByRole("link", { name: "Ver cardápio completo" })).toBeVisible();
  expect(erros).toEqual([]);
});
