# 05 · Storyboard 3D: "do congelado à mesa" (Fase 1B)

Documento de planejamento, sem código. Vale para a **home** do protótipo. Todo texto, preço e botão fica em **HTML por cima do canvas**, nunca dentro dele.

## Visão geral

### Produto herói: Coxinha Lowcarb de Frango
**Decisão:** a história usa a **bandeja da Coxinha Lowcarb de Frango** (`sjc/post-11-DgH_rM8leqf-1.jpg`).

**Por quê:**
- É o único produto com **foto real coberta de geada**, então a cena 1 tem referência fiel.
- A bandeja é simples de modelar por código. Um pote de marmita transparente mostraria comida congelada por dentro, o que é pouco apetitoso.
- O rótulo traz os **ingredientes reais** (frango, abóbora, linhaça, cebola, cebolinha, alho, sal), e a cena 2 não precisa inventar nada.
- É o carro-chefe do Instagram, e a versão "assada, sem glúten" é o contraste que a marca quer mostrar. A marmita aparece como foto no catálogo (cena 4).

**Dependência (pendência nova):** não há foto real da coxinha **assada**. As fotos do rótulo parecem ilustração gerada. A solução é fotografar no celular uma bandeja já assada (uma coxinha inteira e uma aberta), sobre prato de cerâmica, com fundo creme e luz de janela, além da abóbora e da cebolinha. Leva uns 30 minutos e define o apetite da cena 3. Até lá, usar o recorte do rótulo com o aviso "imagem ilustrativa".

### Comprimento do scroll
| | Desktop | Celular |
|---|---|---|
| Seção fixa (pin) da cena | **500 vh** | **380 vh** (menos tempo preso, o polegar cansa) |
| Cena 4 → catálogo | Sai do pin; a grade continua no fluxo normal | Igual |

### Linha do tempo (progress 0 → 1 do ScrollTrigger com scrub)
```
progress 0.00      0.18  0.26        0.48  0.56          0.78  0.86        1.00
         |--CENA 1--|~T1~|---CENA 2---|~T2~|----CENA 3----|~T3~|--CENA 4---|
desktop  0vh       90   130         240   280           390   430        500
celular  0vh       68    99         182   213           296   327        380
         congelado  racha ingredientes junta  prato+vapor  recua catálogo
```
T1 a T3 são transições que se sobrepõem às cenas (crossfade de estado, sem corte). Tudo é **reversível**: o estado de cada objeto é uma função pura do `progress`, nunca de um evento disparado uma única vez.

---

## Cena 1 · O congelado (0,00–0,18 · 0–90 vh desktop)

- **Estado inicial:** bandeja inclinada (rotX −18°, rotY 12°) sobre creme #F4EFE4, com vinheta oliva nas bordas. Geada na tampa, gotas de condensação no filme, cristais flutuando e névoa fria rasteira. Luz key fria (6500 K) de cima à esquerda e contraluz cobre #A86B36.
- **Estado final:** bandeja mais frontal (rotX −8°) e 10% maior. A geada recua do rótulo e surge a primeira fissura.
- **Entram:** cristais (instâncias) e névoa (sprite com shader de ruído). **Saem:** nada.
- **Câmera:** pos (0, 0.35, 4.2), FOV 32° (desktop), dolly in até z 3.6, que anuncia "algo vai acontecer".
- **Transição (T1, 0,18–0,26):** as fissuras se espalham (máscara de rachadura animada por limiar), a geada vira gotas que escorrem e a tampa levanta 15°.
- **Texto (HTML, coluna esquerda, centralizado na vertical; no celular fica no rodapé):**
  - Sobretítulo (cobre, script): *do freezer*
  - H1: **Comida de verdade, pronta quando você precisar.**
  - Linha: Congelados artesanais com opções sem glúten, sem leite e sem açúcar. São José dos Campos e Guaratinguetá.
  - Botões: **[Ver cardápio]** (primário oliva, âncora para o catálogo) e **[Monte seu kit]** (secundário). Também aparecem no header fixo desde o primeiro pixel.
  - Dica de scroll no rodapé: "role para descongelar" com uma seta que respira. Some quando o progress passa de 0,03.
- **Interação:** no desktop, a bandeja segue o mouse em até ±6° (lerp 0,08) e a luz key acompanha 20%, fazendo o brilho correr pelo gelo, o que mostra que a geada é material e não foto. No celular, `deviceorientation` (no iOS só depois de tocar em "ativar movimento") ou arrasto horizontal de ±4°, sem bloquear o scroll vertical.
- **Celular:** FOV 40°, bandeja em 70% da largura no terço superior e texto embaixo. 120 cristais em vez de 400. A névoa vira um sprite com UV animado.
- **Fallback:** `cena-1.avif`, render estático (ou foto real recortada) com o mesmo texto. **É o LCP da home em todos os casos.**

## Cena 2 · Os ingredientes (0,26–0,48 · 130–240 vh)

