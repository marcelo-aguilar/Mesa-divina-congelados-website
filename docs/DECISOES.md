# DECISÕES, SUPOSIÇÕES E PENDÊNCIAS

Ler no início de cada sessão. Atualizar ao fim de cada etapa.

**Fase atual:** 5 concluída e **publicada** em 23/12/2026, a pedido do usuário (antecipou o deploy): https://mesa-divina-congelados.vercel.app — lendo do Supabase. Em andamento: 6 (polimento; abertura 3D refeita e publicada em 25/12/2026, na branch `fase-6/abertura-degelo`); cada melhoria vai ao ar com `npx vercel deploy --prod`.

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
| C8 | **Duas lojas: São José dos Campos e Guaratinguetá** (SP; em Guaratinguetá é um "container saudável") | Usuário, 23/12/2026; post de 15/10/2026 |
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
| D3 | Comunicação: **"opções sem glúten, sem leite e sem açúcar"**; cada produto tem os próprios selos (sem glúten / sem lactose / sem açúcar), que também viram filtros no cardápio. Nunca "todos os produtos são…" | Usuário aprovou em 23/12/2026 (substitui "vale pra todos", contradito pelo rótulo do Pastel Integral) |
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
| P17 | Relação com a marca "Nutri Setti" (nutrisetti.com.br no perfil principal) | Nada no protótipo (não citar) | Informativo |
| P3 | Valor do frete e do pedido mínimo | Nada (provisório no config) | Desconhecido |
| P9 | Sites de design de que você gosta | Opcional | Em aberto |
| P10 | Formas de pagamento a simular (Pix, cartão, VR/VA?) | Checkout simulado | Proposta: Pix e cartão, só visual |
| P11 | Entrega agendada por dia/janela ou sob encomenda? | Checkout | Proposta: escolher dia, provisório |
| P12 | Validade, conservação e preparo padrão | Ficha do produto | Proposta: textos ilustrativos |
| P13 | Abrir os 5 sites de referência no celular e dar opinião | Direção da 1B | Opcional |
| P18 | Foto real da coxinha assada (não existe; as do rótulo parecem ilustração). Até lá: recorte com "imagem ilustrativa" | Cena 3, ficha | Não bloqueia |
| P19 | Endereço da loja de Guaratinguetá | Seção "Nossas lojas" | Aparece "a confirmar" |
| P14 | Para o site final: selos e alergênicos de cada produto conferidos com os rótulos reais | Site final | Registrado |
| P20 | Arquivo do rótulo (PDF/AI/PNG) da Coxinha Lowcarb, para trocar o rótulo redesenhado da cena 3D | Cena 1 | Não bloqueia |
| P21 | ~~Projeto Supabase~~ criado pelo usuário (mesa-divina-congelados, us-east-2) em 23/12; tabelas e 12 produtos carregados. Falta o usuário colar a DATABASE_URL (com a senha) no .env.local | Fase 5 | Não bloqueia: sem ela o site usa os mocks |

## Decisões pequenas registradas

| Data | Decisão | Motivo |
|---|---|---|
| 23/12/2026 | Documentos da fase 1A em `docs/fase-1a/` | Organização |
| 23/12/2026 | Chrome (extensão) indisponível: coleta do Instagram feita por agente com navegador controlado (Playwright) | Pedido do usuário para pegar as referências direto |
| 23/12/2026 | Fotos coletadas ficam fora do git (repo público, conteúdo da marca e de terceiros); só INDEX.md e análise são versionados | Direitos de imagem |
| 23/12/2026 | Logo vetorizado fielmente a partir do JPG (sem redesenho) para uso em tamanho grande | Aprovado pelo usuário |
| 23/12/2026 | A dona pode aparecer numa seção "Quem faz" (proposta, se houver foto pública dela ligada à marca) | Dá rosto à marca; avaliar na 1B |

## Decisões da Fase 1B

