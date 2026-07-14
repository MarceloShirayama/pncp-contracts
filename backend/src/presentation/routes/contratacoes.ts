import { FastifyInstance } from 'fastify';
import { FetchContratacoesUseCase } from '../../application/use-cases/fetch-contratacoes';
import { ListContratosUseCase } from '../../application/use-cases/list-contratos';
import { ExportToXlsxUseCase } from '../../application/use-cases/export-to-xlsx';
import { CheckItemResultadosUseCase } from '../../application/use-cases/check-item-resultados';
import { PrismaOrgaoRepository } from '../../infrastructure/database/repositories/prisma-orgao-repository';
import { PrismaUnidadeOrgaoRepository } from '../../infrastructure/database/repositories/prisma-unidade-orgao-repository';
import { PrismaContratoRepository } from '../../infrastructure/database/repositories/prisma-contrato-repository';
import { PrismaItemRepository } from '../../infrastructure/database/repositories/prisma-item-repository';
import { PncpApiClient } from '../../infrastructure/http/pncp-api-client';
import { ExcelExporter } from '../../infrastructure/export/excel-exporter';

export async function contratacoesRoutes(app: FastifyInstance) {
  const orgaoRepo = new PrismaOrgaoRepository();
  const unidadeRepo = new PrismaUnidadeOrgaoRepository();
  const contratoRepo = new PrismaContratoRepository();
  const itemRepo = new PrismaItemRepository();
  const apiClient = new PncpApiClient();
  const excelExporter = new ExcelExporter();

  const fetchContratacoes = new FetchContratacoesUseCase(
    orgaoRepo, unidadeRepo, contratoRepo, itemRepo, apiClient,
  );
  const checkResultados = new CheckItemResultadosUseCase(contratoRepo, itemRepo, apiClient);
  const listContratos = new ListContratosUseCase(contratoRepo);
  const exportToXlsx = new ExportToXlsxUseCase(
    contratoRepo, itemRepo, orgaoRepo, unidadeRepo, excelExporter,
  );

  app.post('/api/contratacoes/fetch', async (request, reply) => {
    const body = request.body as {
      dataInicial: string;
      dataFinal: string;
      codigoModalidadeContratacao: number;
      cnpj?: string;
      codigoUnidade?: string;
      uf?: string;
      codigoModoDisputa?: number;
      paginaInicial?: number;
      tamanhoPagina?: number;
    };

    if (!body.dataInicial || !body.dataFinal || !body.codigoModalidadeContratacao) {
      return reply.status(400).send({ error: 'dataInicial, dataFinal e codigoModalidadeContratacao sao obrigatorios' });
    }

    const result = await fetchContratacoes.execute(body);
    return result;
  });

  app.get('/api/contratacoes', async (request) => {
    const query = request.query as {
      ano?: string;
      modalidade?: string;
      orgaoCnpj?: string;
      pagina?: string;
      limite?: string;
    };

    const filters: {
      ano?: number;
      modalidadeNome?: string;
      orgaoCnpj?: string;
      pagina?: number;
      limite?: number;
    } = {};
    if (query.ano) filters.ano = parseInt(query.ano, 10);
    if (query.modalidade) filters.modalidadeNome = query.modalidade;
    if (query.orgaoCnpj) filters.orgaoCnpj = query.orgaoCnpj;
    if (query.pagina) filters.pagina = parseInt(query.pagina, 10);
    if (query.limite) filters.limite = parseInt(query.limite, 10);

    return listContratos.execute(filters);
  });

  app.post('/api/contratacoes/check-resultados', async () => {
    const result = await checkResultados.execute();
    return result;
  });

  app.get('/api/contratacoes/export', async (request, reply) => {
    const query = request.query as { ano?: string; formato?: string };
    const ano = query.ano ? parseInt(query.ano, 10) : undefined;

    const buffer = await exportToXlsx.execute(ano);

    await reply
      .header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .header('Content-Disposition', `attachment; filename="contratacoes${ano ? '-' + ano : ''}.xlsx"`)
      .send(buffer);
  });

  app.get('/api/contratacoes/:id', async (request) => {
    const { id } = request.params as { id: string };
    const contrato = await contratoRepo.findById(parseInt(id, 10));
    if (!contrato) {
      return { error: 'Contrato nao encontrado' };
    }
    const itens = await itemRepo.findByContrato(contrato.id);
    return { contrato, itens };
  });
}
