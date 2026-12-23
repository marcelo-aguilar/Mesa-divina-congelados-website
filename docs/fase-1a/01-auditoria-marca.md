# 01 · Auditoria da marca (Fase 1A)

Coleta: 23/12/2026. Um agente abriu os dois perfis num Chrome de verdade (Playwright, sem login) e salvou imagens, legendas e bios em `referencias/instagram-*/` (cada pasta tem um `INDEX.md`). Os achados principais (logo, rótulos, template) foram conferidos visualmente.

Caminhos abreviados: `cong/` = `referencias/instagram-mesadivinacongelados/`, `sjc/` = `referencias/instagram-mesadivinasjc/`.

## Limites da coleta

- Sem login, o Instagram mostra só os **12 posts mais recentes** de cada perfil (o principal tem 2.283).
- A foto de perfil (logo) só vem em **150×150 px**, sem fundo transparente. O conteúdo dos destaques exige login; só as capas foram salvas.
- As capas de reels vêm em 360×640 e não houve download de vídeo.
- Nenhum preço apareceu nos posts coletados.

## Tabela de achados

| Item | O que foi observado | Fonte | Status |
|---|---|---|---|
| **Logo — símbolo** | Quadrado dividido: à esquerda uma **impressão digital** em linhas cobre; à direita um **ramo/folha com nervuras** em verde-oliva acinzentado, traço fino | `referencias/LOGO.jpg`, `sjc/perfil.jpg` | Confirmado |
| **Logo — texto** | "MESA / DIVINA" em 2 linhas, maiúsculas, sans geométrica leve, **tracking muito largo**; "MESA" cobre, "DIVINA" cinza-oliva | idem | Confirmado |
| Logo — variações | Perfil principal usa só o símbolo, verde-escuro sobre sálvia, em círculo; logo completo aparece em selo creme de cantos arredondados nos posts e nos rótulos | `cong/perfil.jpg`, `sjc/post-01-DhBUkcvhTtv.jpg` | Confirmado |
| Logo — arquivo | Só há versões de 150 px em JPG. Serve como referência e placeholder pequeno, não para o hero | todos | Confirmado |
| **Paleta do logo** | Cobre **#987452** (escuro #7A5F4A); verde-oliva **#606153**; cinza-oliva **#6E6F65**; fundo #FFFFFF | `referencias/LOGO.jpg` | Confirmado (hex medidos num JPG suavizado; os reais devem ser um pouco mais escuros e saturados) |
| Paleta do template atual | Verde-oliva **#3D4925** (títulos e botão), cobre **#AB6B31** (script e sobretítulo), creme **#F1EDE2** / selo **#F8F2E6** | `sjc/post-01-DhBUkcvhTtv.jpg`, `sjc/post-03-DgvACCaxhY8.jpg` | Confirmado (o template mais recente e coeso) |
| Paleta dos destaques | Família quente separada: vermelho #C92311, coral #FC694F, mostarda #F3BA25, bordô #762114, verde #24482E, creme #F8EDCA | `cong/destaque-*.jpg` | Confirmado, mas **não conversa com o logo** |
| Paleta da loja SJC | Parede terracota (~#BD6F3A) com ilustrações de linha brancas | capas `sjc/post-05…`, `sjc/post-07…` | Inferido (foto em baixa resolução) |
| **Tipografia — logo** | Sans geométrica, peso leve, maiúsculas espaçadas. Fonte exata desconhecida. Equivalente sugerido: Montserrat Light / Josefin Sans Light | `referencias/LOGO.jpg` | Inferido |
| Tipografia — template | Sans geométrica extra-bold nos títulos ("DO FREEZER / AIR FRYER.") + **script cursiva em cobre** ("para a") + sans no corpo. Equivalente sugerido: Montserrat ExtraBold + Allura / Great Vibes | `sjc/post-01-DhBUkcvhTtv.jpg` | Confirmado (estilo); Inferido (nomes) |
| Tipografia — demais posts | Muito variada (estilo Canva): serifada condensada, script pincel, sans condensada pesada | `cong/post-07…`, `cong/post-08…` | Confirmado |
| Tipografia — rótulos | Sans condensada bold ("COXINHA LOWCARB") + script ("de Frango") em faixa verde | `sjc/post-11-DgH_rM8leqf-1.jpg` | Confirmado |
| **Embalagem — salgados** | Bandeja plástica retangular com tampa, rótulo creme colado: logo, selo verde "2,5 g de carbo por porção", ícones Sem glúten / Sem lactose / Alto em proteína, tabela nutricional, "Feito com ingredientes de verdade", modo de preparo (air fryer 180 °C 15 min; forno 200 °C 20 min), lote e validade carimbados, "mantenha congelado a −18 °C" | `sjc/post-11-DgH_rM8leqf-1.jpg` | Confirmado |
| Embalagem — pastel | Bandeja branca com filme, rótulo "Pastel Integral de Brócolis com Queijo", 6 un, 430 g, "Assado e congelado", selos "Fonte de fibras", "Fitness escolha inteligente", "Prático, pronto em minutos" | `sjc/post-01-DhBUkcvhTtv.jpg` | Confirmado |
| Embalagem — marmitas | Potes retangulares transparentes | `cong/post-01-DEfCx91qVNV.jpg` | Confirmado (baixa resolução) |
| **Gelo real na embalagem** | A bandeja da coxinha aparece **coberta de geada** saída do freezer | `sjc/post-11-DgH_rM8leqf-1.jpg` | Confirmado. Referência direta para a cena 1 |
| Estilo das fotos | Três tipos: (1) fotos reais de celular, produto na mão ou no freezer, luz ambiente; (2) receitas na mesa externa com jogo americano terracota e madeira; (3) artes em template com texto sobre a foto | vários | Confirmado |
| Fotos com IA | O Instagram marca o carrossel do bolinho de banana como "Conteúdo de IA"; outros posts parecem gerados (luz uniforme, objetos perfeitos demais) | `cong/screenshots/post-05-DgDuS0BCc_d.jpg`; `cong/post-07…`, `cong/post-03…` | Confirmado (o marcado); Inferido (os demais). **Não usar no site** |
| **Produtos vistos** | Coxinha Lowcarb de Frango e de Queijo · Pastel Integral de Brócolis com Queijo · Pastel de mandioca (carne, frango, palmito) · Hamburguinho Integral · Brownie de Tâmara · Trufa de whey · Pão Caseiro Sem Glúten · Marmitas (ex.: carne desfiada com purê, arroz e farofa) | `sjc/post-01, 04, 06, 08, 09, 11`; `cong/post-01, 08, 11` | Confirmado |
| Outros produtos citados | Quiches, tortas, bolos, brownies, pizzas proteicas | legenda de `sjc/post-02` (influenciadora) | Confirmado (citação) |
| Categorias (destaques) | Caldos, Almoço Saudável, Doces fit, Congelados, Encomendas | `cong/destaque-*.jpg` | Confirmado |
| **Tom de voz** | Próximo, afetivo, exclamações e emojis; mistura venda direta com bem-estar. Ex.: "Porque comer bem não precisa ser sem graça!", "Nossa coxinha lowcarb é a salvação da dieta ❤️", "Do freezer para a air fryer." | `cong/post-08`, `sjc/post-07`, `sjc/post-01` | Confirmado |
| Tom — inconsistência | Alguns posts recentes usam português de Portugal ("teu", "connosco") | legendas recentes | Confirmado; Inferido que sejam textos gerados por ferramenta |
| **Diferenciais citados** | "Sem glúten • Sem leite • Sem açúcar"; "ingredientes de verdade"; "assado, não frito"; "feito à mão"; "sem conservante"; "do freezer para a air fryer, sem descongelar" | bio SJC, rótulos, legendas | Confirmado |
| ⚠ Diferencial × rótulo | O **Pastel Integral de Brócolis** declara farinha integral, queijo muçarela e açúcar mascavo, e "**Contém glúten, leite e soja**" | `sjc/post-01-DhBUkcvhTtv.jpg` (conferido) | Confirmado: **contradiz "vale para todos"** |
| Loja SJC | Rua Bambuí, 464, Jardim Satélite, São José dos Campos. Freezers de autoatendimento, faz entregas e vende para retirar | `sjc/post-01`, `sjc/post-03`, `sjc/post-05` | Confirmado |
| Pedido hoje | WhatsApp; "cardápio atualizado diariamente pelo WhatsApp e stories"; "na loja e por encomenda" | `cong/post-01`, `sjc/post-08` | Confirmado |
| ⚠ Segunda loja | **Caraguatatuba não aparece** em nenhum texto coletado. Um post de 15/10/2026 diz "Venha conhecer nosso **container saudável em Guaratinguetá**!" | `cong/post-07-Deg01TmRNHX` | Confirmado o texto; a cidade precisa ser checada |
| ⚠ Outra marca | O perfil principal leva ao site **nutrisetti.com.br** e cita "Nutri Setti" em legendas de 2025 | bio e `cong/post-02` | Confirmado; relação com a Mesa Divina: Não identificado |
| Dona | Patricia Medeiros Sette (@patysette, verificado) aparece em reels e coassina posts | grade dos dois perfis | Confirmado (e confirmado pelo usuário) |

## Propostas para a direção (Fase 1B)

| Item | Proposta | Status |
|---|---|---|
| Paleta-base | Creme **#F4EFE4** (fundo) · verde-oliva **#3D4925** (primária) · cobre **#A86B36** (acento) · sálvia **#ADC29B** (apoio) · cinza-oliva **#6E6F65** (texto secundário). Sai do logo e do template SJC; contraste AA a validar | Proposta |
| Tipografia | Sans geométrica (títulos pesados, corpo regular) + script elegante só em palavras de destaque, como no template SJC. Fontes Google a escolher na 1B | Proposta |
| Logo | Usar o arquivo existente sem redesenhar. Para telas grandes, **vetorizar fielmente** (traçado do original, sem mudar forma nem cor) ou pedir o vetor aos donos | Proposta — precisa do seu ok |
| Cena 1 | A bandeja real com geada e rótulo creme vira o modelo da embalagem 3D | Proposta |
| Fotos | Usar só fotos reais de produto (lista abaixo); nada marcado ou com cara de IA | Proposta |
| Ícones de categoria | Redesenhar os ícones dos destaques em oliva/cobre, mantendo a ideia | Proposta |

### Imagens recomendadas como referência ou placeholder
1. `sjc/post-11-DgH_rM8leqf-1.jpg` e `-2.jpg`: coxinhas com rótulo e geada (3213 px), a melhor foto real.
2. `sjc/post-01-DhBUkcvhTtv.jpg`: pastel com o template da marca, referência de layout e cor.
3. `sjc/post-04-DgsqZoBNeOn.jpg`: brownie de tâmara.
4. `sjc/post-06-DgfE8w2xZ5i.jpg`: trufa de whey.
5. `sjc/post-08-DgLdld5NsQx.jpg` e `cong/post-08-DefE31nCUMT.jpg`: hamburguinho.
6. `cong/post-01-DEfCx91qVNV.jpg`: marmitas (baixa resolução).
7. `sjc/post-03-DgvACCaxhY8.jpg`: card "venha conhecer", referência para "Nossas lojas".
8. Capas `sjc/post-05…` e `sjc/post-07…`: textura da loja (parede terracota com ilustrações de linha).

**Evitar:** `cong/post-05…`/`sjc/post-12…` (marcados como IA), `cong/post-07…`, `cong/post-03…` e os carrosséis de receita da conta pessoal da dona.

## Direitos de imagem
As fotos são da marca e de terceiros (colaborações). Ficam só no computador local (fora do git, porque o repositório é público). No protótipo, mostrar só fotos da própria Mesa Divina e com o aviso de "imagens ilustrativas".