| # | Decisão | Doc |
|---|---|---|
| B1 | Paleta: creme #F4EFE4, papel #FBF8F2, oliva #3D4925, cobre #A86B36 (decorativo) / #8A5527 (texto), sálvia #ADC29B, cinza-oliva #5A5B52, tinta #1F2416, gelo #E8EEF0 — contraste AA medido | 04 |
| B2 | Fontes: Jost (display e UI) + Great Vibes (acento, 1–3 palavras, ≥32 px) via next/font | 04 |
| B3 | Produto herói da história 3D: bandeja da Coxinha Lowcarb de Frango (foto real com geada; ingredientes reais do rótulo) | 05 |
| B4 | Seção presa por 500 vh (desktop) / 380 vh (celular), CSS sticky; faixas em `storyRanges.ts`; Lenis no gsap.ticker, syncTouch off | 05 |
| B5 | Se o banco falhar **ou demorar mais de 8 s**, o erro vai para o log e a resposta sai dos mocks (mesmo catálogo da semente) | A apresentação aos donos não pode cair nem travar por causa do banco. Num site real, trocar por página de erro + alerta |
| B6 | Conexão pelo pooler do Supabase em modo **sessão** (porta 5432), `prepare: false`, no máximo 5 conexões por processo. O modo transação (6543) foi testado e **travou**: com mais consultas em paralelo que conexões, o driver enfileira na mesma conexão e o pooler só solta no statement timeout (40 consultas: 6543 travou; 5432 levou ~1 s) | Medição real no projeto em 23/12/2026; o build pré-renderiza dezenas de páginas em paralelo |
| B7 | Sem bottom nav; barras inferiores contextuais (mini-carrinho, compra, kit, checkout); adicionar não abre o carrinho (aviso "adicionado · Ver carrinho") | 06 |
| B8 | Carrinho: bottom sheet no celular, gaveta de 420 px a partir de 768 px | 06 |
| B9 | Filtros na URL (replace + debounce 300 ms); posição de rolagem em sessionStorage | 06 |
| B10 | Valores provisórios: mínimo R$ 120; frete SJC R$ 10, Guaratinguetá R$ 8; kits 5/10/15 com 5/8/10% (só Marmitas e Caldos) | 06 / config |
| B11 | Checkout em uma página, sem login, Pix ou cartão apenas visual, faixa "Simulação" | 06 |

## Decisões da Fase 2 (stack e base)

| # | Decisão | Motivo |
|---|---|---|
| T1 | Next 16.5.3, React 19.3.1, three 0.188, R3F 9.8.2, drei 10.7.9, GSAP 3.15.1, @gsap/react 2.1.2, Lenis 1.3.32, Zustand 5.1.1, RHF 7.94, Zod 4.6, Tailwind 4.3, Vitest 5.1, Playwright 1.66 | Últimas estáveis; React <19.4 exigido pelo R3F 9.8 |
| T2 | **TypeScript 5.9.3** (não o 7.x) | O template oficial do Next 16.5 fixa `^5`; TS 7 (nativo) ainda sem suporte declarado |
| T3 | `@types/node` 24 | Node da máquina é 24; o 20 do template conflitava com o Vitest 5 |
| T4 | ESLint 10 do template, com aviso de peer em plugins (import/jsx-a11y/react declaram até 9) | Vem do create-next-app oficial; lint roda sem erro. Reavaliar se algum plugin falhar |
| T5 | Cache Components + Partial Prefetching ligados (padrão do Next 16.5); dados com `use cache` + `cacheLife("hours")` + `cacheTag("produtos")` | Padrão novo do Next; a troca para o banco na Fase 5 invalida por tag |
| T6 | Camada de dados: `lib/dados/repositorio.ts` (contrato + mock) e `lib/dados/produtos.ts` (getProducts, getProductBySlug, getProductsByIds, getFilteredProducts, getFeaturedProducts, getSuggestedProducts) | Briefing §10 |
| T7 | Regras puras e testadas em `lib/` (filtros, carrinho, kit, entrega, dinheiro); Zustand só embrulha (`features/carrinho/store.ts`, guarda só id+qtd) | Briefing §10–11 |
| T8 | shadcn/ui no preset atual (`base-nova`, Base UI + pacote `cn`), tema mapeado para os tokens da marca | Padrão atual do shadcn |
| T9 | Componentes de layout em `components/site/` (além de `components/ui/`) | Separar peças do site dos primitivos do shadcn |
| T10 | Fotos de produto: 7 recortes 4:3 em WebP das fotos da própria marca (`public/images/produtos/`); sem foto → placa "foto em produção" (nunca imagem gerada) | Briefing §9 |
| T11 | Objetivo "Mais proteína" = ≥15 g por porção (o wireframe sugeria 25 g, que excluiria quase todo o catálogo) | Critério factual e útil com o catálogo atual |
| T12 | Protótipo com `robots: noindex` | Não indexar dados ilustrativos |

## Decisões da Fase 3 (teste técnico da cena 1)

