# Mesa Divina Congelados — loja online 3D (protótipo)

Protótipo navegável da loja online da Mesa Divina Congelados, para apresentação aos donos.
**Dados ilustrativos**: produtos, preços, frete e prazos não foram confirmados pela empresa.

- Decisões, suposições e pendências: [`docs/DECISOES.md`](docs/DECISOES.md)
- Descoberta e direção: [`docs/fase-1a/`](docs/fase-1a/), [`docs/fase-1b/`](docs/fase-1b/)
- Regras comerciais provisórias: [`config/loja.ts`](config/loja.ts)

## Rodar

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
```

## Verificar

```bash
npm run lint
npm run typecheck    # gera os tipos de rota do Next e roda tsc
npm run test         # Vitest (regras de negócio)
npm run build
npm run verificar    # tudo acima em sequência
```

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `app/` | Rotas (App Router) |
| `components/ui/` | Primitivos do shadcn/ui |
| `components/site/` | Cabeçalho, rodapé, logo, avisos |
| `components/three/` | Cena 3D (Fase 3) |
| `features/` | Partes da loja com interação (catálogo, carrinho, checkout) |
| `lib/` | Regras puras e camada de dados (`lib/dados`) |
| `data/` | Mocks (só a camada de dados importa) |
| `config/` | Configuração comercial provisória |
| `tests/` | Vitest (`unit/`) e Playwright (`e2e/`) |
