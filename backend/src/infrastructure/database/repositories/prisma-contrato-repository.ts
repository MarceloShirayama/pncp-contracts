import { Contrato } from '../../../domain/entities/contrato';
import type {
  ContratoEncerrado,
  ContratoFilters,
  ContratoRepository,
} from '../../../domain/repositories/contrato-repository';
import prisma from '../prisma';

type ContratoRecord = {
  id: number;
  unidadeId: number;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra: string | null;
  modalidadeNome: string;
  modoDisputaNome: string;
  registroDePreco: string;
  dataPublicacaoPncp: string | null;
  dataAberturaProposta: string | null;
  dataEncerramentoProposta: string | null;
};

export class PrismaContratoRepository implements ContratoRepository {
  async findByUnidadeAndSequencial(
    unidadeId: number,
    anoCompra: number,
    sequencialCompra: number,
    modalidadeNome: string,
  ): Promise<Contrato | null> {
    const record = await prisma.contrato.findUnique({
      where: {
        unidadeId_anoCompra_sequencialCompra_modalidadeNome: {
          unidadeId,
          anoCompra,
          sequencialCompra,
          modalidadeNome,
        },
      },
    });
    return record ? this.toDomain(record) : null;
  }

  async save(contrato: Contrato): Promise<Contrato> {
    const record = await prisma.contrato.upsert({
      where: {
        unidadeId_anoCompra_sequencialCompra_modalidadeNome: {
          unidadeId: contrato.unidadeId,
          anoCompra: contrato.anoCompra,
          sequencialCompra: contrato.sequencialCompra,
          modalidadeNome: contrato.modalidadeNome,
        },
      },
      create: {
        unidade: { connect: { id: contrato.unidadeId } },
        anoCompra: contrato.anoCompra,
        sequencialCompra: contrato.sequencialCompra,
        numeroCompra: contrato.numeroCompra,
        modalidadeNome: contrato.modalidadeNome,
        modoDisputaNome: contrato.modoDisputaNome,
        registroDePreco: contrato.registroDePreco,
        dataPublicacaoPncp: contrato.dataPublicacaoPncp,
        dataAberturaProposta: contrato.dataAberturaProposta,
        dataEncerramentoProposta: contrato.dataEncerramentoProposta,
      },
      update: {
        numeroCompra: contrato.numeroCompra,
        modoDisputaNome: contrato.modoDisputaNome,
        registroDePreco: contrato.registroDePreco,
        dataPublicacaoPncp: contrato.dataPublicacaoPncp,
        dataAberturaProposta: contrato.dataAberturaProposta,
        dataEncerramentoProposta: contrato.dataEncerramentoProposta,
      },
    });
    return this.toDomain(record);
  }

