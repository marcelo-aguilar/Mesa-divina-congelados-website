# 06 · Wireframes (Fase 1B)

> Wireframes de baixa fidelidade do **protótipo de apresentação** da loja da Mesa Divina Congelados. Sem código, sem cor final, sem tipografia final. Produtos, preços, frete, pedido mínimo, descontos de kit e dias de entrega são **ilustrativos** e virão de um único arquivo de configuração (ver DECISOES.md, S4, P3, P11). Na tela, todo valor provisório leva a etiqueta `ⓘ provisório`.
>
> Base: DECISOES.md (C8, C11, D1–D4, S1–S5), 02-referencias-design.md (princípios e anti-padrões) e 03-concorrentes-e-jornada.md (jornada e diferenciais).

**Legenda dos desenhos:** `[ Botão ]` = botão (≥ 44 px de altura), `( )` / `(•)` = opção, `[x]` = chip ativo, `[img]` = foto real, `▓▓` = área 3D/canvas, `≡` = menu, `🛒3` = carrinho com contador, `ⓘ` = valor provisório, `- 1 +` = seletor de quantidade.

---

## 0. Estrutura de URLs

| Página | URL | Observação |
|---|---|---|
| Home | `/` | Âncoras: `/#destaques`, `/#kits`, `/#como-funciona`, `/#duvidas`, `/#lojas` |
| Cardápio | `/cardapio?categoria=&objetivo=&selos=&ordem=&q=` | Todos opcionais. Ex.: `/cardapio?categoria=marmitas&selos=sem-gluten,sem-lactose&ordem=menor-preco` |
| Produto | `/produto/[slug]` | Ex.: `/produto/coxinha-lowcarb-frango` |
| Monte seu kit | `/monte-seu-kit?tamanho=10` | `tamanho` = 5, 10 ou 15 (ⓘ). Sem parâmetro = abre o seletor de tamanho |
| Checkout | `/checkout` | Uma página, em blocos |
| Confirmação | `/checkout/confirmacao?pedido=MD-0001` | Número simulado |

**Valores dos parâmetros**
- `categoria`: `marmitas` · `caldos-e-sopas` · `salgados-e-lanches` · `doces` (uma por vez; vazio = todas).
- `objetivo`: `mais-proteina` (≥ 25 g por porção) · `ate-350-kcal` · `vegetariano` · `para-lanchar`. Critérios factuais, nunca "emagrecer" (S5).
- `selos`: lista separada por vírgula, combinação "E": `sem-gluten`, `sem-lactose`, `sem-acucar`.
- `ordem`: `destaques` (padrão, omitido da URL) · `menor-preco` · `maior-proteina` · `menor-kcal` · `a-z`.
- `q`: texto da busca.

**Como o estado é preservado**
1. **A URL é a fonte da verdade dos filtros.** Cada mudança de filtro/ordem atualiza a query com `replace` (não cria uma entrada nova no histórico a cada chip; o "voltar" do celular volta para a página anterior, não desfaz chip por chip). A busca atualiza a URL com atraso de 300 ms depois que a pessoa para de digitar.
2. **Posição de rolagem:** ao abrir um produto, o site guarda `scrollY` em `sessionStorage` com a chave = URL completa do cardápio. Ao voltar (botão do navegador ou "← Cardápio" na ficha), restaura filtros pela URL e rola até a posição guardada, depois que os cards carregam.
3. Link compartilhado com filtros abre o cardápio já filtrado.
4. O carrinho e o kit em montagem ficam no estado local (Zustand + `localStorage`), não na URL; sobrevivem a recarregar a página.

---

## 1. Elementos globais

### 1.1 Cabeçalho

```text
MOBILE 360 — cabeçalho fixo, 56 px
+--------------------------------------+
| [logo MESA DIVINA]   Cardápio   🛒3  |
+--------------------------------------+
```

```text
DESKTOP 1440 — cabeçalho fixo, 72 px, conteúdo em 1200 px
+------------------------------------------------------------------------------------------+
| [logo MESA DIVINA]        Cardápio   Monte seu kit   Nossas lojas   Dúvidas     🛒 3  R$ 96 |
+------------------------------------------------------------------------------------------+
```

- **Mobile:** só três itens, sem menu ≡. Logo (link para `/`), "Cardápio" como link-texto com área de toque de 44 × 44 e o carrinho com contador. "Monte seu kit", "Nossas lojas" e "Dúvidas" ficam na home e no rodapé; um menu escondido com só três links extras não se paga e criaria um toque a mais.
- **Desktop:** links completos + carrinho com contador e subtotal.
- **Na home:** o cabeçalho fica transparente sobre a cena 3D e ganha fundo sólido quando a pessoa sai da cena 1. Nas outras páginas é sempre sólido.
- O contador do carrinho é anunciado a leitores de tela ("Carrinho, 3 itens") e anima uma vez ao adicionar (desligado com `prefers-reduced-motion`).
- No checkout o cabeçalho fica reduzido: logo + "← Voltar ao cardápio" (sem distrações, mas sem prender a pessoa).

### 1.2 Barra inferior: **não usar bottom nav fixa**

**Decisão:** não haverá navegação inferior com abas. No lugar, cada página tem uma **barra de ação contextual inferior** que só aparece quando tem função:

