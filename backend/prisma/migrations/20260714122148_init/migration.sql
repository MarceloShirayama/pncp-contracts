-- CreateTable
CREATE TABLE "orgaos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cnpj" TEXT NOT NULL,
    "razaoSocial" TEXT NOT NULL,
    "poderId" TEXT,
    "esferaId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "unidade_orgaos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orgaoId" INTEGER NOT NULL,
    "codigoUnidade" TEXT NOT NULL,
    "nomeUnidade" TEXT NOT NULL,
    "municipioNome" TEXT,
    "ufSigla" TEXT,
    "ufNome" TEXT,
    "codigoIbge" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "unidade_orgaos_orgaoId_fkey" FOREIGN KEY ("orgaoId") REFERENCES "orgaos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "contratos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unidadeId" INTEGER NOT NULL,
    "anoCompra" INTEGER NOT NULL,
    "sequencialCompra" INTEGER NOT NULL,
    "numeroCompra" TEXT,
    "modalidadeNome" TEXT NOT NULL,
    "modoDisputaNome" TEXT NOT NULL,
    "registroDePreco" TEXT NOT NULL,
    "dataPublicacaoPncp" TEXT,
    "dataAberturaProposta" TEXT,
    "dataEncerramentoProposta" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "contratos_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "unidade_orgaos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "itens" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "contratoId" INTEGER NOT NULL,
    "item" INTEGER NOT NULL,
    "descricao" TEXT NOT NULL,
    "quantidade" REAL NOT NULL,
    "unidadeMedida" TEXT NOT NULL,
    "valorUnitarioEstimado" REAL NOT NULL,
    "valorTotal" REAL NOT NULL,
    "valorContratado" REAL,
    "observacoes" TEXT,
    "dataEmpenho" TEXT,
    "numeroEmpenho" TEXT,
    "dataEntrega" TEXT,
    "dataPagamento" TEXT,
    "dataPrevisaoPagamento" TEXT,
    "numeroNfVenda" TEXT,
    "razaoSocialFornecedorHomologado" TEXT,
    "niFornecedorHomologado" TEXT,
    "valorUnitarioHomologado" REAL NOT NULL DEFAULT 0,
    "valorTotalHomologado" REAL NOT NULL DEFAULT 0,
    "statusCompra" TEXT NOT NULL DEFAULT 'NAO_PARTICIPAMOS',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "itens_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "contratos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "orgaos_cnpj_key" ON "orgaos"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "unidade_orgaos_orgaoId_codigoUnidade_key" ON "unidade_orgaos"("orgaoId", "codigoUnidade");

-- CreateIndex
CREATE UNIQUE INDEX "contratos_unidadeId_anoCompra_sequencialCompra_modalidadeNome_key" ON "contratos"("unidadeId", "anoCompra", "sequencialCompra", "modalidadeNome");

-- CreateIndex
CREATE UNIQUE INDEX "itens_contratoId_item_key" ON "itens"("contratoId", "item");