- **Estado inicial:** tampa aberta, geada virada em gotas, ingredientes subindo de dentro da bandeja.
- **Estado final:** 7 elementos em órbita lenta, escalonados em profundidade (z de −1,5 a +1). A bandeja sai do quadro por baixo.
- **Elementos (técnica por elemento):**
  | Ingrediente | Técnica | Motivo |
  |---|---|---|
  | Abóbora (fatia) | **GLB fotogramétrico** | O laranja carrega a cena e o volume aparece ao girar |
  | Alho | **GLB fotogramétrico** | A forma é reconhecível e há bons modelos CC0 |
  | Cebola (meia) | **GLB** | O corte mostra os anéis |
  | Frango desfiado | **Foto recortada 2.5D** (2 a 3 planos) | Fibra em 3D fica plástica; em foto fica suculenta |
  | Cebolinha | **Instâncias por código** (60 desktop / 25 celular) | Barata e viva em movimento |
  | Linhaça + sal | **Partículas por código** (300 / 100) | Grão funciona melhor como partícula |
- **Câmera:** órbita de 25° para a direita, de (0, 0.35, 3.6) para (0.9, 0.6, 3.2). FOV de 32° para 36°.
- **Transição (T2, 0,48–0,56):** os ingredientes convergem em espiral (atraso escalonado) e somem num sopro de vapor onde o prato vai surgir.
- **Texto (HTML, direita no desktop e rodapé no celular; SplitText revela cada palavra junto com o ingrediente):**
  - Sobretítulo: *o que tem dentro*
  - H2: **Frango, abóbora, linhaça, cebola, cebolinha, alho e sal.**
  - Linha: Só isso. Ingredientes que você reconhece.
  - No desktop, etiquetas `<span>` presas a pontos 3D projetados (no máximo 3 ao mesmo tempo).
- **Interação:** no desktop, o mouse afasta de leve os ingredientes próximos. No celular, nenhuma.
- **Celular:** 5 elementos (sem cebola), órbita vertical mais fechada, texturas de 512 px.
- **Fallback:** `cena-2.avif`, a composição dos ingredientes em camadas recortadas.

## Cena 3 · O prato (0,56–0,78 · 280–390 vh)

- **Estado inicial:** o vapor se dissipa e revela um prato de cerâmica bege salpicada com 3 coxinhas assadas, uma aberta mostrando o recheio de frango.
- **Estado final:** a câmera fica próxima e a 3/4 do prato, com vapor subindo em fitas, cebolinha caindo como finalização e um pouco de profundidade de campo no fundo.
- **Técnica:** prato **3D por código** (Lathe, textura salpicada, sombra de contato). **Coxinhas em foto recortada, em 3 planos 2.5D** com normal map leve. Vapor em shader. Motivo: a foto real é mais apetitosa do que qualquer coxinha 3D possível nesse orçamento, e com a câmera girando só ±15° a paralaxe esconde que os planos são planos.
- **Câmera:** dolly in com tilt para baixo, de (0.9, 0.6, 3.2) para (0.3, 1.1, 2.0), olhando para (0, 0, 0). FOV 36° → 30° para comprimir o fundo, como uma lente tele de foto de comida.
- **Transição (T3, 0,78–0,86):** a câmera recua e sobe até ficar de cima, o prato encolhe e vira o "card" do primeiro produto, e o fundo clareia para o creme da grade.
- **Texto (HTML, esquerda):**
  - Sobretítulo: *para a mesa*
  - H2: **Do freezer para a air fryer, sem descongelar.**
  - Linha: 180 °C por 15 minutos. Assada, não frita.
  - Botão contextual: **[Coxinha Lowcarb de Frango · R$ XX,XX · Adicionar]** (preço provisório vindo do config, com selo "provisório").
- **Interação:** o mouse (ou a inclinação do aparelho, se permitida) inclina o prato ±5° e revela a paralaxe.
- **Celular:** sem profundidade de campo, vapor com 2 fitas em vez de 4 e câmera final quase de cima (funciona melhor em retrato).
- **Fallback:** `cena-3.avif`, a foto real do prato composta com vapor estático.

## Cena 4 · A escolha (0,86–1,00 · 430–500 vh)

- **Estado inicial:** o prato, visto de cima, já está no tamanho e na posição do **primeiro card** da grade.
- **Estado final:** o canvas fica transparente e para de renderizar. A grade **HTML** de destaques (4 cards: Coxinha, Marmita de carne desfiada com purê, Pastel de mandioca e Brownie de tâmara) está completa, e o pin solta.
- **Técnica:** **FLIP** do 3D para o HTML. O prato é projetado sobre o retângulo do 1º card (`getBoundingClientRect`) e cruza com a foto do card (crossfade de 0,1). Os outros 3 cards deslizam saindo da posição do prato, com stagger, sem fade-up genérico.
- **Câmera:** de cima, ortográfica simulada com FOV 20° e z alto para "achatar", de modo que o 3D vire imagem plana.
- **Texto (HTML):**
  - H2: **Escolha o seu. A gente entrega em São José dos Campos e Guaratinguetá.**
  - Chips de filtro: Sem glúten · Sem lactose · Sem açúcar (levam ao cardápio já filtrado).
  - Botões: **[Ver cardápio completo]** e **[Monte seu kit]**.
