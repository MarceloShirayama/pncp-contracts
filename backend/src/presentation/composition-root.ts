import { CheckItemResultadosUseCase } from '../application/use-cases/check-item-resultados';
import { ExportToXlsxUseCase } from '../application/use-cases/export-to-xlsx';
import { FetchContratacoesUseCase } from '../application/use-cases/fetch-contratacoes';
import { ListContratosUseCase } from '../application/use-cases/list-contratos';
import { ListItensUseCase } from '../application/use-cases/list-itens';
import { PrismaContratoRepository } from '../infrastructure/database/repositories/prisma-contrato-repository';
import { PrismaFornecedorRepository } from '../infrastructure/database/repositories/prisma-fornecedor-repository';
import { PrismaItemRepository } from '../infrastructure/database/repositories/prisma-item-repository';
import { PrismaOrgaoRepository } from '../infrastructure/database/repositories/prisma-orgao-repository';
import { PrismaUnidadeOrgaoRepository } from '../infrastructure/database/repositories/prisma-unidade-orgao-repository';
import { ExcelExporter } from '../infrastructure/export/excel-exporter';
import { PncpApiClient } from '../infrastructure/http/pncp-api-client';

import type { ContratoRepository } from '../domain/repositories/contrato-repository';
import type { FornecedorRepository } from '../domain/repositories/fornecedor-repository';
import type { ItemRepository } from '../domain/repositories/item-repository';
import type { UnidadeOrgaoRepository } from '../domain/repositories/unidade-orgao-repository';

interface Dependencies {
  fetchContratacoes: FetchContratacoesUseCase;
  checkResultados: CheckItemResultadosUseCase;
  listContratos: ListContratosUseCase;
  listItens: ListItensUseCase;
  exportToXlsx: ExportToXlsxUseCase;
  contratoRepo: ContratoRepository;
  itemRepo: ItemRepository;
  fornecedorRepo: FornecedorRepository;
  unidadeRepo: UnidadeOrgaoRepository;
}

let deps: Dependencies | null = null;

export function createDependencies(): Dependencies {
  if (deps) return deps;

  const orgaoRepo = new PrismaOrgaoRepository();
  const unidadeRepo = new PrismaUnidadeOrgaoRepository();
  const contratoRepo = new PrismaContratoRepository();
  const itemRepo = new PrismaItemRepository();
  const fornecedorRepo = new PrismaFornecedorRepository();
  const apiClient = new PncpApiClient();
  const exporter = new ExcelExporter();

  deps = {
    fetchContratacoes: new FetchContratacoesUseCase(orgaoRepo, unidadeRepo, contratoRepo, itemRepo, apiClient),
    checkResultados: new CheckItemResultadosUseCase(contratoRepo, itemRepo, fornecedorRepo, apiClient),
    listContratos: new ListContratosUseCase(contratoRepo),
    listItens: new ListItensUseCase(itemRepo),
    exportToXlsx: new ExportToXlsxUseCase(contratoRepo, itemRepo, fornecedorRepo, orgaoRepo, unidadeRepo, exporter),
    contratoRepo,
    itemRepo,
    fornecedorRepo,
    unidadeRepo,
  };

  return deps;
}
