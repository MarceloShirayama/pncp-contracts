import { Item, type StatusCompra } from '../../../domain/entities/item';
import type { ItemFilters, ItemRepository, ItemRow } from '../../../domain/repositories/item-repository';
import prisma from '../prisma';

export class PrismaItemRepository implements ItemRepository {
  async findWithFilters(filters: ItemFilters): Promise<{ data: ItemRow[]; total: number }> {
    const where: Record<string, unknown> = {};
    const contratoWhere: Record<string, unknown> = {};

    if (filters.descricao) {
      where.descricao = { contains: filters.descricao };
    }
    if (filters.statusCompra) {
      where.statusCompra = filters.statusCompra;
    }
    if (filters.dataPublicacaoInicio || filters.dataPublicacaoFim) {
      contratoWhere.dataPublicacaoPncp = {};
      if (filters.dataPublicacaoInicio) {
        (contratoWhere.dataPublicacaoPncp as Record<string, string>).gte = filters.dataPublicacaoInicio;
      }
      if (filters.dataPublicacaoFim) {
        (contratoWhere.dataPublicacaoPncp as Record<string, string>).lte = filters.dataPublicacaoFim;
      }
    }
    if (filters.dataEncerramentoInicio || filters.dataEncerramentoFim) {
      contratoWhere.dataEncerramentoProposta = {};
      if (filters.dataEncerramentoInicio) {
        (contratoWhere.dataEncerramentoProposta as Record<string, string>).gte = filters.dataEncerramentoInicio;
      }
      if (filters.dataEncerramentoFim) {
        (contratoWhere.dataEncerramentoProposta as Record<string, string>).lte = filters.dataEncerramentoFim;
      }
    }
    if (Object.keys(contratoWhere).length > 0) {
      where.contrato = contratoWhere;
    }
    if (filters.fornecedorVinculado !== undefined) {
      where.fornecedorId = filters.fornecedorVinculado ? { not: null } : null;
    }

    const pagina = filters.pagina ?? 1;
    const limite = filters.limite ?? 20;
    const skip = (pagina - 1) * limite;

    const orderBy: Record<string, string>[] = [];
    if (filters.sortBy) {
      orderBy.push({ [filters.sortBy]: filters.sortOrder ?? 'asc' });
    } else {
      orderBy.push({ id: 'desc' });
    }

    const [records, total] = await Promise.all([
      prisma.item.findMany({
        where: where as never,
        include: {
          fornecedor: true,
          contrato: {
            include: {
              unidade: {
                include: {
                  orgao: true,
                },
              },
            },
          },
        },
        orderBy,
        skip,
        take: limite,
      }),
      prisma.item.count({ where: where as never }),
    ]);

    const data: ItemRow[] = records.map((r) => ({
      id: r.id,
      contratoId: r.contratoId,
      item: r.item,
      descricao: r.descricao,
      quantidade: r.quantidade,
      unidadeMedida: r.unidadeMedida,
      valorUnitarioEstimado: r.valorUnitarioEstimado,
      valorTotal: r.valorTotal,
      valorContratado: r.valorContratado,
      observacoes: r.observacoes,
      dataEmpenho: r.dataEmpenho,
      numeroEmpenho: r.numeroEmpenho,
      dataEntrega: r.dataEntrega,
      dataPagamento: r.dataPagamento,
      dataPrevisaoPagamento: r.dataPrevisaoPagamento,
      numeroNfVenda: r.numeroNfVenda,
      valorUnitarioHomologado: r.valorUnitarioHomologado,
      valorTotalHomologado: r.valorTotalHomologado,
      statusCompra: r.statusCompra,
      fornecedorId: r.fornecedorId,
      fornecedor: r.fornecedor
        ? { razaoSocial: r.fornecedor.razaoSocial, ni: r.fornecedor.ni }
        : null,
      contrato: {
        numeroCompra: r.contrato.numeroCompra,
        modalidadeNome: r.contrato.modalidadeNome,
        dataPublicacaoPncp: r.contrato.dataPublicacaoPncp,
        dataEncerramentoProposta: r.contrato.dataEncerramentoProposta,
        unidade: {
          codigoUnidade: r.contrato.unidade.codigoUnidade,
          nomeUnidade: r.contrato.unidade.nomeUnidade,
          orgao: { razaoSocial: r.contrato.unidade.orgao.razaoSocial },
        },
      },
    }));

    return { data, total };
  }

