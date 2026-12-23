# 02 · Referências de design (Fase 1A)

> **Como foi feita a pesquisa (leia antes):** usei busca na web e leitura automática das páginas. Essa ferramenta converte o HTML em texto, então **não vejo animações, WebGL, layout visual nem o comportamento no celular**. Para cada site separei o que li de fato (página do prêmio ou HTML do site ao vivo) do que vem só da descrição do prêmio. Nada aqui foi testado em um navegador real. Antes da fase 1B, vale você abrir os 5 links no seu celular por uns 2 minutos cada.
>
> O **GSAP Showcase** (gsap.com/showcase) que consegui ler não traz nenhum site de comida nem e-commerce: lista estúdios e projetos como Obys, OFF+BRAND, Sony Walkman e OTTO. Por isso as referências vêm da categoria **Food & Drink do Awwwards**. O FWA não foi consultado.

---

## 1. Agrumea Farm: geleias e conservas sicilianas
- **URL:** https://www.agrumeafarm.it/en
- **Reconhecimento:** Awwwards Site of the Day (05/11/2026), Developer Award e Product Honors (out/2026). Página: https://www.awwwards.com/sites/agrumea-farm
- **O que consegui abrir:** a página do Awwwards (tecnologias, notas, elementos destacados) e o HTML do site ao vivo. Não vi a cena 3D nem a animação.
- **Stack declarada:** Three.js, Nuxt.js, GSAP e Lenis. É quase a mesma stack planejada para a Mesa Divina.
- **Primeira tela, hierarquia e tipografia:** o H1 é descritivo e serve para SEO ("Agrumea Farm: Sicilian artisan marmalades, spreads and preserves"), seguido de "Scroll to discover", um texto em círculo e um slider de imagem de fundo. Há preloader com contador em "0%". Paleta destacada no Awwwards: bordô #762530 e laranja #E94E1B. Fontes não identificadas.
- **Scroll e transições:** o Awwwards destaca o "Hero (scroll)", o carregamento e o hover (Animations/Transitions 8,2). Comportamento real não verificado.
- **Foto e 3D:** os produtos aparecem como **fotos WebP reais**, 10 produtos com página própria. O 3D é atmosfera; o catálogo usa foto.
- **Celular e compra:** responsivo 7,2, a nota mais baixa do Dev Award. A compra **sai do site**: "Shop" fica dentro do submenu "Experience" e aponta para outro domínio. Sem preço nem carrinho na home.
- **Aproveitar:** H1 real em HTML por cima da cena 3D (WebGL decorativo, texto acessível) e fotos reais nos cards. Entra na **cena 1 (hero)** e na **transição cena 4 → cardápio**.
- **Evitar:** loja escondida em submenu, falta de preço, preloader com porcentagem.

## 2. More Nutrition: "You Deserve More" (Iced Matcha Latte)
- **URL:** https://more-nutrition.webflow.io/
- **Reconhecimento:** Awwwards Site of the Day (03/11/2025), categorias E-Commerce, Food & Drink e 3D. Páginas: https://www.awwwards.com/sites/more-nutrition e https://www.awwwards.com/more-nutrition-you-deserve-more.html (artigo do estúdio)
- **O que consegui abrir:** página do prêmio, artigo técnico do estúdio (FUTURE THREE®) e HTML do site ao vivo.
- **Primeira tela:** H1 "Matcha meets Protein", uma linha de benefício, **dois CTAs logo de cara** ("Shop all", "Buy now") e **três números grandes** (20 g de proteína, 95% menos açúcar, 85 mg de cafeína). Paleta: verde #90b96d e #335c30. A referência mais próxima do universo "fitness".
- **Scroll e transições (segundo o artigo):** o 3D do produto **não é WebGL em tempo real**: é uma **sequência de frames renderizados, presa ao scroll com GSAP e desenhada em `<canvas>`** (trocar o `src` de imagens travava em scroll rápido). Também usaram Lenis, Swiper e loader. Há "3D Product Animation" com **versão própria para celular** e uma "Mobile Intro Animation".
- **Foto e 3D:** 3D em um trecho só; o resto é foto, ícones e tabela comparativa.
- **Celular e compra:** responsivo 8,0, a maior nota do Dev Award. "Buy now" se repete; bloco de confiança no fim (pagamento, "3-5 days delivery", frete grátis). **Sem preço e sem carrinho**: tudo leva à loja oficial. Experiência real no celular não verificada.
- **Aproveitar:**
  - **Plano B do 3D:** sequência de frames em canvas presa ao scroll, para aparelhos fracos ou sem WebGL, na **cena 2 (gelo rachando)** e na **cena 3 (montagem do prato)**.
  - Animação separada para o celular.
  - Números nutricionais grandes no **card e na página do produto**.
  - Bloco de confiança (entrega, pagamento) antes do **carrinho**.
- **Evitar:** compra em outro site; CTA sem preço.

