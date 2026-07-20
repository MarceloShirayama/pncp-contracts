import type { FastifyInstance } from 'fastify';
import type { CheckProgress } from '../../application/use-cases/check-item-resultados';
import type { FetchProgress } from '../../application/use-cases/fetch-contratacoes';
import { Item, type StatusCompra } from '../../domain/entities/item';
import { createDependencies } from '../composition-root';

export async function contratacoesRoutes(app: FastifyInstance) {
  const { fetchContratacoes, checkResultados, listContratos, listItens, exportToXlsx, contratoRepo, itemRepo, unidadeRepo } =
    createDependencies();

  app.get('/api/unidades', async (request) => {
    const { q } = request.query as { q?: string };
    if (!q || q.trim().length < 2) return [];
    const unidades = await unidadeRepo.search(q.trim());
    return unidades.map((u) => ({
      id: u.id,
      codigoUnidade: u.codigoUnidade,
      nomeUnidade: u.nomeUnidade,
      orgaoRazaoSocial: (u as never as { orgaoRazaoSocial: string }).orgaoRazaoSocial,
    }));
  });

  app.post('/api/contratacoes/fetch', async (request, reply) => {
    const body = request.body as {
      dataInicial: string;
      dataFinal: string;
      codigoModalidadeContratacao: number;
      uf?: string;
      srp?: string;
      paginaInicial?: number;
      tamanhoPagina?: number;
    };

    if (!body.dataInicial || !body.dataFinal || !body.codigoModalidadeContratacao) {
      return reply.status(400).send({ error: 'dataInicial, dataFinal e codigoModalidadeContratacao sao obrigatorios' });
    }

    reply.hijack();
    const raw = reply.raw;
    raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    const send = (event: string, data: unknown) => {
      raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    request.raw.on('close', () => {
      console.log('[Import] Client disconnected — cancelamento solicitado');
    });

    try {
      const progress: FetchProgress = {
        onTotal: (total) => send('total', { total }),
        onContractStart: (ref, current, total) => send('contractStart', { ref, current, total }),
        onContractProgress: (current) => send('progress', { current }),
        onItemProgress: (itemCurrent) => send('itemProgress', { current: itemCurrent }),
        onError: (msg) => send('error', { message: msg }),
      };

      const shouldAbort = () => request.raw.socket?.destroyed ?? false;
      const result = await fetchContratacoes.execute(body, progress, shouldAbort);
      send('complete', result);
    } catch (err) {
      if (err instanceof Error && err.message === 'Importação cancelada pelo usuário') {
        send('cancelled', {});
      } else {
        send('error', { message: err instanceof Error ? err.message : String(err) });
      }
    } finally {
      raw.end();
    }
  });

  app.get('/api/contratacoes', async (request) => {
    const query = request.query as {
      ano?: string;
      modalidade?: string;
      orgaoCnpj?: string;
      numeroCompra?: string;
      codigoUnidade?: string;
      dataEncerramentoInicio?: string;
      dataEncerramentoFim?: string;
      dataPublicacaoInicio?: string;
      dataPublicacaoFim?: string;
      sortBy?: string;
      sortOrder?: string;
      pagina?: string;
      limite?: string;
    };

    const filters: Record<string, unknown> = {};
    if (query.ano) filters.ano = Number.parseInt(query.ano, 10);
    if (query.modalidade) filters.modalidadeNome = query.modalidade;
    if (query.orgaoCnpj) filters.orgaoCnpj = query.orgaoCnpj;
    if (query.numeroCompra) filters.numeroCompra = query.numeroCompra;
    if (query.codigoUnidade) filters.codigoUnidade = query.codigoUnidade;
    if (query.dataEncerramentoInicio) filters.dataEncerramentoInicio = query.dataEncerramentoInicio;
    if (query.dataEncerramentoFim) filters.dataEncerramentoFim = query.dataEncerramentoFim;
    if (query.dataPublicacaoInicio) filters.dataPublicacaoInicio = query.dataPublicacaoInicio;
    if (query.dataPublicacaoFim) filters.dataPublicacaoFim = query.dataPublicacaoFim;
    if (query.sortBy) filters.sortBy = query.sortBy;
    if (query.sortOrder) filters.sortOrder = query.sortOrder;
    if (query.pagina) filters.pagina = Number.parseInt(query.pagina, 10);
    if (query.limite) filters.limite = Number.parseInt(query.limite, 10);

    return listContratos.execute(filters as never);
  });

  app.post('/api/contratacoes/check-resultados', async (request, reply) => {
    reply.hijack();
    const raw = reply.raw;
    raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    const send = (event: string, data: unknown) => {
      raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    request.raw.on('close', () => {
      console.log('[Check] Client disconnected — cancelamento solicitado');
    });

    const shouldAbort = () => request.raw.socket?.destroyed ?? false;

    try {
      const progress: CheckProgress = {
        onTotal: (total) => send('total', { total }),
        onContractStart: (ref, current, total) => send('contractStart', { ref, current, total }),
        onItemProgress: (current) => send('itemProgress', { current }),
        onError: (msg) => send('error', { message: msg }),
      };
      const result = await checkResultados.execute(progress, shouldAbort);
      send('complete', result);
    } catch (err) {
      if (err instanceof Error && err.message === 'Verificação cancelada pelo usuário') {
        send('cancelled', {});
      } else {
        send('error', { message: err instanceof Error ? err.message : 'Erro desconhecido' });
      }
    }
    raw.end();
  });

  app.get('/api/contratacoes/export', async (request, reply) => {
    const query = request.query as {
      ano?: string;
      modalidade?: string;
      dataEncerramentoInicio?: string;
      dataEncerramentoFim?: string;
      dataPublicacaoInicio?: string;
      dataPublicacaoFim?: string;
    };
    const ano = query.ano ? Number.parseInt(query.ano, 10) : undefined;

    const buffer = await exportToXlsx.execute({
      ano,
      modalidadeNome: query.modalidade,
      dataEncerramentoInicio: query.dataEncerramentoInicio,
      dataEncerramentoFim: query.dataEncerramentoFim,
      dataPublicacaoInicio: query.dataPublicacaoInicio,
      dataPublicacaoFim: query.dataPublicacaoFim,
    });

    const filename = ano ? `contratacoes-${ano}.xlsx` : 'contratacoes.xlsx';
    await reply
      .header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .send(buffer);
  });

  app.get('/api/itens', async (request) => {
    const query = request.query as {
      descricao?: string;
      statusCompra?: string;
      dataPublicacaoInicio?: string;
      dataPublicacaoFim?: string;
      dataEncerramentoInicio?: string;
      dataEncerramentoFim?: string;
      fornecedorVinculado?: string;
      sortBy?: string;
      sortOrder?: string;
      pagina?: string;
      limite?: string;
    };

    const filters: Record<string, unknown> = {};
    if (query.descricao) filters.descricao = query.descricao;
    if (query.statusCompra) filters.statusCompra = query.statusCompra;
    if (query.dataPublicacaoInicio) filters.dataPublicacaoInicio = query.dataPublicacaoInicio;
    if (query.dataPublicacaoFim) filters.dataPublicacaoFim = query.dataPublicacaoFim;
    if (query.dataEncerramentoInicio) filters.dataEncerramentoInicio = query.dataEncerramentoInicio;
    if (query.dataEncerramentoFim) filters.dataEncerramentoFim = query.dataEncerramentoFim;
    if (query.fornecedorVinculado !== undefined) filters.fornecedorVinculado = query.fornecedorVinculado === 'true';
    if (query.sortBy) filters.sortBy = query.sortBy;
    if (query.sortOrder) filters.sortOrder = query.sortOrder;
    if (query.pagina) filters.pagina = Number.parseInt(query.pagina, 10);
    if (query.limite) filters.limite = Number.parseInt(query.limite, 10);

    return listItens.execute(filters as never);
  });

  app.get('/api/contratacoes/:id', async (request) => {
    const { id } = request.params as { id: string };
    const contrato = await contratoRepo.findById(Number.parseInt(id, 10));
    if (!contrato) {
      return { error: 'Contrato nao encontrado' };
    }
    const itens = await itemRepo.findByContrato(contrato.id);
    return { contrato, itens };
  });

  app.patch('/api/itens/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { observacoes?: string | null; statusCompra?: string };
    const existing = await itemRepo.findById(Number.parseInt(id, 10));
    if (!existing) {
      return { error: 'Item nao encontrado' };
    }
    const VALID_STATUS: StatusCompra[] = [
      'HABILITADO',
      'HOMOLOGADO',
      'EM_ANALISE',
      'PROPOSTA',
      'PROPOSTA_ACEITA',
      'DISPUTA',
      'EM_ENTREGA',
      'EM_PAGTO',
      'PAGO',
      'NAO_GANHAMOS',
      'NAO_PARTICIPAMOS',
      'EM_RECURSO',
    ];
    if (body.statusCompra && !VALID_STATUS.includes(body.statusCompra as StatusCompra)) {
      return { error: 'Status invalido' };
    }
    const updated = new Item(
      existing.id,
      existing.contratoId,
      existing.item,
      existing.descricao,
      existing.quantidade,
      existing.unidadeMedida,
      existing.valorUnitarioEstimado,
      existing.valorTotal,
      existing.valorContratado,
      body.observacoes !== undefined ? body.observacoes : existing.observacoes,
      existing.dataEmpenho,
      existing.numeroEmpenho,
      existing.dataEntrega,
      existing.dataPagamento,
      existing.dataPrevisaoPagamento,
      existing.numeroNfVenda,
      existing.valorUnitarioHomologado,
      existing.valorTotalHomologado,
      body.statusCompra !== undefined ? (body.statusCompra as StatusCompra) : existing.statusCompra,
      existing.fornecedorId,
    );
    const saved = await itemRepo.save(updated);
    return saved;
  });
}
