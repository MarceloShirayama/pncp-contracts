-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_contratos" (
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
    "dataEncerramentoProposta" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "contratos_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "unidade_orgaos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_contratos" ("anoCompra", "createdAt", "dataAberturaProposta", "dataEncerramentoProposta", "dataPublicacaoPncp", "id", "modalidadeNome", "modoDisputaNome", "numeroCompra", "registroDePreco", "sequencialCompra", "unidadeId", "updatedAt") SELECT "anoCompra", "createdAt", "dataAberturaProposta", "dataEncerramentoProposta", "dataPublicacaoPncp", "id", "modalidadeNome", "modoDisputaNome", "numeroCompra", "registroDePreco", "sequencialCompra", "unidadeId", "updatedAt" FROM "contratos";
DROP TABLE "contratos";
ALTER TABLE "new_contratos" RENAME TO "contratos";
CREATE UNIQUE INDEX "contratos_unidadeId_anoCompra_sequencialCompra_modalidadeNome_key" ON "contratos"("unidadeId", "anoCompra", "sequencialCompra", "modalidadeNome");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