## 3. Theobroma Chocolat: e-commerce de chocolate
- **URL:** https://theobromachocolat.com/
- **Reconhecimento:** Awwwards Honorable Mention (16/10/2026), E-Commerce e Food & Drink. Página: https://www.awwwards.com/sites/theobroma
- **O que consegui abrir:** página do prêmio e HTML do site ao vivo (loja Shopify real).
- **Stack:** Shopify, GSAP, Barba.js (transições entre páginas).
- **Primeira tela:** banner escuro com produto em destaque e botão "Discover". Taglines curtas em caixa alta e bem-humoradas. Paleta creme #FFF4E3 e marrom #2F1B12.
- **Scroll e transições:** Awwwards destaca animação de scroll, hover e vídeo no hero. Pelo HTML, faixa de slogans em loop. Transições não vistas.
- **Foto e 3D:** sem 3D. Packshots recortados + fotos de ingrediente e origem.
- **Celular e compra (pelo HTML):** o melhor caminho de compra entre as referências.
  - "Shop" abre menu com miniaturas por categoria.
  - **Carrinho no cabeçalho, abre em gaveta lateral.**
  - Na home, os cards mostram **preço, seletor − / + e "Add to Cart" direto no card**.
  - Depoimentos e newsletter com cupom.

  Usabilidade no celular não verificada.
- **Aproveitar:** preço e quantidade no **card do cardápio**; **gaveta lateral** do carrinho; atalho por categoria com foto nos **filtros**; transição suave entre páginas.
- **Evitar:** home longa com blocos institucionais antes dos produtos. Na Mesa Divina, o cardápio vem logo depois da história 3D.

## 4. Santioni Spirits: "The Notturno Experience"
- **URL:** https://santionispirits.com/
- **Reconhecimento:** Awwwards Site of the Day (05/10/2026), Site of the Month (out/2026) e Developer Award; feito pela Active Theory. Página: https://www.awwwards.com/sites/santioni-spirits
- **O que consegui abrir:** **só a página do Awwwards**. No site ao vivo li apenas o título, porque o conteúdo é renderizado em WebGL. Isso já mostra um risco real: site 100% WebGL fica invisível para robôs e leitores de tela.
- **Primeira tela, scroll e transições:** não verificado. O Awwwards descreve jornada em estilo HQ e destaca "Pouring Beverage" (interação com o mouse), "Story Transition", "Vortex", "Flavor Selection" e "Notturno Collection". Animações 9,4.
- **Foto e 3D:** 3D e ilustração dominam. **Acessibilidade 6,6**, a menor nota entre as referências.
- **Celular e compra:** responsivo 8,2. Caminho de compra não verificado.
- **Aproveitar:** **referência de nível** para fluidos e partículas da **cena 3** (vapor, molho, ingredientes se encaixando com peso). "Escolha de sabor" como interação que já leva ao produto.
- **Evitar:** conteúdo e produtos presos no canvas. Na Mesa Divina, texto, preço e botão ficam sempre em HTML.

## 5. Thunderbuns: rede de smashburger
- **URL:** https://thunder-buns.com/
- **Reconhecimento:** Awwwards Honorable Mention (12/11/2026), Food & Drink, Scrolling, 3D, Microinteractions. Página: https://www.awwwards.com/sites/thunderbuns
- **O que consegui abrir:** página do prêmio e HTML do site ao vivo.
- **Stack:** Astro, GSAP, Sanity.
- **Primeira tela:** vídeo em loop, H1 curto com atitude e **um CTA só, "Order now"**. Paleta verde-escuro #12220f e lima #cfea3d.
- **Scroll e transições:** loader animado, mapa de unidades e um objeto 3D pontual no scroll (não uma cena inteira). Não visto.
- **Foto e 3D:** foto e vídeo dominam; 3D num único elemento de marca.
- **Celular e compra:** "Order now" se repete; cardápio com 4 burgers **sem preço**; pedido vai para app externo. Celular não verificado.
- **Aproveitar:** CTA único e repetido; título do cardápio em linguagem de mesa; 3D com moderação (reaproveitar a embalagem da cena 1 como selo pequeno no rodapé).
- **Evitar:** cardápio sem preço.

---

## Síntese

### Princípios para adotar
1. **Texto, preço e botões sempre em HTML**, nunca dentro do canvas. O WebGL é uma camada visual que pode falhar sem quebrar a loja.
2. **Plano B em sequência de frames presa ao scroll** (canvas + GSAP) para celular fraco, sem WebGL ou movimento reduzido. A história continua com custo menor.
3. **Animação própria para o celular:** menos partículas, câmera mais fechada, cena mais curta.
4. **CTA na primeira tela:** H1 com a promessa, "Ver cardápio" e 2–3 números (proteína, kcal, minutos de preparo) antes de qualquer animação longa.
5. **Card que já vende:** foto real, preço em R$, dado nutricional, − / + e "Adicionar", com carrinho em gaveta.
6. **Comida de verdade em foto; 3D para a transformação.**
7. **Paleta curta** (2–3 cores), a definir depois da auditoria visual.
8. **Bloco de confiança perto do carrinho** (entrega, pagamento, conservação), com valores provisórios do arquivo de configuração.

### Anti-padrões para evitar
1. Scroll-jacking longo antes do cardápio; "Cardápio" e carrinho fixos no cabeçalho.
2. Preloader de tela cheia com porcentagem; primeira tela em HTML com poster estático e 3D carregado depois.
3. Conteúdo e produtos só no WebGL.
4. Vitrine sem preço ou com compra em site externo.
5. Loja escondida em submenu ou atrás de telas institucionais.

*Só inspiração: nenhum layout, texto ou asset dessas marcas será copiado.*
