# 04 · Direção visual (Fase 1B)

Base: logo (`referencias/LOGO.jpg`), template atual da loja SJC (`sjc/post-01`), rótulos reais (`sjc/post-11`) e a loja física (parede terracota com ilustrações de linha). A ideia é **modernizar a aplicação da marca, sem redesenhar o logo**.

Conceito em uma frase: **"mesa de cozinha à luz da manhã"**. Fundo creme como papel de rótulo, verde-oliva firme, cobre quente nos detalhes e comida real em destaque. O 3D traz o frio (gelo azulado) só na cena 1, para que o calor do prato pronto contraste com ele.

## 1. Paleta (tokens)

| Token | Hex | Papel | Origem |
|---|---|---|---|
| `creme` | `#F4EFE4` | Fundo principal | Template SJC (#F1EDE2) clareado |
| `papel` | `#FBF8F2` | Cards, gaveta, campos | Selo creme dos posts |
| `oliva` | `#3D4925` | Primária: botões, títulos, header | Template SJC |
| `oliva-escuro` | `#26301A` | Rodapé, seções escuras, hover/pressed | Derivado |
| `cobre` | `#A86B36` | Acento **decorativo** (script, ícones, linhas, selo grande) | Template SJC / logo |
| `cobre-texto` | `#8A5527` | Cobre para **texto pequeno** e links | Derivado (AA) |
| `salvia` | `#ADC29B` | Apoio: chips ativos, fundos de selo, gráficos | Perfil @mesadivinacongelados |
| `cinza-oliva` | `#5A5B52` | Texto secundário | Logo (#6E6F65) escurecido para AA |
| `tinta` | `#1F2416` | Texto principal | Derivado do oliva |
| `gelo` | `#E8EEF0` | Só na cena 1 e nos estados "congelado" | Proposta (frio, contraste narrativo) |
| `erro` | `#A3261A` | Erros de formulário | Eco do vermelho dos destaques |
| `sucesso` | `#3D6B2A` | Confirmações | Derivado do oliva |

### Contraste medido (WCAG 2.x)

| Combinação | Razão | Uso permitido |
|---|---|---|
| tinta / creme | 13,85 | Todo texto |
| oliva / creme | 8,41 | Títulos, texto, botões outline |
| creme / oliva (botão primário) | 8,41 | Texto de botão |
| cinza-oliva #5A5B52 / creme | 6,00 | Texto secundário |
| cobre-texto / creme | 5,37 | Links, preço riscado, rótulos pequenos |
| branco / cobre-texto | 6,16 | Badge do carrinho, botão de destaque |
| oliva / sálvia | 5,03 | Chip ativo |
| **cobre #A86B36 / creme** | **3,80** | **Só texto ≥ 24 px ou 19 px bold, ou decoração** |
| cinza do logo #6E6F65 / creme | 4,44 | Não usar em texto (fica abaixo de 4,5) |

Regras: o preço é sempre em `tinta` ou `oliva`, nunca em cobre. Os estados de foco usam anel de 3 px `oliva` com 2 px de folga em `creme`. Em fundos escuros, o anel é `salvia`.

## 2. Tipografia

| Papel | Família | Pesos | Por quê |
|---|---|---|---|
| Display e UI | **Jost** (Google Fonts, variável) | 300–800 | Geométrica no espírito do wordmark (maiúsculas leves e espaçadas) e firme nos títulos pesados do template |
| Acento | **Great Vibes** (Google Fonts) | 400 | Script do template ("para a") em cobre. Usado **só em 1–3 palavras por seção**, ≥ 32 px, nunca em informação essencial |

As duas são carregadas com `next/font` (self-host, `display: swap`, subset latin). Jost é variável, então um único arquivo atende todos os pesos.

### Escala (mobile → desktop, com `clamp`)

| Token | Mobile | Desktop | Peso / estilo |
|---|---|---|---|
| `display` | 44 px | 104 px | Jost 800, caixa alta, tracking −1% |
| `h1` | 34 px | 64 px | Jost 700 |
| `h2` | 26 px | 44 px | Jost 700 |
| `h3` | 20 px | 26 px | Jost 600 |
| `eyebrow` | 12 px | 14 px | Jost 500, caixa alta, **tracking 0,3 em** (eco do logo), cor `cobre-texto` |
| `body` | 16 px | 18 px | Jost 400, entrelinha 1,55 |
| `small` | 14 px | 14 px | Jost 400 |
| `preco` | 20 px | 22 px | Jost 700, `font-variant-numeric: tabular-nums` |
| `script` | 36 px | 72 px | Great Vibes, cor `cobre` |

Exemplo de composição (do template da marca): eyebrow "COXINHA LOWCARB" → display "DO FREEZER" → script *para a* → display "AIR FRYER."

## 3. Espaço, grade e forma

- **Grade de 4 px.** Espaços: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- **Mobile:** margem lateral de 20 px, 4 colunas. **Tablet:** 32 px, 8 colunas. **Desktop:** 12 colunas, conteúdo máximo de 1280 px, margens de 48 px.
- **Raios:** 12 px (botões e campos), 20 px (cards), 28 px (gaveta e bottom sheet), pílula (chips, contador). O raio grande e suave vem do selo creme da marca.
- **Sombras:** quase nenhuma. Os cards usam borda de 1 px `#E4DCCB` e, no estado ativo, uma sombra quente `0 8px 24px rgb(61 73 37 / 0.10)`.
- **Toque:** área mínima de 44 × 44 px. O stepper − / + tem 48 px de altura no mobile.

## 4. Componentes principais

| Componente | Descrição |
|---|---|
| **Header** | Logo (SVG vetorizado) + "Cardápio" + botão do carrinho com badge. Fixo e compacto ao rolar. No mobile: logo, "Cardápio" e carrinho; menu só com links reais |
| **Botão** | Primário: fundo `oliva`, texto `creme`, 48 px. Secundário: outline `oliva`. Terciário: link sublinhado `cobre-texto`. Estados de hover, pressed (`oliva-escuro`), foco, desabilitado e carregando |
| **Card de produto** | Foto 4:3 (compacta, cabe mais no celular) → selos → nome → "300 g · 320 kcal · 28 g proteína" → preço + botão "Adicionar". Depois de adicionar, o botão vira o stepper − 1 + no mesmo lugar, sem pular o layout |
| **Selo alimentar** | Pílula `salvia` com ícone de linha + texto ("Sem glúten"). Só aparece se o produto tiver o atributo |
| **Bloco de nutrição** | 4 números grandes (kcal, proteína, carbo, gordura) + "ver tabela completa" em acordeão |
| **Stepper** | − / quantidade / +, pílula, números tabulares, `aria-live` com o total |
| **Gaveta do carrinho** | Desktop: lateral de 420 px. Mobile: bottom sheet com alça e altura de até 90%. Mostra itens, subtotal, barra de pedido mínimo e CTA fixo no rodapé |
| **Progresso do kit** | Barra segmentada (um segmento por marmita) + "faltam 3" + total ao vivo |
| **Aviso provisório** | Etiqueta tracejada `cobre-texto` "valor provisório" junto a frete, prazo e mínimo, mais uma faixa discreta "dados ilustrativos" no rodapé e no cardápio |
| **Chip de filtro** | Pílula de 40 px de altura (área de toque de 44 px). Ativo: fundo `salvia` e texto `oliva` |

## 5. Ícones e texturas

- **Ícones:** traço de 1,5 px com pontas arredondadas, no espírito das linhas finas do logo e da parede da loja (Lucide, que já vem com o shadcn/ui).
- **Ícones de categoria:** redesenho em linha dos destaques do Instagram (caldo, almoço, doce, congelado), em `oliva`/`cobre`.
- **Textura de marca:** ilustrações de linha brancas da parede terracota da loja SJC, recriadas como linhas de **ramos e digitais** (os dois elementos do logo) em `cobre` a 8–12% de opacidade, só em seções de respiro (Como funciona, Nossas lojas).

## 6. Direção fotográfica

O protótipo usa as poucas fotos reais boas e placeholders coerentes. Para o site final, segue uma lista de fotos para os donos produzirem.

| Aspecto | Direção |
|---|---|
| Enquadramento | **Card:** 4:3, prato a 45°, ocupando 70% do quadro. **Hero do produto:** zenital (90°) do prato servido + 45° da embalagem. **Detalhe:** macro do corte (recheio da coxinha, vapor) |
| Luz | Natural lateral, de janela, vinda da esquerda; sombras suaves e quentes; sem flash. Para congelados: luz mais fria e contraluz para a geada brilhar |
| Fundo | Creme liso ou linho cru; madeira clara para receitas; **nunca** fundo branco puro de catálogo nem cenário poluído |
| Objetos de cena | Pratos de cerâmica fosca (bege/creme, como o do rótulo), talheres simples, guardanapo de linho sálvia, ingredientes crus do próprio prato (abóbora, linhaça, brócolis) |
| Recorte | Para o 2.5D: PNG/WebP com alfa, sombra separada em camada própria |
| Proibido | Imagens geradas por IA apresentadas como produto real; fotos de banco que pareçam outro restaurante; filtros pesados |

**Lista de fotos para os donos (site final):** 1 zenital e 1 a 45° por produto; embalagem fechada com geada; ingredientes crus de 4 produtos-chave; a dona preparando (bastidor); fachada e freezers das duas lojas.

## 7. Movimento: cada animação tem uma função

| Animação | Função | Ritmo |
|---|---|---|
| Cena 3D presa ao scroll | Contar a transformação do produto | Scrub 1:1, sem atraso no toque |
| Título com SplitText (só no hero) | Marcar a entrada da marca | 0,8 s, por linha, `power3.out` |
| Card ao adicionar (stepper surge, número pulsa) | Confirmar a ação | 180 ms |
| Ícone do carrinho "recebe" o item | Mostrar para onde o item foi | 300 ms, um arco curto |
| Gaveta abrindo | Manter o contexto da página | 280 ms, `cubic-bezier(.2,.8,.2,1)` |
| Barra do kit enchendo | Dar progresso e motivação | 220 ms por segmento |
| Revelação dos ingredientes na ficha | Ligar a ficha à história 3D | Uma vez, sem repetir |

Não haverá fade-up genérico repetido entre seções. Com `prefers-reduced-motion`, tudo vira corte seco ou cross-fade de 120 ms.

## 8. Tom de voz (microcopy)

Próximo e caloroso, como a dona fala no Instagram, só que mais enxuto. Usa "você" em português do Brasil (os posts com "teu"/"connosco" não servem de modelo). Sem promessas de saúde ou emagrecimento.

| Situação | Exemplo |
|---|---|
| Hero | "Do freezer à mesa, com sabor de comida de verdade." |
| Diferencial | "Opções sem glúten, sem leite e sem açúcar. Feito à mão." (o local de produção não é conhecido; não citar cidade) |
| Adicionar | "Adicionar" → "No carrinho ✓" |
| Carrinho vazio | "Seu freezer ainda está vazio. Que tal começar pelos salgados?" |
| Pedido mínimo | "Faltam R$ 18,00 para o pedido mínimo (valor provisório)." |
| Erro de CEP | "Não encontramos esse CEP. Confira os 8 números?" |