| Página | Barra inferior (mobile) |
|---|---|
| Cardápio | Mini-carrinho "3 itens · R$ 96,00 · [Ver carrinho]", só com itens no carrinho |
| Produto | Barra de compra: preço + `- 1 +` + [Adicionar] |
| Monte seu kit | Progresso "faltam 3" + total + [Adicionar kit] |
| Checkout | Total + [Confirmar pedido] |
| Home | Nenhuma na cena 3D; mini-carrinho a partir de "Destaques", se houver itens |

**Por quê:** (a) o site tem só três destinos principais (Home, Cardápio, Carrinho), e todos já estão no cabeçalho; (b) uma bottom nav competiria com a barra de compra e com a barra do kit, empilhando duas barras e roubando ~120 px da tela de 360 px; (c) o polegar alcança o que importa porque a **ação principal de cada tela** está embaixo; (d) não há conta/login, então faltariam abas com função real ("nada na tela sem função").

### 1.3 Carrinho: gaveta sem sair da página

```text
MOBILE — bottom sheet (até 90% da altura)
+--------------------------------------+
|              ——— (puxador)            |
| Seu carrinho (3)                 [X] |
|--------------------------------------|
| Falta R$ 24,00 para o pedido mínimo ⓘ|
| [██████████████░░░░░░] R$ 96 / 120   |
|--------------------------------------|
| [img] Marmita Frango ao curry        |
|       350 g · R$ 26,90               |
|       [ - ]  2  [ + ]      [Remover] |
|--------------------------------------|
| [img] Coxinha lowcarb (6 un)         |
|       240 g · R$ 21,90               |
|       [ - ]  1  [ + ]      [Remover] |
|--------------------------------------|
| [img] Kit 5 refeições  ▸ ver pratos  |
|       R$ 121,00 (5% off ⓘ)           |
|       [ - ]  1  [ + ]      [Remover] |
|--------------------------------------|
| Combina com o seu pedido:            |
| [img] Brownie de tâmara  R$ 9,90 [+] |
|--------------------------------------|
| Subtotal                   R$ 96,00  |
| Frete SJC R$ 10 · Guará R$ 8      ⓘ  |
| ou retirada grátis na loja           |
| [  Finalizar pedido  ] (desativado   |
|  até o mínimo: "Falta R$ 24,00")     |
| [ Continuar comprando ]              |
| ⓘ Valores ilustrativos do protótipo  |
+--------------------------------------+
```

```text
DESKTOP — gaveta lateral à direita, 420 px, página ao fundo escurecida
+---------------------------------------------------------+--------------------------------+
|  (página atual escurecida, clique fora fecha)           | Seu carrinho (3)           [X] |
|                                                         | Falta R$ 24 p/ mínimo ⓘ        |
|                                                         | [████████████░░░░]             |
|                                                         |--------------------------------|
|                                                         | [img] Frango ao curry  350 g   |
|                                                         |       R$ 26,90  [-] 2 [+]  🗑  |
|                                                         | [img] Coxinha lowcarb  240 g   |
|                                                         |       R$ 21,90  [-] 1 [+]  🗑  |
|                                                         |--------------------------------|
|                                                         | Combina: [img] Brownie [+]     |
|                                                         |--------------------------------|
|                                                         | Subtotal             R$ 96,00  |
|                                                         | Frete por cidade ⓘ / retirada  |
|                                                         | [     Finalizar pedido     ]   |
+---------------------------------------------------------+--------------------------------+
```

**Comportamento**
- Abre ao tocar no ícone do carrinho ou em "Ver carrinho" do mini-carrinho. **Adicionar um produto NÃO abre a gaveta** (atrapalharia quem está escolhendo vários pratos): mostra um aviso curto no rodapé "Frango ao curry adicionado · [Ver carrinho]" por 4 s, anunciado por `aria-live`.
- Mobile: bottom sheet com puxador; fecha com [X], arrastando para baixo, tocando fora ou com o botão voltar do Android (abrir a gaveta empurra um estado no histórico, sem mudar a URL visível). 768 px e desktop: gaveta lateral.
- Acessibilidade: `role="dialog"`, foco vai para o título ao abrir, foco preso dentro da gaveta, `Esc` fecha, foco volta ao botão que abriu.
- Quantidade 0 = remove, com "Desfazer" por 5 s.
- O CTA "Finalizar pedido" fica desativado (com motivo escrito, não só cinza) enquanto não atingir o pedido mínimo ⓘ. Retirada na loja **também** respeita o mínimo (provisório; regra fica no config).
- **Vazio:** ilustração simples + "Seu carrinho está vazio" + [Ver cardápio] + [Monte seu kit].
- Kit aparece como **uma linha agrupada**, com "ver pratos" expansível e link "Editar kit" que volta a `/monte-seu-kit` com as escolhas carregadas.

### 1.4 Avisos

- **"Dados ilustrativos":** (1) linha discreta no rodapé de todas as páginas: "Protótipo de apresentação · produtos, preços, frete e prazos são ilustrativos"; (2) etiqueta `ⓘ provisório` ao lado de cada valor comercial desconhecido (frete, mínimo, desconto do kit, dias de entrega). Tocar no ⓘ abre um balão curto (por toque/foco, nunca só hover).
- **Checkout simulado:** faixa fixa no topo do checkout "Simulação: nenhum pagamento é feito e nenhum pedido é enviado".
- **Proibido em qualquer tela:** depoimentos inventados, notas/estrelas, "mais vendidos", prêmios, selos de certificação, "+X mil clientes", promessas de saúde ou emagrecimento. Selos de produto se limitam a sem glúten / sem lactose / sem açúcar, por produto (D3).

### 1.5 Rodapé (todas as páginas)

