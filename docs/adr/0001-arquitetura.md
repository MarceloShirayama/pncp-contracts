# ADR-0001: Arquitetura do pncp-contracts

- Status: aceita
- Data: 2026-07-14

## Contexto

Aplicativo pessoal para baixar contratos do PNCP (Portal Nacional de Contratações Públicas), persistir em SQLite e exportar para xlsx. Backend Node + TypeScript com frontend React local. Time de 1 desenvolvedor. Domínio de baixa complexidade (CRUD + exportação).

## Decisão

Usaremos Clean Architecture com 4 camadas no backend:

```
backend/
  src/
    domain/       — entidades, value objects, interfaces de repositório
    application/  — casos de uso (use cases)
    infrastructure/ — implementações concretas (Prisma, HTTP client PNCP, Excel export)
    presentation/ — controllers (API REST para o frontend)
```

Frontend em React + Vite separado em `frontend/`.

## Alternativas consideradas

- **Monolito em camadas (Controller → Service → Repository):** mais simples, mas regras de negócio tenderiam a vazar para services com o crescimento.
- **Monolito modular:** arquitetura válida, mas sem contexto de domínio que justifique módulos independentes ainda.

## Consequências

- Separação clara entre regras de negócio (domain/application) e infraestrutura (banco, API externa).
- Testabilidade: domain e application podem ser testados sem infraestrutura real.
- Mais arquivos de mapeamento entre camadas (domain → DTO, DTO → Prisma).
- Overhead aceitável para projeto pessoal — a estrutura prepara para crescimento sem retrabalho.
