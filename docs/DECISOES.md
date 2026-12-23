# DECISÕES, SUPOSIÇÕES E PENDÊNCIAS

Ler no início de cada sessão. Atualizar ao fim de cada etapa.

**Fase atual:** 1A — Descoberta (sem código). Autorizada em 23/12/2026.

**Contexto do projeto:** é um **protótipo para apresentar aos donos** da Mesa Divina e despertar interesse. Não é o site final. Dados comerciais desconhecidos entram como **provisórios** (num único arquivo de configuração, marcados na tela). O objetivo é impressionar e mostrar o fluxo de compra funcionando.

## Fluxo de trabalho (git)

- Commits **só no nome do usuário**, sem coautoria do Claude.
- Trabalho em branches (`fase-xx/assunto`); nada direto na `main`. Merge só com ok do usuário.

## Confirmado

| # | Item | Fonte |
|---|---|---|
| C1 | Loja única: a Mesa Divina vende os próprios produtos (sem marketplace) | Briefing |
| C2 | Idioma pt-BR, moeda R$ | Briefing |
| C3 | Stack definida no briefing (Next.js 16, R3F v9, GSAP, Tailwind v4, Zustand, Supabase/Drizzle…) | Briefing |
| C4 | Repositório: github.com/marcelo-aguilar/Mesa-divina-congelados-website (formato SHA-256) | Usuário |
| C5 | Perfis: @mesadivinacongelados ("Te ajudo a comer saudável com sabor") e @mesadivinasjc ("O natural que faz bem todos os dias") | Instagram, 23/12/2026 |
| C6 | Linhas citadas nas bios: marmitas, congelados, caldos, snacks, doces sem açúcar | Instagram |
| C7 | Canal atual de pedido: WhatsApp (link nas duas bios) | Instagram |
| C8 | **Duas lojas: São José dos Campos e Caraguatatuba** (SP) | Usuário, 23/12/2026 |
| C9 | **Patricia Medeiros Sette é a dona** | Usuário, 23/12/2026 |
| C10 | **"Método Vida Leve 360°" não aparece no site** | Usuário, 23/12/2026 |
| C11 | Loja SJC: Rua Bambuí, 464, Jardim Satélite; freezers de autoatendimento; entrega e retirada | @mesadivinasjc |
| C12 | Logo: impressão digital (cobre) + folha (oliva) e "MESA DIVINA" espaçado; paleta do logo #987452 / #606153 / #6E6F65 | referencias/LOGO.jpg |
| C13 | Template atual: oliva #3D4925, cobre #AB6B31, creme #F1EDE2; sans geométrica pesada + script | @mesadivinasjc |
| C14 | Produtos reais vistos: coxinha lowcarb (frango, queijo), pastel integral, pastel de mandioca, hamburguinho integral, brownie de tâmara, trufa de whey, pão sem glúten, marmitas | Instagram |

## Decisões do usuário para o protótipo (valem como regra, mas não são fatos confirmados pela empresa)

| # | Decisão | Fonte |
|---|---|---|
| D1 | Vende **avulso e em kits** (Monte seu kit de livre escolha + kits sugeridos) | Usuário: "considere que vende os 2" |
| D2 | **Preço igual nas duas lojas**; um catálogo só | Usuário: "padronize os preços" |
| D3 | Todos os produtos sem glúten, sem leite e sem açúcar — **em revisão (P16)**: um rótulo real contradiz | Usuário: "considere que vale pra todos" |
| D4 | **Todos os produtos são autorais** (nada de revenda) | Usuário |

## Suposições (valem até alguém confirmar)

| # | Suposição | Motivo |
|---|---|---|
| S1 | Entrega nas cidades das duas lojas e retirada em cada loja | C8; valores e bairros provisórios |
| S2 | Público: adultos com rotina corrida, comprando pelo celular | Briefing |
| S3 | 4 categorias dos mocks: Marmitas · Caldos e sopas · Salgados e lanches · Doces — produtos de exemplo inspirados nos itens reais (C14) | Destaques, bios e posts |
| S4 | Frete **fixo por cidade** e **pedido mínimo**, com valores provisórios no config | Usuário não sabe; formato mais simples de explicar na apresentação |
| S5 | O site não terá promessas de emagrecimento, mesmo que o Instagram fale em "Emagreça…" | Regra do briefing (§9) |

## Pendências

| # | Pendência | Bloqueia | Situação |
|---|---|---|---|
| P1 | Logo em vetor (só existe JPG de 150 px). Proposta: vetorizar fielmente, sem redesenhar | Hero e header | Aguardando seu ok |
| P15 | **Segunda loja: Caraguatatuba ou Guaratinguetá?** Post de 15/10/2026 cita "container saudável em Guaratinguetá"; Caraguatatuba não aparece em nada coletado | Seção "Nossas lojas", checkout | Aguardando você |
| P16 | **"Sem glúten/leite/açúcar em todos" é contradito pelo rótulo do Pastel Integral** (contém glúten, leite, açúcar mascavo). Proposta: "opções sem glúten, sem leite e sem açúcar" + selos por produto | Selos, filtros, textos | Aguardando você |
| P17 | Relação com a marca "Nutri Setti" (nutrisetti.com.br no perfil principal) | Nada no protótipo (não citar) | Informativo |
| P3 | Valor do frete e do pedido mínimo | Nada (provisório no config) | Desconhecido |
| P9 | Sites de design de que você gosta | Opcional | Em aberto |
| P10 | Formas de pagamento a simular (Pix, cartão, VR/VA?) | Checkout simulado | Proposta: Pix e cartão, só visual |
| P11 | Entrega agendada por dia/janela ou sob encomenda? | Checkout | Proposta: escolher dia, provisório |
| P12 | Validade, conservação e preparo padrão | Ficha do produto | Proposta: textos ilustrativos |
| P13 | Abrir os 5 sites de referência no celular e dar opinião | Direção da 1B | Opcional |
| P14 | Para o site final (não o protótipo): validar com a empresa "sem glúten/leite/açúcar" em todos os itens, por causa das regras de rotulagem | Site final | Registrado |

## Decisões pequenas registradas

| Data | Decisão | Motivo |
|---|---|---|
| 23/12/2026 | Documentos da fase 1A em `docs/fase-1a/` | Organização |
| 23/12/2026 | Chrome (extensão) indisponível: coleta do Instagram feita por agente com navegador controlado (Playwright) | Pedido do usuário para pegar as referências direto |
| 23/12/2026 | Fotos coletadas ficam fora do git (repo público, conteúdo da marca e de terceiros); só INDEX.md e análise são versionados | Direitos de imagem |
| 23/12/2026 | A dona pode aparecer numa seção "Quem faz" (proposta, se houver foto pública dela ligada à marca) | Dá rosto à marca; avaliar na 1B |

Documentos: `docs/fase-1a/01-auditoria-marca.md`, `02-referencias-design.md`, `03-concorrentes-e-jornada.md`.