```text
MOBILE
+--------------------------------------+
| [logo]                               |
| Te ajudo a comer saudável com sabor. |
|--------------------------------------|
| Comprar: Cardápio · Monte seu kit    |
| Ajuda: Como funciona · Dúvidas       |
| Lojas: São José dos Campos ·         |
|        Guaratinguetá                 |
|--------------------------------------|
| [ WhatsApp ]  [ Instagram SJC ]      |
| [ Instagram principal ]              |
|--------------------------------------|
| ⓘ Protótipo de apresentação ·        |
| dados ilustrativos                   |
+--------------------------------------+
```

Desktop: as mesmas colunas lado a lado (4 colunas). Links de WhatsApp/Instagram são os reais das bios (C5, C7).

---

## 2. Home `/`

```text
MOBILE 360
+--------------------------------------+
| [logo]              Cardápio   🛒0   |  <- transparente
|▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓|
|▓▓  CENA 1 · embalagem congelada  ▓▓▓▓|
|▓▓  (poster estático até o 3D)    ▓▓▓▓|
|                                      |
| H1: Comida de verdade, do congelado  |
|     à mesa em minutos.               |
| Opções sem glúten, sem leite e sem   |
| açúcar. SJC e Guaratinguetá.         |
|                                      |
| [      Ver cardápio      ]           |
| Role para ver o preparo ↓            |
+--------------------------------------+
|▓▓ CENA 2 · gelo se abre, surgem  ▓▓▓▓|
|▓▓ ingredientes                   ▓▓▓▓|
| "Ingredientes que você reconhece."   |
|                     [Pular ▸ Cardápio]|
+--------------------------------------+
|▓▓ CENA 3 · prato montado, vapor  ▓▓▓▓|
| "Air fryer ou forno. Pronto rápido." |
|                     [Pular ▸ Cardápio]|
+--------------------------------------+
| CENA 4 · Escolha                     |
| O que vai ser hoje?                  |
| [img Marmitas ] [img Caldos e sopas] |
| [img Salgados ] [img Doces        ]  |
| (cada bloco = link p/ cardápio       |
|  filtrado)                           |
+--------------------------------------+
| Destaques                 Ver todos >|
| <[card][card][card]>  (carrossel     |
|  com rolagem lateral + setas foco)   |
+--------------------------------------+
| Kits                                 |
| [ Kit 5  · 5% off ⓘ  · Montar ]      |
| [ Kit 10 · 8% off ⓘ  · Montar ]      |
| [ Kit 15 · 10% off ⓘ · Montar ]      |
| Você escolhe todos os pratos.        |
+--------------------------------------+
| Como funciona                        |
| 1 Escolha os pratos                  |
| 2 Receba ou retire na loja           |
| 3 Guarde no freezer                  |
| 4 Aqueça na air fryer ou no forno    |
+--------------------------------------+
| Dúvidas                              |
| [+] Como conservar?                  |
| [+] Como esquentar?                  |
| [+] Entregam na minha cidade?        |
| [+] Tem pedido mínimo? ⓘ             |
| [+] Posso retirar na loja?           |
+--------------------------------------+
| Nossas lojas                         |
| [ São José dos Campos              ] |
| Rua Bambuí, 464 · Jardim Satélite    |
| Freezers de autoatendimento          |
| [Como chegar] [WhatsApp]             |
| [ Guaratinguetá · container saudável]|
| Endereço a confirmar ⓘ               |
| [Como chegar] [WhatsApp]             |
+--------------------------------------+
| RODAPÉ                               |
+--------------------------------------+
| (mini-carrinho aparece aqui, fixo,   |
|  a partir de Destaques, se houver    |
|  itens)                              |
+--------------------------------------+
```

```text
DESKTOP 1440
+------------------------------------------------------------------------------------------+
| [logo]                 Cardápio   Monte seu kit   Nossas lojas   Dúvidas          🛒 0   |
|▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓|
|  H1: Comida de verdade,               ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓|
|  do congelado à mesa em minutos.      ▓▓▓   CENA 1: embalagem congelada (3D)   ▓▓▓▓▓▓▓|
|  Opções sem glúten, sem leite e       ▓▓▓   poster estático até carregar       ▓▓▓▓▓▓▓|
|  sem açúcar. SJC e Guaratinguetá.     ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓|
|  [ Ver cardápio ]  [ Monte seu kit ]  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓|
|  Role para ver ↓                                              [Pular animação ▸]         |
|------------------------------------------------------------------------------------------|
|  CENAS 2 e 3: texto à esquerda, cena à direita, presas ao scroll (~1 tela cada)          |
|------------------------------------------------------------------------------------------|
|  CENA 4 · O que vai ser hoje?                                                            |
|  [ img Marmitas ]   [ img Caldos e sopas ]   [ img Salgados e lanches ]   [ img Doces ]  |
|------------------------------------------------------------------------------------------|
|  Destaques                                                                  Ver todos >  |
|  [card]        [card]        [card]        [card]                                        |
|------------------------------------------------------------------------------------------|
|  Kits: você escolhe os pratos                                                            |
|  [ Kit 5 · 5% ⓘ  ]          [ Kit 10 · 8% ⓘ ]           [ Kit 15 · 10% ⓘ ]               |
|------------------------------------------------------------------------------------------|
|  Como funciona:  (1) Escolha  ->  (2) Receba/retire  ->  (3) Freezer  ->  (4) Aqueça      |
|------------------------------------------------------------------------------------------|
|  Dúvidas (acordeão, 2 colunas)          |  Nossas lojas                                  |
|  [+] Como conservar?                    |  [SJC · Rua Bambuí, 464]   [Guaratinguetá]     |
|  [+] Entregam na minha cidade?          |  [Como chegar][WhatsApp]   [Como chegar][WA]   |
|------------------------------------------------------------------------------------------|
|  RODAPÉ (4 colunas) · ⓘ Protótipo · dados ilustrativos                                   |
+------------------------------------------------------------------------------------------+
```