| # | Decisão | Motivo |
|---|---|---|
| E1 | Bandeja modelada em código (RoundedBox), sem GLB | Sem modelo 3D da marca; geometria simples, carrega na hora |
| E2 | Rótulo redesenhado no navegador (CanvasTexture), a partir do rótulo real da Coxinha Lowcarb de Frango, com o logo vetorizado e as fontes do site | Sem arquivo do rótulo; foto do Instagram não serve de textura. Pendente P20 |
| E3 | Geada, rachaduras e névoa em shader procedural (fbm + Voronoi), sem texturas | Peso zero de download; reage à luz e ao scroll |
| E4 | Luz por Lightformers (ambiente gerado na GPU, 1 frame), sem HDRI externo | Evita baixar 1–4 MB |
| E5 | Nível do aparelho: heurística (memória, núcleos, toque, saveData, WebGL2, movimento reduzido) + `PerformanceMonitor` que rebaixa em tempo real. Sem detect-gpu | detect-gpu busca dados em CDN externa |
| E6 | Pin com CSS sticky; ScrollTrigger só lê o progresso e grava num store Zustand transitório, lido no `useFrame` (sem re-render do React) | Menos jank no iOS que pin do GSAP |
| E7 | Lenis só para roda e trackpad (`syncTouch: false`); no toque, scroll nativo | Scroll nativo é o mais fluido no celular |
| E8 | Canvas carrega depois do LCP (`requestIdleCallback`), com cross-fade da imagem estática; pausa fora da tela; perda de contexto WebGL volta à imagem | Briefing: LCP < 2,5 s e fallback sempre |
| E9 | Imagens estáticas da cena (`public/images/historia/cena-1-*.webp`, ~20–25 KB) geradas do próprio canvas | Fallback idêntico à cena; sem imagem gerada por IA |
| E10 | Celular: inclinação pelo giroscópio; botão "Ativar movimento" quando o navegador exige permissão (iOS, Chrome recente) | iOS só libera depois de um toque |
| E11 | Rota `/teste/cena-1` (noindex) com `?debug=1` (painel com FPS médio, p5, 1º frame 3D, LCP, CLS, draw calls e botão "Copiar resultado") e `?nivel=alto|medio|leve|estatico` | Protocolo do teste (07-riscos-3d.md) |

| E12 | Ingredientes da cena 2 modelados em código (abóbora, alho, cebola, frango desfiado, cebolinha, linhaça, sal), sem GLB nem foto recortada | Sem download de terceiros nem checagem de licença; ingredientes do rótulo real |
| E13 | Coxinhas da cena 3 em código (torno + textura de crosta), não em foto | Não há foto real da coxinha assada (P18). Trocar por foto recortada quando existir |
| E14 | Preparo e "assada, não frita" na cena 3 vêm do rótulo real (air fryer 180 °C, 15 min) | Fato confirmado (auditoria, linha da embalagem) |
| E15 | Cena 4 simplificada: o prato encolhe enquanto a câmera sobe, e o canvas some num cross-fade para o creme. A grade de Destaques segue logo abaixo, no fluxo normal (sem FLIP 3D→card) | FLIP preso a `getBoundingClientRect` dentro do pin é frágil no celular; resultado visual próximo com risco bem menor |
| E16 | Overlay: 4 painéis de texto com opacidade por janela de progress (`JANELAS_TEXTO`), aplicada direto no DOM; painel invisível fica `inert` | Sem re-render por frame; só um texto clicável por vez |
| E17 | Versão estática (sem WebGL, movimento reduzido): as 4 cenas empilhadas com imagens do próprio canvas e o mesmo texto | Mesma história e mesmos botões, sem 3D |
| E18 | Canvas para de renderizar quando a cena 4 termina ou a seção sai da tela | Economia de bateria; desmontar o canvas fica para a Fase 6, se o celular pedir |

Medição no PC de desenvolvimento (Chrome, 1440×900, produção local): 144 fps, p5 141, 7 draw calls, ~5,2 mil triângulos, 1º frame 3D ≈ 1,0 s, LCP ≈ 0,7 s, CLS 0. **Não substitui o teste no celular.**

## Decisões da Fase 6 (abertura 3D refeita, a pedido do usuário em 25/12/2026)

Substituem B3, B4 (faixas), E1–E3, E9, E12, E13, E15 e E17.

