# Modelo de Dados — DER

```mermaid
erDiagram
  orgaos ||--o{ unidade_orgaos : "possui"
  unidade_orgaos ||--o{ contratos : "tem"
  contratos ||--o{ itens : "contem"

  orgaos {
    int id PK
    string cnpj UK
    string razao_social
    string poder_id
    string esfera_id
    datetime created_at
    datetime updated_at
  }

  unidade_orgaos {
    int id PK
    int orgao_id FK
    string codigo_unidade
    string nome_unidade
    string municipio_nome
    string uf_sigla
    string uf_nome
    string codigo_ibge
    datetime created_at
    datetime updated_at
  }

  contratos {
    int id PK
    int unidade_id FK
    int ano_compra
    int sequencial_compra
    string numero_compra
    string modalidade_nome
    string modo_disputa_nome
    string registro_de_preco
    string data_publicacao_pncp
    string data_abertura_proposta
    string data_encerramento_proposta
    datetime created_at
    datetime updated_at
  }

  itens {
    int id PK
    int contrato_id FK
    int item
    string descricao
    float quantidade
    string unidade_medida
    float valor_unitario_estimado
    float valor_total
    float valor_contratado
    string observacoes
    string data_empenho
    string numero_empenho
    string data_entrega
    string data_pagamento
    string data_previsao_pagamento
    string numero_nf_venda
    string razao_social_fornecedor_homologado
    string ni_fornecedor_homologado
    float valor_unitario_homologado
    float valor_total_homologado
    string status_compra
    datetime created_at
    datetime updated_at
  }
```

## Entidades

| Tabela | Descrição | Chave única |
|---|---|---|
| `orgaos` | Órgãos públicos contratantes | `cnpj` |
| `unidade_orgaos` | Unidades administrativas dos órgãos | `(orgao_id, codigo_unidade)` |
| `contratos` | Contratações/processos de compra | `(unidade_id, ano_compra, sequencial_compra, modalidade_nome)` |
| `itens` | Itens de cada contratação | `(contrato_id, item)` |

## Status de compra possíveis (campo `status_compra`)

`HABILITADO`, `HOMOLOGADO`, `EM_ANALISE`, `PROPOSTA`, `PROPOSTA_ACEITA`, `DISPUTA`, `EM_ENTREGA`, `EM_PAGTO`, `PAGO`, `NAO_GANHAMOS`, `NAO_PARTICIPAMOS`, `EM_RECURSO`
