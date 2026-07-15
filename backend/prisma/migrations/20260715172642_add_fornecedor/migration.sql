/*
  Warnings:

  - You are about to drop the column `niFornecedorHomologado` on the `itens` table. All the data in the column will be lost.
  - You are about to drop the column `razaoSocialFornecedorHomologado` on the `itens` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "fornecedores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ni" TEXT NOT NULL,
    "razaoSocial" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_itens" (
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
    "valorUnitarioHomologado" REAL NOT NULL DEFAULT 0,
    "valorTotalHomologado" REAL NOT NULL DEFAULT 0,
    "statusCompra" TEXT NOT NULL DEFAULT 'NAO_PARTICIPAMOS',
    "fornecedorId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "itens_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "contratos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "itens_fornecedorId_fkey" FOREIGN KEY ("fornecedorId") REFERENCES "fornecedores" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_itens" ("contratoId", "createdAt", "dataEmpenho", "dataEntrega", "dataPagamento", "dataPrevisaoPagamento", "descricao", "id", "item", "numeroEmpenho", "numeroNfVenda", "observacoes", "quantidade", "statusCompra", "unidadeMedida", "updatedAt", "valorContratado", "valorTotal", "valorTotalHomologado", "valorUnitarioEstimado", "valorUnitarioHomologado") SELECT "contratoId", "createdAt", "dataEmpenho", "dataEntrega", "dataPagamento", "dataPrevisaoPagamento", "descricao", "id", "item", "numeroEmpenho", "numeroNfVenda", "observacoes", "quantidade", "statusCompra", "unidadeMedida", "updatedAt", "valorContratado", "valorTotal", "valorTotalHomologado", "valorUnitarioEstimado", "valorUnitarioHomologado" FROM "itens";
DROP TABLE "itens";
ALTER TABLE "new_itens" RENAME TO "itens";
CREATE UNIQUE INDEX "itens_contratoId_item_key" ON "itens"("contratoId", "item");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "fornecedores_ni_key" ON "fornecedores"("ni");
