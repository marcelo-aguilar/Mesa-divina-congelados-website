# 07 · Riscos do 3D, orçamento de desempenho e teste técnico (Fase 1B)

Complementa `05-storyboard-3d.md`. Probabilidade (P) e impacto (I) em Baixa, Média ou Alta. O princípio que guia todas as linhas: **a loja precisa funcionar mesmo que o 3D falhe por completo.**

## Riscos técnicos

| # | Risco | P | I | Mitigação | Plano B |
|---|---|---|---|---|---|
| R1 | **FPS baixo em celular intermediário** (Galaxy A, Moto G) | Alta | Alta | Níveis de aparelho (abaixo); DPR máximo 1,5; sem pós-processamento no celular; partículas instanciadas; `PerformanceMonitor` do drei que baixa o DPR e as partículas se o FPS ficar < 45 por 2 s | Nível "leve": cenas 2 e 3 viram **sequência de frames em `<canvas>` 2D** presa ao scroll (técnica do More Nutrition), com ~40 frames WebP de 720 px |
| R2 | **Travada na compilação de shader** no 1º scroll | Alta | Média | `gl.compile(scene, camera)` e `<Preload all />` durante o idle, antes de o usuário chegar à cena 2; todos os materiais criados na montagem (visibilidade por `visible`/opacidade, nunca montar no meio do scroll) | Pré-aquecimento renderizando 1 frame fora da tela com todos os objetos visíveis |
| R3 | **GLB pesado** atrasa a cena 2 | Média | Média | Meshopt + KTX2, ≤8k tris por ingrediente, carregamento só depois do LCP e prioridade por cena (cena 1 primeiro) | Trocar o GLB pela foto recortada 2.5D do mesmo ingrediente (mesmo slot na cena) |
| R4 | **Peculiaridades do iOS Safari**: barra de endereço mudando `vh`, permissão do giroscópio, limite de memória do WebGL, KTX2 | Alta | Média | Usar `svh`/`lvh` no sticky; `ScrollTrigger.config({ ignoreMobileResize: true })`; giroscópio só com toque explícito; transcoder Basis testado; texturas ≤1024 | Desligar o giroscópio no iOS e usar só o arrasto; se o KTX2 falhar, carregar o fallback em WebP |
| R5 | **Sequestro do scroll e acessibilidade** (pin longo cansa, leitor de tela se perde) | Média | Alta | O scroll é nativo no toque; o pin é sticky CSS; "Ver cardápio" sempre visível e com link para pular a história ("Pular para o cardápio"); o texto das cenas está no DOM em ordem lógica; o canvas tem `aria-hidden` | Botão "pular animação", que guarda a preferência em `localStorage`; `prefers-reduced-motion` mostra a sequência estática |
| R6 | **Impacto no LCP** | Média | Alta | LCP = `cena-1.avif` com `fetchpriority="high"` e pré-carregada; JS do 3D fora do bundle inicial (`dynamic`, `ssr:false`) e montado depois do idle; fontes com `display: swap` e subset | Na rede lenta (`effectiveType` 2g/3g ou `saveData`) o 3D não é baixado; ficam as imagens |
| R7 | **Licença dos modelos** (CC-BY sem crédito, "CC0" falso no Sketchfab) | Média | Média | Só CC0 conferido na página de origem, com print e URL em `LICENSES.md`; preferir Poly Haven (todo CC0) | Foto recortada própria (sem risco de licença) |
| R8 | **Ingredientes "de plástico"**, pouco apetitosos | Alta | Alta | Fotogrametria (não modelado à mão); roughness variável; subsurface falso (wrap lighting) na abóbora; frango e coxinha **sempre foto**; luz quente na cena 3; teste de comparação lado a lado com foto | **Foto ganha:** troca para camadas 2.5D elemento por elemento, sem mudar o storyboard |
| R9 | **Lenis no toque** (sensação de "sabão", conflito com scroll nativo) | Média | Média | `syncTouch: false`: no celular o Lenis não mexe na inércia | Desligar o Lenis no toque (`isTouch` → não instanciar) |
| R10 | **Memória e perda de contexto WebGL** (abas, iOS em segundo plano) | Média | Média | Ouvir `webglcontextlost`/`restored`; `dispose` de geometria e textura ao desmontar; desmontar o canvas depois da cena 4; texturas totais ≤ 48 MB de GPU no celular | Se o contexto for perdido, mostrar as imagens de fallback na hora e não tentar recriar mais de 1 vez |
| R11 | **Dessincronia entre texto e 3D** em scroll rápido | Média | Baixa | Uma fonte de faixas (`storyRanges.ts`); o 3D lê o progress a cada frame com damp curto (0,15 s) | Diminuir o damp; aceitar o 3D "atrasado" e o texto exato |
| R12 | **CLS** ao trocar imagem por canvas | Baixa | Média | O canvas e a imagem ocupam o mesmo contêiner de tamanho fixo; troca por opacidade | — |
| R13 | **INP** ruim por causa do trabalho no thread principal | Média | Média | Nada de `setState` por frame; carregamento de GLB e transcodificação de KTX2 em worker (padrão do drei); handlers de clique sem trabalho pesado | Pausar o `useFrame` enquanto há interação com o carrinho |
| R14 | **Falta a foto real da coxinha assada** | Alta | Alta | Sessão de foto caseira (ver 05) | Recorte da arte do rótulo marcado "imagem ilustrativa" |