- **Interação:** hover nos cards em HTML/CSS normal. No canvas não há nada.
- **Celular:** grade 2×2 e mesmo FLIP. O canvas é **desmontado** (não só pausado) quando a seção sai da tela, para liberar memória.
- **Fallback:** a própria grade HTML, que é igual em todas as versões.

---

## Como o 3D se liga ao HTML

1. **Estrutura:** `<section id="historia">` com altura de 500 vh (380 vh no celular) e um wrapper `sticky top-0 h-svh` com o `<Canvas>` atrás e o overlay HTML na frente. O pin é feito por **CSS sticky**, sem pin-spacer, o que evita CLS.
2. **ScrollTrigger** (`start: top top`, `end: bottom bottom`, `scrub: 0.6` no desktop e `true` no celular) grava o `progress` num **store Zustand transitório** (`useStory.setState({ p })`), sem re-renderizar o React.
3. **`useFrame`** lê `useStory.getState().p`, aplica damp e calcula a cena com funções puras por faixa (`scene1(p)`…, `smoothstep`). Por isso é reversível.
4. **Overlay:** timelines GSAP próprias (SplitText nos títulos) no mesmo trigger. `storyRanges.ts` é a **única fonte** das faixas, usada pelo 3D e pelo HTML.
5. **Um RAF só:** `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)` e `lenis.on('scroll', ScrollTrigger.update)`. O Canvas usa `frameloop="demand"`, e o ticker chama `invalidate()` enquanto a seção está visível.
6. **Toque:** Lenis com `syncTouch: false`, ou seja, **scroll nativo no celular**. No desktop, `lerp 0.1`.
7. **Fora da tela:** um IntersectionObserver para o `invalidate`. Depois da cena 4 o `<Canvas>` é desmontado e os recursos liberados.
8. **Carregamento:** `dynamic(..., { ssr: false })`, montado depois do LCP (idle + `cena-1.avif` decodificada). A imagem ocupa o mesmo lugar e cruza com o primeiro frame.

---

## Lista de assets

| Asset | Tipo | Fonte | Orçamento | Compressão |
|---|---|---|---|---|
| Bandeja (corpo, borda ondulada, filme) | Código (RoundedBox + perfil extrudado) | Própria | ~0 KB | — |
| Rótulo da coxinha | Textura | Arte redesenhada a partir do rótulo real (logo vetor + tipografia) | 90 KB | KTX2 (UASTC) 1024×1536; celular 512 |
| Geada + máscara de rachadura | Textura procedural (ruído no shader) + 1 mapa de rachadura | Própria | 60 KB | KTX2 (ETC1S) 1024² |
| Condensação (gotas) | Normal map | Própria ou ambientCG "Water drops" (CC0, a verificar licença) | 70 KB | KTX2 |
| Cristais de gelo, linhaça, sal, cebolinha | Código (InstancedMesh) | Própria | ~0 KB | — |
| Névoa e vapor | Shader + 1 textura de ruído | Própria | 20 KB | WebP 256² |
| Abóbora (fatia) | GLB | Poly Haven ou Sketchfab CC0 "pumpkin slice", fotogrametria (a verificar licença) | 250 KB | Meshopt + KTX2, ≤8k tris |
| Alho | GLB | Poly Haven "garlic" ou Sketchfab CC0 (a verificar licença) | 180 KB | Meshopt + KTX2, ≤5k tris |
| Cebola meia | GLB | Sketchfab CC0 / Quaternius (a verificar licença) | 180 KB | Meshopt + KTX2, ≤5k tris |
| Frango desfiado | Foto recortada (2 a 3 camadas) | Sessão própria | 3 × 60 KB | WebP com alfa, 1024 px |
| Coxinhas assadas | Foto recortada (3 camadas) + normal leve | Sessão própria (pendência) | 3 × 80 KB | WebP com alfa (ou AVIF) |
| Prato de cerâmica | Código (Lathe) + textura salpicada | Própria / ambientCG (a verificar licença) | 60 KB | KTX2 |
| HDRI de estúdio | Ambiente | Poly Haven "studio_small" 1k (CC0, a verificar) | 120 KB | .hdr → PMREM; ou RoomEnvironment do three (0 KB) no celular |
| Imagens de fallback cena-1 a cena-3 | Imagem | Render do próprio canvas + foto | 3 × 110 KB | AVIF + WebP, `srcset` 640/1280/1920 |
| Kenney Food Kit | **Rejeitado** | CC0, mas visual low-poly de brinquedo | — | — |

**Total 3D (desktop):** cerca de 1,4 MB de assets mais o chunk JS. Para o celular há versões de 512 px e sem cebola, cerca de 0,8 MB. As licenças de todo GLB e de toda textura de terceiros vão para `public/models/LICENSES.md` antes do uso.
