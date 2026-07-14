import { CheckItemResultadosUseCase } from '../application/use-cases/check-item-resultados';
import { ExportToXlsxUseCase } from '../application/use-cases/export-to-xlsx';
import { FetchContratacoesUseCase } from '../application/use-cases/fetch-contratacoes';
import { ListContratosUseCase } from '../application/use-cases/list-contratos';
import { PrismaContratoRepository } from '../infrastructure/database/repositories/prisma-contrato-repository';
import { PrismaItemRepository } from '../infrastructure/database/repositories/prisma-item-repository';
import { PrismaOrgaoRepository } from '../infrastructure/database/repositories/prisma-orgao-repository';
import { PrismaUnidadeOrgaoRepository } from '../infrastructure/database/repositories/prisma-unidade-orgao-repository';
import { ExcelExporter } from '../infrastructure/export/excel-exporter';
import { PncpApiClient } from '../infrastructure/http/pncp-api-client';

import type { ContratoRepository } from '../domain/repositories/contrato-repository';
import type { ItemRepository } from '../domain/repositories/item-repository';

interface Dependencies {
  fetchContratacoes: FetchContratacoesUseCase;
  checkResultados: CheckItemResultadosUseCase;
  listContratos: ListContratosUseCase;
  exportToXlsx: ExportToXlsxUseCase;
  contratoRepo: ContratoRepository;
  itemRepo: ItemRepository;
}

export function createDependencies(): Dependencies {
  const orgaoRepo = new PrismaOrgaoRepository();
  const unidadeRepo = new PrismaUnidadeOrgaoRepository();
  const contratoRepo = new PrismaContratoRepository();
  const itemRepo = new PrismaItemRepository();
  const apiClient = new PncpApiClient();
  const excelExporter = new ExcelExporter();

  return {
    fetchContratacoes: new FetchContratacoesUseCase(orgaoRepo, unidadeRepo, contratoRepo, itemRepo, apiClient),
    checkResultados: new CheckItemResultadosUseCase(contratoRepo, itemRepo, apiClient),
    listContratos: new ListContratosUseCase(contratoRepo),
    exportToXlsx: new ExportToXlsxUseCase(contratoRepo, itemRepo, orgaoRepo, unidadeRepo, excelExporter),
    contratoRepo,
    itemRepo,
  };
}