**Hierarquia:** H1 + "Ver cardápio" na primeira dobra, em HTML, sobre um poster estático (o 3D carrega depois e substitui o poster sem pular layout). Depois: a história em 3 cenas curtas → escolha de categoria (cena 4 já é catálogo) → Destaques → Kits → Como funciona → Dúvidas → Lojas.

**Interações**
- **Pular:** "Ver cardápio" (1ª tela) vai direto para `/cardapio`. Nas cenas 2–3, o link "Pular ▸ Cardápio" (mobile) / "Pular animação ▸" (desktop) rola suavemente até a cena 4 (`/#escolha`), sem sair da home; em `prefers-reduced-motion`, salta sem animação.
- Scroll é **natural**, não sequestrado: cada cena dura no máximo ~1 altura de tela no mobile (menos partículas, câmera mais fechada). Nada de travar a rolagem.
- Cena 4: os 4 blocos são links reais (`/cardapio?categoria=marmitas` etc.).
- Cards de Destaques usam o mesmo componente do cardápio (com [Adicionar] e − / +). "Destaques" é curadoria; nunca "Mais vendidos".
- Kits: "Montar" leva a `/monte-seu-kit?tamanho=N`.
- Dúvidas: acordeão `<button aria-expanded>`, vários abertos ao mesmo tempo.
- Lojas: "Como chegar" abre o mapa externo; "WhatsApp" abre o link real. Endereço de Guaratinguetá marcado "a confirmar ⓘ" se não for confirmado.

**Estados**
- **Carregando 3D:** poster estático + H1 + CTA já usáveis; sem preloader de tela cheia nem porcentagem.
- **Sem WebGL / aparelho fraco / dados móveis econômicos:** plano B em sequência de frames em canvas; se falhar, imagens estáticas por cena. O texto é o mesmo.
- **Movimento reduzido:** cenas viram 3 imagens fixas com o texto.
- **Erro nos Destaques:** a seção some e fica só "Ver cardápio completo" (nunca um bloco vazio).

**768 px:** cena 1 com texto em cima e 3D embaixo (como mobile, mas maior); categorias em 4 colunas; Destaques em 3 cards visíveis; Dúvidas e Lojas empilhadas; lojas lado a lado.

---

## 3. Cardápio `/cardapio`

```text
MOBILE 360
+--------------------------------------+
| [logo]              Cardápio   🛒3   |
|--------------------------------------|
| Cardápio                             |
| [🔍 Buscar prato ou ingrediente   ]  |
|--------------------------------------|
| < [Todos] [x Marmitas] [Caldos e     |
|   sopas] [Salgados] [Doces] >        |  <- chips com rolagem lateral, fixos
|--------------------------------------|     abaixo do cabeçalho ao rolar
| [⚙ Filtros (2)]      [Ordenar: ▾]    |
| Ativos: [Sem glúten ×] [Mais         |
| proteína ×]  Limpar tudo             |
| 14 pratos                            |
|--------------------------------------|
| +----------------+ +----------------+|
| | [img]          | | [img]          ||
| | SG  SL         | | SG SL SA       ||
| | Frango ao curry| | Escondidinho   ||
| | 350 g          | | de mandioca    ||
| | 380 kcal · 32g | | 400 g          ||
| | proteína       | | 410 kcal · 28g ||
| | R$ 26,90       | | R$ 27,90       ||
| | [ + Adicionar ]| | [ -   2   + ]  ||  <- depois de adicionado
| +----------------+ +----------------+|
| +----------------+ +----------------+|
| | [img] ...      | | [img] Esgotado ||
| |                | | [Avise-me]  (*)||
| +----------------+ +----------------+|
|              ...                     |
|--------------------------------------|
| 3 itens · R$ 96,00  [ Ver carrinho ] |  <- mini-carrinho fixo (zona do polegar)
+--------------------------------------+

FOLHA "Filtros" (bottom sheet)
+--------------------------------------+
|              ———                     |
| Filtros                          [X] |
| Selos                                |
| [x Sem glúten] [ Sem lactose ]       |
| [ Sem açúcar ]                       |
| Objetivo                             |
| [x Mais proteína] [ Até 350 kcal ]   |
| [ Vegetariano ] [ Para lanchar ]     |
|--------------------------------------|
| [ Limpar ]   [ Ver 14 pratos ]       |
+--------------------------------------+
```

