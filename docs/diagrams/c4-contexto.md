# Diagrama de Contexto (C4 Nível 1)

```mermaid
C4Context
  title "Diagrama de Contexto — pncp-contracts"

  Person(usuario, "Usuário", "Operador que gerencia as contratações")

  System(frontend, "pncp-contracts", "Interface React com abas de importação, consulta, verificação e exportação")

  System(api, "API Local", "Backend Fastify com Clean Architecture — orquestra importação, consulta e exportação")

  System_Ext(pncp, "PNCP Consulta API", "API pública do Portal Nacional de Contratações Públicas")

  System_Ext(db, "SQLite", "Banco local com as tabelas orgaos, unidade_orgaos, contratos e itens")

  Rel(usuario, frontend, "Acessa via navegador", "HTTP 5173")
  Rel(frontend, api, "Requisições REST", "HTTP 3001")
  Rel(api, pncp, "Consulta contratações, itens e resultados", "HTTPS")
  Rel(api, db, "Persiste e consulta dados", "SQL via Prisma")
  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Elementos

| Elemento | Tipo | Descrição |
|---|---|---|
| Usuário | Person | Operador que importa, consulta e exporta contratações |
| pncp-contracts | System | Frontend React com 4 abas: Importar, Contratos, Verificar Resultados e Exportar |
| API Local | System | Backend Fastify expondo 5 endpoints REST |
| PNCP Consulta API | System_Ext | API oficial do governo federal para consulta de contratações públicas |
| SQLite | System_Ext | Banco de dados local armazenado em arquivo |