## Orçamento de desempenho

| Item | Desktop | Celular médio | Celular fraco ("leve") |
|---|---|---|---|
| JS do chunk 3D (three + R3F + drei usados + cena, gzip) | ≤ 260 KB | ≤ 260 KB | 0 (não baixa) |
| JS inicial da home (sem 3D, gzip) | ≤ 150 KB | ≤ 150 KB | ≤ 150 KB |
| Assets 3D totais (GLB + texturas + HDRI) | ≤ 1,5 MB | ≤ 0,8 MB | ≤ 1,2 MB (sequência WebP), sob demanda |
| Triângulos visíveis | ≤ 120k | ≤ 50k | — |
| Draw calls por frame | ≤ 60 | ≤ 30 | — |
| Memória de textura na GPU | ≤ 96 MB | ≤ 48 MB | — |
| Partículas (cristais + linhaça + cebolinha + sal) | 800 | 250 | 0 |
| DPR | min(dpr, 2) | min(dpr, 1,5) | — |
| Sombras | 1 sombra de contato (baked/`ContactShadows` com `frames={1}`) | Sombra baked em textura | — |
| Pós-processamento | Bloom leve + DoF só na cena 3 | Nenhum | — |
| Meta de FPS | 60 | ≥ 30 estável (p95 ≥ 28) | — |
| Web Vitals (campo, celular) | LCP < 2,5 s · CLS < 0,1 · INP < 200 ms | idem | idem |

## Detecção do nível do aparelho

**Estratégia:** começar com uma heurística barata e síncrona, refinar com `detect-gpu` de forma assíncrona e **corrigir em tempo real** pelo FPS medido. O nível sai de um hook `useDeviceTier()`, guardado no store e em `sessionStorage`.

1. **Portões imediatos (antes de baixar qualquer 3D):**
   - Sem WebGL2 → **estático**.
   - `prefers-reduced-motion: reduce` → **estático**.
   - `navigator.connection.saveData` ou `effectiveType` em `2g`/`slow-2g`/`3g` → **estático** (com o botão "ver animação" se a pessoa quiser).
   - `deviceMemory ≤ 2` ou `hardwareConcurrency ≤ 4` em toque → **leve**.
2. **`detect-gpu` (~3 KB, consulta benchmarks):** tier 0 → estático; tier 1 → leve; tier 2 → médio; tier 3 → alto. Se a consulta falhar, fica a heurística.
3. **Correção em tempo real:** `PerformanceMonitor` (drei). Se o FPS ficar abaixo do limite por 2 s, cai um degrau (alto → médio → leve). Nunca sobe durante a sessão, para evitar oscilação.