```text
DESKTOP 1440
+------------------------------------------------------------------------------------------+
| [logo]                 Cardápio   Monte seu kit   Nossas lojas   Dúvidas     🛒 3  R$ 96 |
|------------------------------------------------------------------------------------------|
|  Cardápio                                   [🔍 Buscar prato ou ingrediente          ]   |
|  [Todos] [x Marmitas] [Caldos e sopas] [Salgados e lanches] [Doces]   Ordenar: [Destaques▾]|
|------------------------------------------------------------------------------------------|
|  FILTROS (fixo)      |  14 pratos · Ativos: [Sem glúten ×] [Mais proteína ×] Limpar tudo |
|  Selos               |                                                                   |
|  [x] Sem glúten      |  +-----------+  +-----------+  +-----------+  +-----------+        |
|  [ ] Sem lactose     |  | [img]     |  | [img]     |  | [img]     |  | [img]     |        |
|  [ ] Sem açúcar      |  | SG SL     |  | SG SL SA  |  | SA        |  | SG        |        |
|  Objetivo            |  | Frango ao |  | Escondid. |  | Caldo de  |  | Coxinha   |        |
|  [x] Mais proteína   |  | curry     |  | mandioca  |  | abóbora   |  | lowcarb   |        |
|  [ ] Até 350 kcal    |  | 350 g     |  | 400 g     |  | 400 ml    |  | 6 un 240 g|        |
|  [ ] Vegetariano     |  | 380 kcal  |  | 410 kcal  |  | 190 kcal  |  | 320 kcal  |        |
|  [ ] Para lanchar    |  | 32 g prot.|  | 28 g prot.|  | 9 g prot. |  | 24 g prot.|        |
|                      |  | R$ 26,90  |  | R$ 27,90  |  | R$ 22,90  |  | R$ 21,90  |        |
|  [Limpar filtros]    |  | [+ Adic.] |  | [- 2 +]   |  | [+ Adic.] |  | [+ Adic.] |        |
|                      |  +-----------+  +-----------+  +-----------+  +-----------+        |
|                      |  ... (grade de 4 colunas, sem paginação: até ~40 itens)           |
+------------------------------------------------------------------------------------------+
```

**Hierarquia do card:** foto (proporção fixa 4:3) → selos curtos (SG/SL/SA com texto completo para leitor de tela e legenda no topo da lista) → nome (até 2 linhas) → peso → kcal e proteína em destaque numérico → **preço grande** → botão. O preço e o botão nunca são cortados, mesmo com nome longo.

**Interações**
- Toque na foto/nome abre `/produto/[slug]`; o botão adiciona sem sair. Após adicionar, o botão vira `[ - 2 + ]` no mesmo lugar (sem mudar o tamanho do card); "−" em 1 remove.
- Categorias = chips de escolha única, sempre visíveis; selos e objetivo = filtros múltiplos (folha no mobile, coluna fixa no desktop). Contador "(2)" no botão Filtros.
- Busca procura em nome e ingredientes; botão ✕ limpa.
- Ordenar: lista nativa (`<select>`) estilizada: Destaques, Menor preço, Mais proteína, Menos kcal, A–Z.
- Todo filtro reflete na URL (seção 0). Ao voltar da ficha, filtros e rolagem são restaurados.
- Uma mão: chips e mini-carrinho na metade inferior alcançável; no mobile os chips ficam fixos logo abaixo do cabeçalho e o "Ver carrinho" embaixo.

**Estados**
- **Carregando:** 6 cards-esqueleto com o mesmo tamanho dos reais (sem pulo de layout).
- **Sem resultados:** "Nenhum prato com esses filtros." + lista dos filtros ativos com × individual + [Limpar tudo] + sugestão "Tente sem o filtro *Até 350 kcal*" (remove o último aplicado).
- **Erro ao carregar:** "Não deu para carregar o cardápio." + [Tentar de novo] + link do WhatsApp.
- **Esgotado (*):** foto esmaecida (contraste do texto mantido), etiqueta "Esgotado", botão vira [Avise-me] que abre o WhatsApp com mensagem pronta; no protótipo, 1 item de exemplo esgotado. Esgotados vão para o fim da ordenação.

**768 px:** grade de 3 colunas; filtros continuam em folha (como mobile), mas abrindo como gaveta lateral; mini-carrinho fixo embaixo.

---

## 4. Produto `/produto/[slug]`

```text
MOBILE 360
+--------------------------------------+
| [logo]              Cardápio   🛒3   |
| ← Cardápio (volta com filtros)       |
|--------------------------------------|
| [img principal, deslizável 1/4]      |
| ● ○ ○ ○                              |
|--------------------------------------|
| Marmitas                             |
| Frango ao curry com arroz integral   |
| 350 g · Sem glúten · Sem lactose     |
| R$ 26,90                             |
|--------------------------------------|
| +--------+--------+--------+-------+ |
| |380 kcal|32 g    |41 g    |9 g    | |
| |        |proteína|carboid.|gordura| |
| +--------+--------+--------+-------+ |
| [ Tabela nutricional completa ▾ ]    |
|--------------------------------------|
| Peito de frango em molho de curry    |
| suave, arroz integral e legumes.     |
|--------------------------------------|
| [▾] Ingredientes                     |
| [▾] Alergênicos: contém ...          |
| [▾] Como preparar                    |
|     Air fryer: 180 °C, 15 min        |
|     Forno: 200 °C, 25 min       ⓘ    |
| [▾] Conservação: freezer −18 °C,     |
|     validade ilustrativa ⓘ           |
|--------------------------------------|
| Combina com                          |
| <[img Caldo +] [img Brownie +] ...>  |
|--------------------------------------|
| Quer economizar? Monte um kit >      |
| RODAPÉ                               |
|--------------------------------------|
| R$ 26,90  [ - 1 + ] [ Adicionar ]    |  <- barra de compra fixa
+--------------------------------------+
```