| # | Decisão | Motivo |
|---|---|---|
| F1 | 12 alimentos em fotogrametria do **Poly Haven (licença CC0**, sem exigência de crédito), reduzidos a ~3 mil triângulos, texturas WebP 512 px, num GLB de 1,1 MB (`public/modelos/alimentos.glb`, meshopt). Ervilhas e mirtilos em código | Usuário achou os elementos em código malfeitos; escaneados resolvem o realismo |
| F2 | História nova: abre só com o monte congelado (peças entram voando) → o scroll espalha e descongela → título surge letra a letra → alimentos se dissolvem no fundo da página → demais textos | Pedido do usuário |
| F3 | Geada, casca molhada e dissolução num só shader sobre o material PBR (`material-congelado.ts`); 1 draw call por alimento | Leve e reversível |
| F4 | Bandeja, ingredientes e prato em código removidos; a cena 2 mostra a **foto real** da embalagem | Mesma crítica de qualidade; a foto lista os ingredientes reais |
| F5 | O `<h1>` acessível fica sempre no DOM; as letras animadas são `aria-hidden`. O texto visual não aparece na abertura; o menu com "Cardápio" sim | Pedido do usuário sem perder leitor de tela e buscadores |
| F6 | Sem WebGL, movimento reduzido, falha ao baixar o GLB ou perda de contexto: versão estática com imagem do próprio canvas | A loja nunca depende do 3D |
| F7 | "Monte seu kit" virou um **freezer**: 1 gaveta a cada 5 pratos; o pote voa do cartão até a vaga, tocar num pote o tira, a porta de vidro fecha com o kit completo. Só HTML/CSS e Web Animations (`features/kit/freezer.tsx`, `voar.ts`) | Segunda cena marcante da loja, leve no celular e acessível; as regras do kit não mudaram |
| F8 | Potes desenhados com a cor e o nome curto de cada prato (`features/kit/visual.ts`), sem imitar foto; produto novo recebe um visual padrão | Faltam fotos de 4 dos 5 pratos do kit |
| F9 | Seção "Quem faz" na home: a digital e o ramo do logo oficial se desenham com o scroll (máscara SVG, sem redesenho), sobre oliva-escuro | Elemento mais próprio da marca; quebra o ritmo todo creme |
| F10 | Foto e frase da Patricia são **espaço reservado** até ela enviar (`QUEM_FAZ` em `config/loja.ts`); nada é inventado nem copiado do perfil pessoal | Imagem e fala de pessoa real só com material dela |
| F11 | Cartões de produto com **geada sobre a foto** que derrete a partir do ponto em que o mouse entra (ou com o foco do teclado; no toque, conforme o cartão sobe na tela). Textura WebP procedural única + máscara CSS (`.geada` em `globals.css`) | Leva o gelo da abertura para a loja toda. O centro da foto fica visível e nome, preço e botão nunca são cobertos |
| F12 | Página **/apresentacao** para a dona: fora do menu e dos buscadores, mas **não é secreta** (quem tiver o link abre) | Fechar a conversa sem misturar com a loja |
| F13 | Comparação "conversa × site" com conversa de exemplo identificada como tal, telas reais do site e calculadora com os números dela. Sem promessa de aumento de vendas; a página diz o que é simulado e o que falta | Não há dados reais da operação; número inventado derrubaria a confiança |

## Decisões da Fase 4 (loja)

| # | Decisão | Motivo |
|---|---|---|
| L1 | O layout entrega o catálogo (12 itens, `use cache`) a um contexto no cliente; cardápio, kit e gaveta filtram e calculam no navegador com as MESMAS funções puras de `lib/` | Filtro instantâneo; a URL continua sendo a fonte da verdade (`router.replace`, busca com 300 ms) |
| L2 | Checkout: Server Action `confirmarPedido` revalida o formulário (mesmo esquema zod) e recalcula preços, kits, frete e mínimo a partir da camada de dados; o navegador só manda ids e quantidades | Briefing: nunca confiar no preço do cliente |
| L3 | Pedido simulado: nada é cobrado nem enviado; o resultado fica no `sessionStorage` para a página de confirmação | Protótipo sem backend de pedidos (Fase 5 decide se grava no banco) |
| L4 | Busca de CEP no navegador (ViaCEP, 4 s de limite); se falhar, endereço à mão | Wireframe §6; o CEP vai só ao serviço público de CEP |
| L5 | Gaveta do carrinho, folha de filtros e "Ver escolhas" do kit usam o Sheet do shadcn (Base UI): foco preso, Esc fecha, foco volta. Bottom sheet no celular, lateral a partir de 768 px | Acessibilidade pronta e testada |
| L6 | "Avise-me" (esgotado) abre o WhatsApp de SJC com mensagem pronta | Único número confirmado (C5) |
| L7 | O cabeçalho no checkout continua o mesmo (o wireframe pedia versão reduzida); há "← Voltar ao cardápio" e a faixa "Simulação" | Simplicidade; revisar na Fase 6 |
| L8 | Slug de produto inexistente: o conteúdo é sempre "não encontrado", mas a 1ª visita pode sair com status 200 (o Next já transmitiu o começo da página) | Comportamento do Cache Components; site é noindex. Revisar na Fase 6 |
| L9 | E2E com Playwright usando o Chrome da máquina, contra o build de produção: desktop, celular e "sem WebGL" (17 testes) | Briefing: fluxo completo e loja funcionando sem 3D |
| L10 | Home ganhou Kits, Como funciona, Dúvidas e Nossas lojas só com fatos do rótulo/Instagram; valores comerciais com "ⓘ provisório" | Sem inventar dados |