  async findById(id: number): Promise<Item | null> {
    const record = await prisma.item.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByContrato(contratoId: number): Promise<Item[]> {
    const records = await prisma.item.findMany({
      where: { contratoId },
      orderBy: { item: 'asc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async save(item: Item): Promise<Item> {
    const record = await prisma.item.upsert({
      where: {
        contratoId_item: { contratoId: item.contratoId, item: item.item },
      },
      create: {
        contratoId: item.contratoId,
        item: item.item,
        descricao: item.descricao,
        quantidade: item.quantidade,
        unidadeMedida: item.unidadeMedida,
        valorUnitarioEstimado: item.valorUnitarioEstimado,
        valorTotal: item.valorTotal,
        valorContratado: item.valorContratado,
        observacoes: item.observacoes,
        dataEmpenho: item.dataEmpenho,
        numeroEmpenho: item.numeroEmpenho,
        dataEntrega: item.dataEntrega,
        dataPagamento: item.dataPagamento,
        dataPrevisaoPagamento: item.dataPrevisaoPagamento,
        numeroNfVenda: item.numeroNfVenda,
        valorUnitarioHomologado: item.valorUnitarioHomologado,
        valorTotalHomologado: item.valorTotalHomologado,
        statusCompra: item.statusCompra,
        fornecedorId: item.fornecedorId,
      },
      update: {
        descricao: item.descricao,
        quantidade: item.quantidade,
        unidadeMedida: item.unidadeMedida,
        valorUnitarioEstimado: item.valorUnitarioEstimado,
        valorTotal: item.valorTotal,
        valorContratado: item.valorContratado,
        observacoes: item.observacoes,
        dataEmpenho: item.dataEmpenho,
        numeroEmpenho: item.numeroEmpenho,
        dataEntrega: item.dataEntrega,
        dataPagamento: item.dataPagamento,
        dataPrevisaoPagamento: item.dataPrevisaoPagamento,
        numeroNfVenda: item.numeroNfVenda,
        valorUnitarioHomologado: item.valorUnitarioHomologado,
        valorTotalHomologado: item.valorTotalHomologado,
        statusCompra: item.statusCompra,
        fornecedorId: item.fornecedorId,
      },
    });
    return this.toDomain(record);
  }

  async update(item: Item): Promise<Item> {
    return this.save(item);
  }

  private toDomain(record: {
    id: number;
    contratoId: number;
    item: number;
    descricao: string;
    quantidade: number;
    unidadeMedida: string;
    valorUnitarioEstimado: number;
    valorTotal: number;
    valorContratado: number | null;
    observacoes: string | null;
    dataEmpenho: string | null;
    numeroEmpenho: string | null;
    dataEntrega: string | null;
    dataPagamento: string | null;
    dataPrevisaoPagamento: string | null;
    numeroNfVenda: string | null;
    valorUnitarioHomologado: number;
    valorTotalHomologado: number;
    statusCompra: string;
    fornecedorId: number | null;
  }): Item {
    return new Item(
      record.id,
      record.contratoId,
      record.item,
      record.descricao,
      record.quantidade,
      record.unidadeMedida,
      record.valorUnitarioEstimado,
      record.valorTotal,
      record.valorContratado,
      record.observacoes,
      record.dataEmpenho,
      record.numeroEmpenho,
      record.dataEntrega,
      record.dataPagamento,
      record.dataPrevisaoPagamento,
      record.numeroNfVenda,
      record.valorUnitarioHomologado,
      record.valorTotalHomologado,
      record.statusCompra as StatusCompra,
      record.fornecedorId,
    );
  }
}
