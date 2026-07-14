-- SQLite — Tabelas do pncp-contracts

CREATE TABLE IF NOT EXISTS orgaos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cnpj TEXT NOT NULL UNIQUE,
    razao_social TEXT NOT NULL,
    poder_id TEXT,
    esfera_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS unidade_orgaos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orgao_id INTEGER NOT NULL REFERENCES orgaos(id),
    codigo_unidade TEXT NOT NULL,
    nome_unidade TEXT NOT NULL,
    municipio_nome TEXT,
    uf_sigla TEXT,
    uf_nome TEXT,
    codigo_ibge TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(orgao_id, codigo_unidade)
);

CREATE TABLE IF NOT EXISTS contratos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unidade_id INTEGER NOT NULL REFERENCES unidade_orgaos(id),
    ano_compra INTEGER NOT NULL,
    sequencial_compra INTEGER NOT NULL,
    numero_compra TEXT,
    modalidade_nome TEXT NOT NULL,
    modo_disputa_nome TEXT NOT NULL,
    registro_de_preco TEXT NOT NULL,
    data_publicacao_pncp TEXT,
    data_abertura_proposta TEXT,
    data_encerramento_proposta TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(unidade_id, ano_compra, sequencial_compra, modalidade_nome)
);

CREATE TABLE IF NOT EXISTS itens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contrato_id INTEGER NOT NULL REFERENCES contratos(id),
    item INTEGER NOT NULL,
    descricao TEXT NOT NULL,
    quantidade REAL NOT NULL,
    unidade_medida TEXT NOT NULL,
    valor_unitario_estimado REAL NOT NULL,
    valor_total REAL NOT NULL,
    valor_contratado REAL,
    observacoes TEXT,
    data_empenho TEXT,
    numero_empenho TEXT,
    data_entrega TEXT,
    data_pagamento TEXT,
    data_previsao_pagamento TEXT,
    numero_nf_venda TEXT,
    razao_social_fornecedor_homologado TEXT,
    ni_fornecedor_homologado TEXT,
    valor_unitario_homologado REAL DEFAULT 0,
    valor_total_homologado REAL DEFAULT 0,
    status_compra TEXT DEFAULT 'NAO_PARTICIPAMOS'
        CHECK(status_compra IN (
            'HABILITADO','HOMOLOGADO','EM_ANALISE','PROPOSTA',
            'PROPOSTA_ACEITA','DISPUTA','EM_ENTREGA','EM_PAGTO',
            'PAGO','NAO_GANHAMOS','NAO_PARTICIPAMOS','EM_RECURSO'
        )),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(contrato_id, item)
);
