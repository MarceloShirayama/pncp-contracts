import { UnidadeOrgao } from '../../../domain/entities/unidade-orgao';
import type { UnidadeOrgaoRepository } from '../../../domain/repositories/unidade-orgao-repository';
import prisma from '../prisma';

export class PrismaUnidadeOrgaoRepository implements UnidadeOrgaoRepository {
  async search(query: string): Promise<UnidadeOrgao[]> {
    const records = await prisma.unidadeOrgao.findMany({
      where: {
        OR: [{ codigoUnidade: { contains: query } }, { nomeUnidade: { contains: query } }],
      },
      include: { orgao: true },
      take: 20,
    });
    return records.map((r) => Object.assign(this.toDomain(r), { orgaoRazaoSocial: r.orgao.razaoSocial }));
  }

  async findById(id: number): Promise<UnidadeOrgao | null> {
    const record = await prisma.unidadeOrgao.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByOrgaoAndCodigo(orgaoId: number, codigoUnidade: string): Promise<UnidadeOrgao | null> {
    const record = await prisma.unidadeOrgao.findUnique({
      where: { orgaoId_codigoUnidade: { orgaoId, codigoUnidade } },
    });
    return record ? this.toDomain(record) : null;
  }

  async save(unidade: UnidadeOrgao): Promise<UnidadeOrgao> {
    const record = await prisma.unidadeOrgao.upsert({
      where: {
        orgaoId_codigoUnidade: { orgaoId: unidade.orgaoId, codigoUnidade: unidade.codigoUnidade },
      },
      create: {
        orgaoId: unidade.orgaoId,
        codigoUnidade: unidade.codigoUnidade,
        nomeUnidade: unidade.nomeUnidade,
        municipioNome: unidade.municipioNome,
        ufSigla: unidade.ufSigla,
        ufNome: unidade.ufNome,
        codigoIbge: unidade.codigoIbge,
      },
      update: {
        nomeUnidade: unidade.nomeUnidade,
        municipioNome: unidade.municipioNome,
        ufSigla: unidade.ufSigla,
        ufNome: unidade.ufNome,
        codigoIbge: unidade.codigoIbge,
      },
    });
    return this.toDomain(record);
  }

  private toDomain(record: {
    id: number;
    orgaoId: number;
    codigoUnidade: string;
    nomeUnidade: string;
    municipioNome: string | null;
    ufSigla: string | null;
    ufNome: string | null;
    codigoIbge: string | null;
  }): UnidadeOrgao {
    return new UnidadeOrgao(
      record.id,
      record.orgaoId,
      record.codigoUnidade,
      record.nomeUnidade,
      record.municipioNome,
      record.ufSigla,
      record.ufNome,
      record.codigoIbge,
    );
  }
}
