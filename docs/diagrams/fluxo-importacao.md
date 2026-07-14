# Fluxo de Importação e Verificação de Resultados

## Importação de Contratações

```mermaid
sequenceDiagram
  participant User as "Usuário"
  participant Front as "Frontend (React)"
  participant API as "API Local (Fastify)"
  participant PNCP as "PNCP Consulta API"
  participant DB as "SQLite"

  User->>Front: Preenche formulário (datas, modalidade, filtros)
  User->>Front: Clica "Importar"
  Front->>API: POST /api/contratacoes/fetch

  loop Para cada página
    API->>PNCP: GET /v1/contratacoes/publicacao?pagina=N
    PNCP-->>API: Lista de contratações + totalPaginas

    loop Para cada contratação
      alt dataEncerramentoProposta é null OU < dataPublicacaoPncp
        API->>API: Ignora contrato, incrementa totalIgnorados
      else
        API->>DB: upsert orgao (por cnpj)
        DB-->>API: orgao salvo
        API->>DB: upsert unidade_orgao (por orgao_id + codigo_unidade)
        DB-->>API: unidade salva
        API->>DB: upsert contrato (por unidade_id + ano + sequencial + modalidade)
        DB-->>API: contrato salvo
        API->>PNCP: GET /v1/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens
        PNCP-->>API: Lista de itens

        loop Para cada item
          API->>DB: upsert item (por contrato_id + item)
          DB-->>API: item salvo
        end
      end
    end

    API->>API: Avança para próxima página
  end

  API-->>Front: { totalContratos, paginasProcessadas, totalIgnorados, erros }
  Front-->>User: Exibe resumo da importação
```

## Verificação de Resultados

```mermaid
sequenceDiagram
  participant User as "Usuário"
  participant Front as "Frontend (React)"
  participant API as "API Local (Fastify)"
  participant PNCP as "PNCP Consulta API"
  participant DB as "SQLite"

  User->>Front: Clica "Verificar Resultados"
  Front->>API: POST /api/contratacoes/check-resultados

  API->>DB: Busca contratos com dataEncerramentoProposta <= hoje
  DB-->>API: Lista de contratos encerrados

  loop Para cada contrato encerrado
    API->>DB: Busca itens com status = NAO_PARTICIPAMOS e sem fornecedor
    DB-->>API: Lista de itens

    loop Para cada item sem resultado
      API->>PNCP: GET /v1/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens/{item}/resultados
      PNCP-->>API: Lista de resultados

      alt Resultado encontrado
        API->>API: Compara niFornecedor com MINHA_EMPRESA_CNPJ
        alt É meu CNPJ
          API->>API: Status = HOMOLOGADO
        else
          API->>API: Status = NAO_GANHAMOS
        end
        API->>DB: Atualiza item com fornecedor, valores e status
      end
    end
  end

  API-->>Front: { totalContratosVerificados, totalItensVerificados, totalItensAtualizados, erros }
  Front-->>User: Exibe resumo da verificação
```

## Fluxo resumido

1. Usuário preenche formulário (datas, modalidade, filtros opcionais) na aba **Importar**
2. Frontend envia `POST /api/contratacoes/fetch` com os parâmetros
3. Backend faz requisições paginadas à API do PNCP
4. Para cada contratação retornada, o backend:
   - **Filtro**: ignora contratos onde `dataEncerramentoProposta` é null ou < `dataPublicacaoPncp` (licitação inválida ou já encerrada antes da publicação)
   - Se válido:
     - Faz **upsert** do órgão (identificado por CNPJ)
     - Faz **upsert** da unidade (identificada por `orgao_id + codigo_unidade`)
     - Faz **upsert** do contrato (identificado por `unidade_id + ano + sequencial + modalidade`)
     - Busca os itens da contratação na API do PNCP
     - Faz **upsert** de cada item (identificado por `contrato_id + item`)
5. Após importar, o usuário pode navegar pelos contratos na aba **Contratos**
6. Na aba **Verificar Resultados**, o usuário dispara `POST /api/contratacoes/check-resultados`
7. Backend busca contratos com `dataEncerramentoProposta` no passado
8. Para cada item sem resultado conhecido, consulta a API de resultados do PNCP
9. Se há resultado, compara o CNPJ vencedor com `MINHA_EMPRESA_CNPJ` e atualiza o status do item (`HOMOLOGADO` ou `NAO_GANHAMOS`)
10. O usuário pode exportar os dados para XLSX na aba **Exportar**