```text
DESKTOP 1440
+------------------------------------------------------------------------------------------+
| [logo]                 Cardápio   Monte seu kit   Nossas lojas   Dúvidas     🛒 3  R$ 96 |
|  ← Cardápio / Marmitas                                                                   |
|------------------------------------------------------------------------------------------|
|  +------------------------------------+   Frango ao curry com arroz integral             |
|  |                                    |   350 g · [Sem glúten] [Sem lactose]             |
|  |         [img principal]            |   R$ 26,90                                       |
|  |                                    |   +-------+--------+---------+--------+          |
|  +------------------------------------+   |380kcal|32 g pr.|41 g carb|9 g gord|          |
|  [mini][mini][mini][mini]                 +-------+--------+---------+--------+          |
|                                           Descrição curta ...                            |
|                                           Quantidade [ - 1 + ]   [   Adicionar   ]       |
|                                           (área de compra fixa ao rolar, à direita)      |
|------------------------------------------------------------------------------------------|
|  [Ingredientes]  [Alergênicos]  [Preparo]  [Conservação]  [Tabela nutricional]  <- abas  |
|  Conteúdo da aba ...                                                                     |
|------------------------------------------------------------------------------------------|
|  Combina com:  [card]  [card]  [card]  [card]                                            |
+------------------------------------------------------------------------------------------+
```

**Hierarquia:** foto → nome → peso + selos → preço → 4 números de nutrição grandes → descrição → detalhes recolhíveis → complementos. A compra está sempre visível (barra fixa no mobile, coluna fixa no desktop).

**Interações**
- Galeria: deslizar no mobile, miniaturas no desktop; setas acessíveis por teclado; zoom não necessário no protótipo.
- Acordeões no mobile (Ingredientes aberto por padrão; Alergênicos com texto em destaque); abas no desktop (`role="tablist"`, setas do teclado).
- Tabela nutricional completa: porção, kcal, carboidratos, proteínas, gorduras totais/saturadas, fibras, sódio, em tabela HTML real.
- Barra de compra: "Adicionar" usa a quantidade escolhida; se o item já está no carrinho, mostra "No carrinho: 2 · [Atualizar]".
- "Combina com" = complementos (mesmo componente de card compacto, com [+]).
- "← Cardápio" usa o histórico quando a pessoa veio do cardápio (preserva filtros/rolagem); se entrou direto pelo link, vai para `/cardapio`.

**Estados**
- **Carregando:** esqueleto da foto e dos textos; barra de compra aparece desativada até ter preço.
- **Esgotado:** barra vira "Esgotado · [Avise-me pelo WhatsApp]"; complementos continuam.
- **Produto inexistente (404):** "Esse prato não está no cardápio." + [Ver cardápio] + 4 Destaques.
- Textos de preparo, validade e alergênicos são ilustrativos ⓘ (P12, P14).

**768 px:** foto em largura total em cima, informações embaixo em duas colunas (nutrição | descrição); barra de compra fixa embaixo como no mobile.

---

## 5. Monte seu kit `/monte-seu-kit`

```text
MOBILE 360
+--------------------------------------+
| [logo]              Cardápio   🛒3   |
|--------------------------------------|
| Monte seu kit                        |
| Escolha o tamanho:                   |
| ( ) 5 pratos   5% off ⓘ              |
| (•) 10 pratos  8% off ⓘ              |
| ( ) 15 pratos  10% off ⓘ             |
| Vale para Marmitas e Caldos e sopas ⓘ|
|--------------------------------------|
| [Todos] [Marmitas] [Caldos e sopas]  |
| [Sem glúten] [Sem lactose] [Sem aç.] |
|--------------------------------------|
| +----------------+ +----------------+|
| | [img]          | | [img]          ||
| | Frango ao curry| | Caldo de       ||
| | 350 g · 380kcal| | abóbora        ||
| | R$ 26,90       | | R$ 22,90       ||
| | [ -   2   + ]  | | [ + Adicionar ]||
| +----------------+ +----------------+|
|              ...                     |
|--------------------------------------|
| [████████████░░░░░░░] 7 de 10        |
| Faltam 3 pratos · R$ 172,60          |
| Economia de R$ 15,00 ⓘ               |
| [ Ver escolhas ▴ ] [Adicionar kit]   |  <- desativado até 10/10
+--------------------------------------+

"Ver escolhas" (bottom sheet)
| Seu kit (7/10)                   [X] |
| 2× Frango ao curry  [-][+]           |
| 1× Caldo de abóbora [-][+]  ...      |
| [ Limpar kit ]                       |
```

```text
DESKTOP 1440
+------------------------------------------------------------------------------------------+
| [logo]                 Cardápio   Monte seu kit   Nossas lojas   Dúvidas     🛒 3  R$ 96 |
|------------------------------------------------------------------------------------------|
|  Monte seu kit   Tamanho: [ 5 · 5% ⓘ ] [x 10 · 8% ⓘ ] [ 15 · 10% ⓘ ]                     |
|  [Todos] [Marmitas] [Caldos e sopas]   [Sem glúten] [Sem lactose] [Sem açúcar]           |
|------------------------------------------------------------------------------------------|
|  +-----------+ +-----------+ +-----------+          |  SEU KIT (fixo)                   |
|  | [img]     | | [img]     | | [img]     |          |  [████████░░░] 7 de 10            |
|  | Frango... | | Caldo...  | | Escond... |          |  Faltam 3 pratos                  |
|  | R$ 26,90  | | R$ 22,90  | | R$ 27,90  |          |  2× Frango ao curry   [-][+]      |
|  | [- 2 +]   | | [+ Adic.] | | [- 1 +]   |          |  1× Escondidinho      [-][+]      |
|  +-----------+ +-----------+ +-----------+          |  ...                              |
|  ... (grade 3 colunas)                              |  Soma        R$ 187,60            |
|                                                     |  Desconto 8% ⓘ  − R$ 15,00         |
|                                                     |  Total       R$ 172,60            |
|                                                     |  [  Adicionar kit ao carrinho  ]  |
+------------------------------------------------------------------------------------------+
```

