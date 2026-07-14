import { Item, type StatusCompra } from '../../../domain/entities/item';
import type { ItemRepository } from '../../../domain/repositories/item-repository';
import prisma from '../prisma';

export class PrismaItemRepository implements ItemRepository {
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
        razaoSocialFornecedorHomologado: item.razaoSocialFornecedorHomologado,
        niFornecedorHomologado: item.niFornecedorHomologado,
        valorUnitarioHomologado: item.valorUnitarioHomologado,
        valorTotalHomologado: item.valorTotalHomologado,
        statusCompra: item.statusCompra,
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
        razaoSocialFornecedorHomologado: item.razaoSocialFornecedorHomologado,
        niFornecedorHomologado: item.niFornecedorHomologado,
        valorUnitarioHomologado: item.valorUnitarioHomologado,
        valorTotalHomologado: item.valorTotalHomologado,
        statusCompra: item.statusCompra,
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
    razaoSocialFornecedorHomologado: string | null;
    niFornecedorHomologado: string | null;
    valorUnitarioHomologado: number;
    valorTotalHomologado: number;
    statusCompra: string;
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
      record.razaoSocialFornecedorHomologado,
      record.niFornecedorHomologado,
      record.valorUnitarioHomologado,
      record.valorTotalHomologado,
      record.statusCompra as StatusCompra,
    );
  }
}