  async findWithFilters(filters: ContratoFilters): Promise<{ data: Contrato[]; total: number }> {
    const where: Record<string, unknown> = {};
    if (filters.ano) where.anoCompra = filters.ano;
    if (filters.modalidadeNome) where.modalidadeNome = filters.modalidadeNome;
    if (filters.orgaoCnpj) {
      where.unidade = { ...((where.unidade as Record<string, unknown>) || {}), orgao: { cnpj: filters.orgaoCnpj } };
    }
    if (filters.numeroCompra) {
      where.numeroCompra = { contains: filters.numeroCompra };
    }
    if (filters.codigoUnidade) {
      const currentUnidade = (where.unidade as Record<string, unknown>) || {};
      where.unidade = { ...currentUnidade, codigoUnidade: filters.codigoUnidade };
    }
    if (filters.dataEncerramentoInicio || filters.dataEncerramentoFim) {
      const dataEncerramento: Record<string, string> = {};
      if (filters.dataEncerramentoInicio) dataEncerramento.gte = filters.dataEncerramentoInicio;
      if (filters.dataEncerramentoFim) {
        dataEncerramento.lte = /^\d{4}-\d{2}-\d{2}$/.test(filters.dataEncerramentoFim)
          ? `${filters.dataEncerramentoFim}T23:59:59`
          : filters.dataEncerramentoFim;
      }
      where.dataEncerramentoProposta = dataEncerramento;
    }
    if (filters.dataPublicacaoInicio || filters.dataPublicacaoFim) {
      const dataPublicacao: Record<string, string> = {};
      if (filters.dataPublicacaoInicio) dataPublicacao.gte = filters.dataPublicacaoInicio;
      if (filters.dataPublicacaoFim) {
        dataPublicacao.lte = /^\d{4}-\d{2}-\d{2}$/.test(filters.dataPublicacaoFim)
          ? `${filters.dataPublicacaoFim}T23:59:59`
          : filters.dataPublicacaoFim;
      }
      where.dataPublicacaoPncp = dataPublicacao;
    }

    const pagina = filters.pagina ?? 1;
    const limite = filters.limite ?? 20;

    const orderBy: Record<string, 'asc' | 'desc'> = {};
    if (filters.sortBy && filters.sortOrder) {
      orderBy[filters.sortBy] = filters.sortOrder;
    } else {
      orderBy.dataPublicacaoPncp = 'desc';
    }

    const [records, total] = await Promise.all([
      prisma.contrato.findMany({
        where,
        include: { unidade: { include: { orgao: true } } },
        skip: (pagina - 1) * limite,
        take: limite,
        orderBy,
      }),
      prisma.contrato.count({ where }),
    ]);

    return {
      data: records.map((r) => {
        const c = this.toDomain(r);
        return Object.assign(c, {
          codigoUnidade: r.unidade.codigoUnidade,
          nomeUnidade: r.unidade.nomeUnidade,
          orgaoRazaoSocial: r.unidade.orgao.razaoSocial,
          orgaoCnpj: r.unidade.orgao.cnpj,
        });
      }),
      total,
    };
  }

  async findById(id: number): Promise<Contrato | null> {
    const record = await prisma.contrato.findUnique({
      where: { id },
      include: { unidade: { include: { orgao: true } } },
    });
    if (!record) return null;
    const c = this.toDomain(record);
    return Object.assign(c, {
      codigoUnidade: record.unidade.codigoUnidade,
      nomeUnidade: record.unidade.nomeUnidade,
      orgaoRazaoSocial: record.unidade.orgao.razaoSocial,
      orgaoCnpj: record.unidade.orgao.cnpj,
    });
  }

  async findAll(): Promise<Contrato[]> {
    const records = await prisma.contrato.findMany({
      include: { unidade: { include: { orgao: true } } },
    });
    return records.map((r) => {
      const c = this.toDomain(r);
      return Object.assign(c, {
        codigoUnidade: r.unidade.codigoUnidade,
        nomeUnidade: r.unidade.nomeUnidade,
        orgaoRazaoSocial: r.unidade.orgao.razaoSocial,
        orgaoCnpj: r.unidade.orgao.cnpj,
      });
    });
  }

  async findEncerrados(): Promise<ContratoEncerrado[]> {
    const hoje = new Date().toISOString().split('T')[0];
    const records = await prisma.contrato.findMany({
      where: {
        dataEncerramentoProposta: { lte: hoje },
      },
      include: {
        unidade: {
          include: { orgao: true },
        },
      },
    });
    return records.map((r) => ({
      contratoId: r.id,
      unidadeId: r.unidadeId,
      anoCompra: r.anoCompra,
      sequencialCompra: r.sequencialCompra,
      orgaoCnpj: r.unidade.orgao.cnpj,
      dataEncerramentoProposta: r.dataEncerramentoProposta,
    }));
  }

  private toDomain(record: ContratoRecord): Contrato {
    return new Contrato(
      record.id,
      record.unidadeId,
      record.anoCompra,
      record.sequencialCompra,
      record.numeroCompra,
      record.modalidadeNome,
      record.modoDisputaNome,
      record.registroDePreco,
      record.dataPublicacaoPncp,
      record.dataAberturaProposta,
      record.dataEncerramentoProposta,
    );
  }
}