**Hierarquia:** tamanho → filtros curtos → grade → progresso + total sempre visíveis (barra inferior no mobile, coluna fixa no desktop).

**Interações**
- Trocar o tamanho para um menor que o total escolhido: aviso "Você tem 12 pratos; remova 2 ou escolha o kit de 15" (não apaga nada sozinho). Tamanho fica na URL (`?tamanho=10`).
- Ao chegar ao total, os botões [+] dos cards ficam desativados com o texto "Kit completo"; a barra muda para "Kit completo! [Adicionar kit]". Leitor de tela recebe "Faltam 3 pratos" via `aria-live="polite"` a cada mudança.
- Total ao vivo = soma dos preços avulsos − desconto ⓘ. Economia aparece em R$ e %.
- "Adicionar kit" coloca **uma linha agrupada** no carrinho, mostra o aviso "Kit 10 adicionado · [Ver carrinho]" e limpa a montagem. "Editar kit" no carrinho reabre com as escolhas.
- Kit em montagem é salvo localmente (sobrevive a recarregar).
- Quais categorias entram no kit é provisório ⓘ (proposta: Marmitas e Caldos e sopas).

**Estados**
- **Inicial (sem tamanho):** só os 3 tamanhos em destaque; grade aparece depois da escolha. Padrão sugerido: 10.
- **Kit vazio:** barra "Escolha 10 pratos para começar" (botão desativado com motivo).
- **Sem resultados no filtro:** "Nenhum prato com esse selo no kit." + [Limpar filtros].
- **Esgotado:** card sem botão +, etiqueta "Esgotado".
- **Carregando / erro:** iguais ao cardápio.

**768 px:** grade de 3 colunas; resumo vira barra inferior fixa (como mobile) com "Ver escolhas" abrindo gaveta lateral.

---

## 6. Checkout simulado `/checkout`

```text
MOBILE 360
+--------------------------------------+
| [logo]        ← Voltar ao cardápio   |
| ⓘ Simulação: nenhum pagamento é feito|
|--------------------------------------|
| Resumo (3 itens) · R$ 96,00  [ver ▾] |
|--------------------------------------|
| 1 · Seus dados                       |
| Nome            [                 ]  |
| WhatsApp        [(12) _____-____  ]  |
| E-mail (opc.)   [                 ]  |
|--------------------------------------|
| 2 · Como receber                     |
| (•) Entrega       ( ) Retirada       |
|                                      |
| [Entrega]                            |
| CEP [ 12____-___ ] [Buscar]          |
| Rua Bambuí... (preenchido pelo CEP)  |
| Número [   ] Complemento [        ]  |
| Cidade: São José dos Campos          |
| Frete SJC: R$ 10,00 ⓘ                |
|                                      |
| [Retirada] Escolha a loja:           |
| (•) SJC · Rua Bambuí, 464            |
| ( ) Guaratinguetá · container        |
|--------------------------------------|
| 3 · Dia                              |
| [Ter 29] [Qua 30] [x Qui 31] [Sex 2] |
| Janela: (•) Manhã ( ) Tarde      ⓘ   |
| Alguém precisa receber (congelado).  |
|--------------------------------------|
| 4 · Pagamento (simulado)             |
| (•) Pix  ( ) Cartão na entrega       |
|--------------------------------------|
| Subtotal               R$ 96,00      |
| Frete ⓘ                R$ 10,00      |
| Total                  R$ 106,00     |
|--------------------------------------|
| Total R$ 106,00 [ Confirmar pedido ] |  <- barra fixa
+--------------------------------------+
```

```text
DESKTOP 1440
+------------------------------------------------------------------------------------------+
| [logo]                                                          ← Voltar ao cardápio     |
| ⓘ Simulação: nenhum pagamento é feito e nenhum pedido é enviado                          |
|------------------------------------------------------------------------------------------|
|  1 · Seus dados                                        |  RESUMO (fixo)                  |
|  [Nome            ] [WhatsApp        ] [E-mail opc.  ] |  [img] Frango ao curry  2×      |
|  2 · Como receber                                      |  [img] Coxinha lowcarb  1×      |
|  [x Entrega]  [ Retirada ]                             |  [Editar carrinho]              |
|  [CEP     ][Buscar]  Endereço ...  Número  Compl.      |  Subtotal        R$ 96,00       |
|  Frete São José dos Campos R$ 10,00 ⓘ                  |  Frete ⓘ         R$ 10,00       |
|  3 · Dia   [Ter 29] [Qua 30] [x Qui 31] [Sex 2]  ⓘ     |  Total           R$ 106,00      |
|  4 · Pagamento (simulado)  (•) Pix  ( ) Cartão         |  [   Confirmar pedido   ]       |
+------------------------------------------------------------------------------------------+
```

**Confirmação `/checkout/confirmacao?pedido=MD-0001`**

```text
MOBILE 360
+--------------------------------------+
| [logo]                               |
| ✓ Pedido simulado MD-0001            |
| Quinta, 31/12 · manhã · Entrega      |
| Rua ..., São José dos Campos         |
|--------------------------------------|
| 2× Frango ao curry       R$ 53,80    |
| 1× Coxinha lowcarb       R$ 21,90    |
| ...                                  |
| Total                    R$ 106,00   |
|--------------------------------------|
| Ao receber: guarde no freezer.       |
| Como preparar: air fryer ou forno >  |
|--------------------------------------|
| [ Falar com a loja no WhatsApp ]     |
| [ Voltar ao início ]                 |
| ⓘ Simulação: nada foi cobrado nem    |
| enviado.                             |
+--------------------------------------+
```