## Decisões da Fase 5 (banco)

| # | Decisão | Motivo |
|---|---|---|
| B1 | Drizzle ORM 0.45 + driver `postgres` 4.3; esquema em `lib/banco/esquema.ts`, migrações SQL versionadas em `drizzle/` (`npm run banco:gerar`) | Briefing; SQL revisável no Git |
| B2 | Duas tabelas: `produtos` (nutrição em colunas, listas em `text[]`, `ordem` = curadoria de "Destaques") e `produto_imagens` (1:N). CHECKs de preço, estoque e peso | Espelha o tipo `Produto` sem JSON solto; o banco recusa dado inválido |
| B3 | RLS ligado nas duas tabelas e **nenhuma política**: a API pública do Supabase (anon) não lê nada; só o servidor, pela DATABASE_URL, acessa | Repositório público; menor superfície. Se um dia o navegador precisar ler direto, cria-se política só de SELECT |
| B4 | A fonte é escolhida por ambiente: com `DATABASE_URL` → PostgreSQL; sem → mocks. Componentes continuam usando só `lib/dados/produtos.ts` | Troca sem mexer em tela; protótipo roda sem banco |
| B5 | Se o banco falhar, o erro vai para o log e a resposta sai dos mocks (mesmo catálogo da semente) | A apresentação aos donos não pode cair por causa do banco. Num site real, trocar por página de erro + alerta |
| B6 | Conexão pelo pooler do Supabase em modo transação (porta 6543) com `prepare: false` e no máximo 5 conexões por processo | Exigência do pooler; serverless abre muitos processos |
| B7 | Semente idempotente (`npm run banco:semear`): upsert por id, imagens regravadas, tudo numa transação. Produtos continuam `is_mock = true` | Pode rodar de novo sem duplicar; dados seguem marcados como ilustrativos |
| B8 | Testes do banco com PGlite (PostgreSQL em WASM, em memória) rodando as MESMAS migrações: catálogo idêntico aos mocks, slug/ids, idempotência, CHECKs e RLS (6 testes) | Testa SQL de verdade sem Docker nem conta |
| B9 | Verificação ponta a ponta: PGlite exposto como servidor Postgres local → migrar, semear, build e os 17 E2E com o site lendo do banco (marcador gravado no banco apareceu nas páginas; zero quedas para os mocks) | Prova o caminho real (driver postgres-js) antes do Supabase |
| B10 | Fotos no Supabase Storage preparadas: `npm run banco:fotos` cria o bucket público "produtos" (só webp) e envia as fotos; com `FOTOS_NO_STORAGE=1` a semente grava os endereços do Storage; `next.config` libera só `/storage/v1/object/public/**` do projeto | Briefing (fotos na fase 5); a service role key fica só em scripts/servidor |
| B11 | Pedidos simulados continuam fora do banco (sessionStorage) | Protótipo não guarda dados pessoais de clientes; evita LGPD sem necessidade |

## Deploy (Vercel)

| # | Decisão | Motivo |
|---|---|---|
| V1 | Projeto Vercel "mesa-divina-congelados" (time do usuário, plano Hobby); deploy pela CLI (`npx vercel deploy --prod`), sem ligar ao GitHub por enquanto | Controle de quando vai ao ar durante o polimento |
| V2 | Funções em `cle1` (Cleveland), mesma região AWS do Supabase (us-east-2); páginas estáticas saem da CDN | Menos latência entre servidor e banco |
| V3 | Variáveis só de produção: `DATABASE_URL` (secreta), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL` | Senha do banco fora do Git |
| V4 | Link público, mas `noindex` (fora do Google) | Protótipo para apresentar aos donos |
| V5 | E2E rodam contra o site publicado com `E2E_URL=https://mesa-divina-congelados.vercel.app npx playwright test` (17/17 em 23/12) | Confere o deploy de verdade |

Documentos 1B: `docs/fase-1b/04-direcao-visual.md`, `05-storyboard-3d.md`, `06-wireframes.md`, `07-riscos-3d.md`.

Documentos: `docs/fase-1a/01-auditoria-marca.md`, `02-referencias-design.md`, `03-concorrentes-e-jornada.md`.
