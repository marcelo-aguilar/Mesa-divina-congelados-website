# DECISÕES, SUPOSIÇÕES E PENDÊNCIAS

Ler no início de cada sessão. Atualizar ao fim de cada etapa.

**Fase atual:** 1A — Descoberta (sem código). Autorizada em 23/12/2026.

## Confirmado

| # | Item | Fonte |
|---|---|---|
| C1 | Loja única: a Mesa Divina vende os próprios produtos (sem marketplace) | Briefing |
| C2 | Idioma pt-BR, moeda R$ | Briefing |
| C3 | Stack definida no briefing (Next.js 16, R3F v9, GSAP, Tailwind v4, Zustand, Supabase/Drizzle…) | Briefing |
| C4 | Repositório: github.com/marcelo-aguilar/Mesa-divina-congelados-website, branch `main` | Usuário |
| C5 | Perfis: @mesadivinacongelados ("Te ajudo a comer saudável com sabor") e @mesadivinasjc ("O natural que faz bem todos os dias") | Instagram, 23/12/2026 |
| C6 | Linhas citadas nas bios: marmitas, congelados, caldos, snacks, doces sem açúcar | Instagram |
| C7 | Canal atual de pedido: WhatsApp (link nas duas bios) | Instagram |

## Suposições (valer até você confirmar)

| # | Suposição | Motivo |
|---|---|---|
| S1 | Atendimento em São José dos Campos/SP e região | "SJC" no nome e DDD 12 |
| S2 | Público: adultos com rotina corrida, comprando pelo celular | Briefing |
| S3 | 4 categorias dos mocks: Pratos · Caldos e sopas · Snacks e salgados · Doces sem açúcar | Destaques e bios do Instagram |
| S4 | Patricia Medeiros Sette é o rosto/fundadora da marca | Colaborações frequentes na grade |
| S5 | O site não terá promessas de emagrecimento, mesmo que o Instagram fale em "Emagreça…" | Regra do briefing (§9) |

## Pendências (dependem de você)

| # | Pendência | Bloqueia |
|---|---|---|
| P1 | **Arquivos da marca em `/referencias`** (logo, prints de pratos, embalagens, cardápio, bios completas) | Auditoria visual, Fase 1B inteira |
| P2 | Cidades atendidas, dias de entrega, retirada no local | Checkout, config |
| P3 | Frete fixo ou por CEP; pedido mínimo | Checkout, config |
| P4 | Venda avulsa, kits ou ambos; kits fechados ou livres | Página "Monte seu kit" |
| P5 | Os dois perfis são unidades com estoque/preço próprios? | Arquitetura de dados |
| P6 | "Sem glúten / sem leite / sem açúcar" vale para todos os produtos ou só alguns? | Selos e filtros |
| P7 | "Método Vida Leve 360°": deve aparecer no site? (proposta: não, fora do escopo) | Conteúdo da home |
| P8 | Produtos de terceiros (ex.: colaboração com FitTreat) são revendidos? | Catálogo |
| P9 | Sites de design de que você gosta (linha do briefing ficou com o marcador) | Análise de referências (opcional) |
| P10 | Formas de pagamento a simular no checkout (Pix, cartão, VR/VA na entrega?) — concorrentes aceitam vales | Checkout |
| P11 | Entrega agendada por dia/janela ou sob encomenda? (destaque "Encomendas" no Instagram) | Checkout |
| P12 | Validade e conservação padrão dos produtos (ex.: dias a −18 °C) e tempo de preparo | Ficha do produto |
| P13 | Abrir os 5 sites de referência no celular e dizer quais "dão fome" e quais irritam | Direção da 1B |

## Mapa de decisões da Fase 1A (resumo)

| Tema | Confirmado | Suposto | Pendente |
|---|---|---|---|
| Marca visual | — | — | Logo, cores, fontes, fotos (P1) |
| Tom de voz | Frases das bios | Próximo, 1ª pessoa, emojis | Mais amostras (legendas) |
| Produtos | Linhas: marmitas, caldos, snacks, doces sem açúcar | 4 categorias (S3) | Selos por produto (P6), terceiros (P8) |
| Região | — | SJC e região (S1) | Cidades e dias (P2) |
| Comercial | Loja única; WhatsApp hoje | — | Frete, mínimo, kits, pagamento (P3, P4, P10) |
| Unidades | 2 perfis existem | — | Estoque/preço próprios (P5) |
| Experiência | Stack e 4 cenas do briefing | Plano B em sequência de frames | Gosto pessoal nas referências (P9, P13) |

Documentos: `docs/fase-1a/01-auditoria-marca.md`, `02-referencias-design.md`, `03-concorrentes-e-jornada.md`.

## Decisões pequenas registradas

| Data | Decisão | Motivo |
|---|---|---|
| 23/12/2026 | Documentos da fase 1A em `docs/fase-1a/` | Organização |
| 23/12/2026 | Chrome não conectado e API do Instagram bloqueada: auditoria visual parada até receber arquivos | Regra do briefing (§3) |
