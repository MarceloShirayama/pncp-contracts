import { Orgao } from '../../../domain/entities/orgao';
import type { OrgaoRepository } from '../../../domain/repositories/orgao-repository';
import prisma from '../prisma';

export class PrismaOrgaoRepository implements OrgaoRepository {
  async findById(id: number): Promise<Orgao | null> {
    const record = await prisma.orgao.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByCnpj(cnpj: string): Promise<Orgao | null> {
    const record = await prisma.orgao.findUnique({ where: { cnpj } });
    return record ? this.toDomain(record) : null;
  }

  async save(orgao: Orgao): Promise<Orgao> {
    const record = await prisma.orgao.upsert({
      where: { cnpj: orgao.cnpj },
      create: {
        cnpj: orgao.cnpj,
        razaoSocial: orgao.razaoSocial,
        poderId: orgao.poderId,
        esferaId: orgao.esferaId,
      },
      update: {
        razaoSocial: orgao.razaoSocial,
        poderId: orgao.poderId,
        esferaId: orgao.esferaId,
      },
    });
    return this.toDomain(record);
  }

  private toDomain(record: {
    id: number;
    cnpj: string;
    razaoSocial: string;
    poderId: string | null;
    esferaId: string | null;
  }): Orgao {
    return new Orgao(record.id, record.cnpj, record.razaoSocial, record.poderId, record.esferaId);
  }
}