Desktop: mesma estrutura centralizada (largura ~640 px).

**Hierarquia:** uma página só, 4 blocos numerados, resumo recolhível no topo (mobile) ou fixo à direita (desktop), total e CTA sempre visíveis. Sem login, sem cadastro.

**Interações**
- CEP: máscara, busca automática ao completar 8 dígitos; preenche rua/bairro/cidade. Cidade define o frete fixo ⓘ (S4).
- Entrega ↔ Retirada troca o bloco 2 sem perder o que foi digitado; retirada zera o frete e mostra endereço/horário ⓘ da loja escolhida.
- Dias: chips com os próximos 4 dias disponíveis (regra ilustrativa no config, P11).
- Pagamento: só visual (P10); nenhum campo de cartão.
- "Confirmar pedido": valida tudo; leva à confirmação, esvazia o carrinho, guarda o pedido simulado em `sessionStorage` para a página de confirmação.
- Campos com `<label>` visível, `autocomplete` correto (`name`, `tel`, `postal-code`), teclado numérico para CEP/telefone.

**Estados**
- **Erro de validação:** mensagem embaixo do campo + resumo no topo do bloco ("Faltam 2 campos") com links para cada campo; foco vai para o primeiro erro.
- **CEP fora da área:** "Ainda não entregamos nesse CEP. Você pode retirar em uma das lojas." + [Escolher retirada]. Área atendida = cidades das duas lojas ⓘ (S1).
- **CEP não encontrado / serviço fora do ar:** "Não achamos esse CEP. Preencha o endereço à mão." (campos liberados).
- **Carrinho vazio ao abrir `/checkout`:** redireciona para `/cardapio` com aviso.
- **Abaixo do mínimo:** CTA desativado com "Faltam R$ 24,00 para o pedido mínimo ⓘ" + [Voltar ao cardápio].
- **Confirmando:** botão com indicador "Confirmando…" por ~1 s (simulado), sem duplo envio.
- **Confirmação sem pedido (acesso direto):** "Nenhum pedido encontrado" + [Ver cardápio].

**768 px:** blocos em coluna única com resumo recolhível no topo e barra de total fixa (igual mobile, com campos lado a lado em 2 colunas).

---

## 7. Fluxos

**(a) Home → cardápio → carrinho → checkout**
1. `/` → toca "Ver cardápio" (1ª tela) ou um bloco da cena 4 (`/cardapio?categoria=marmitas`).
2. Aplica "Sem glúten" (URL: `&selos=sem-gluten`). Toca [+ Adicionar] em 2 cards → avisos curtos; mini-carrinho aparece embaixo.
3. Abre um produto → lê preparo → "Adicionar" na barra fixa → "← Cardápio" volta com filtro e rolagem.
4. Toca "Ver carrinho" → bottom sheet: ajusta quantidade, vê barra do mínimo ⓘ e frete ⓘ.
5. "Finalizar pedido" → `/checkout` → dados → CEP → dia → Pix (simulado) → "Confirmar pedido" → `/checkout/confirmacao?pedido=MD-0001`.
Toques mínimos do 1º produto ao checkout: ~4 (Ver cardápio → Adicionar → Ver carrinho → Finalizar).

**(b) Home pulando a animação**
1. Primeira tela já tem H1 + "Ver cardápio" em HTML (poster, sem esperar 3D) → toque → `/cardapio`. 
2. Alternativa: quem começou a rolar toca "Pular ▸ Cardápio" nas cenas 2–3 → rola até a cena 4 (categorias) e segue para Destaques.
3. Desktop: links do cabeçalho estão sempre disponíveis; `Tab` a partir do topo alcança "Pular para o conteúdo" (skip link) e "Ver cardápio" antes de qualquer canvas (o canvas é `aria-hidden`).

**(c) Monte seu kit → carrinho**
1. Home "Kits" → "Montar" no Kit 10 → `/monte-seu-kit?tamanho=10`.
2. Filtra "Marmitas", adiciona pratos; barra mostra "Faltam 3 · R$ 172,60 · Economia R$ 15,00 ⓘ".
3. Ao completar 10/10 → [Adicionar kit] → aviso "Kit 10 adicionado · [Ver carrinho]".
4. Carrinho mostra a linha "Kit 10 refeições" (expansível, "Editar kit") → "Finalizar pedido" → checkout como em (a).

---

## 8. Regras transversais (checklist para a fase 2)

- Nenhuma interação depende de hover; tudo funciona por toque, teclado e leitor de tela.
- Alvos de toque ≥ 44 × 44 px, com ≥ 8 px entre alvos vizinhos (− / + incluídos).
- Contraste WCAG AA (texto ≥ 4,5:1; selos e etiquetas ⓘ incluídos); foco visível com contorno de 2 px em todos os elementos; ordem de foco = ordem visual.
- Preço e botão de compra nunca encolhem abaixo de 16 px nem são truncados.
- Texto, preço e botões em HTML, nunca no canvas; o 3D pode falhar sem quebrar a loja.
- `prefers-reduced-motion` desliga cenas, animação do contador e rolagem suave.
- Valores provisórios vêm do config e exibem `ⓘ provisório`.