| Nível | Quem | O que recebe |
|---|---|---|
| **Alto** | Desktop com GPU dedicada ou M1+; tier 3 | Cena completa, DPR 2, bloom + DoF, 800 partículas, ingredientes em GLB com texturas de 1024, névoa volumétrica, mouse ativo |
| **Médio** | Celular intermediário (A54, Moto G84, iPhone 11+); tier 2 | Cena completa sem pós-processamento, DPR 1,5, 250 partículas, texturas de 512, 5 ingredientes, vapor simplificado, inclinação/arrasto |
| **Leve** | Celular fraco; tier 1 ou queda pelo monitor | Cena 1 em 3D simples (bandeja + geada, sem partículas); cenas 2 e 3 como sequência de frames 2D presa ao scroll; cena 4 igual |
| **Estático** | Sem WebGL, movimento reduzido, economia de dados, tier 0 | As 3 imagens de cena + o mesmo texto, em fluxo normal **sem pin** (seção com altura natural); grade HTML |

## Teste técnico da cena 1 (Fase 3)

**Objetivo:** antes de construir as cenas 2 a 4, provar que a cena 1 (bandeja + geada + cristais + névoa + interação) roda bem num celular real. **Se não passar, o storyboard muda de nível antes de gastar tempo.**

**Preparação (feita por mim):**
- Deploy de preview na Vercel com a rota `/teste/cena-1`, que tem a cena 1 + 300 vh de scroll falso + um **painel de diagnóstico** ligado por `?debug=1`. O painel mostra o FPS médio e o p5 (pior 5%) dos últimos 10 s, o nível detectado, o DPR, as draw calls, os triângulos, a memória de textura e o tempo até o primeiro frame. Botão "copiar resultado".
- Um link `?tier=medio` / `?tier=leve` força o nível, para comparar.

**O que você faz (cerca de 10 minutos):**
1. Use o seu celular (anote o modelo) **e**, se der, um Android intermediário de alguém (é o pior caso realista). Bateria acima de 30%, fora do modo economia.
2. Abra o link em rede 4G (Wi-Fi desligado), em aba anônima, com `?debug=1`.
3. Anote o **tempo até a imagem aparecer** (sensação: instantâneo, ok ou lento) e o "1º frame 3D" do painel.
4. Fique parado 10 s na primeira tela e anote o FPS.
5. Role devagar até o fim e volte (2 vezes), depois role rápido (2 vezes). Anote o FPS médio e o p5.
6. Teste a inclinação: toque em "ativar movimento" e incline o aparelho.
7. Deixe a aba em segundo plano por 1 minuto e volte: a cena precisa estar lá (sem tela preta).
8. Toque em "copiar resultado" e cole para mim, com o modelo do aparelho e as impressões: o gelo parece gelo? A bandeja parece a de verdade?

**Critérios:**
| Medida | Passa | Atenção (ajustar) | Reprova |
|---|---|---|---|
| FPS médio rolando (celular médio) | ≥ 50 | 30–49 | < 30 |
| FPS p5 (travadas) | ≥ 30 | 20–29 | < 20 |
| Travada ao começar a rolar | nenhuma visível | 1 travada curta | travadas repetidas |
| 1º frame 3D após abrir (4G) | ≤ 3,5 s | 3,5–6 s | > 6 s |
| LCP (imagem da cena 1, pelo PageSpeed Insights/Lighthouse mobile) | < 2,5 s | 2,5–4 s | > 4 s |
| CLS | < 0,1 | — | ≥ 0,1 |
| Voltar do segundo plano | cena intacta | recarrega sozinha | tela preta ou erro |
| Aquecimento após 2 min | morno | quente | quente e FPS caindo |

**Decisão:**
- **Passa:** seguimos com o nível médio como planejado.
- **Atenção:** reduzimos partículas e DPR e repetimos o teste.
- **Reprova no celular médio:** o celular passa a usar o nível **leve** por padrão (cena 1 simples + sequência de frames) e o 3D completo fica no desktop. A estrutura do site não muda.
