import { Fornecedor } from '../../../domain/entities/fornecedor';
import type { FornecedorRepository } from '../../../domain/repositories/fornecedor-repository';
import prisma from '../prisma';

export class PrismaFornecedorRepository implements FornecedorRepository {
  async findById(id: number): Promise<Fornecedor | null> {
    const record = await prisma.fornecedor.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByNi(ni: string): Promise<Fornecedor | null> {
    const record = await prisma.fornecedor.findUnique({ where: { ni } });
    return record ? this.toDomain(record) : null;
  }

  async save(fornecedor: Fornecedor): Promise<Fornecedor> {
    const record = await prisma.fornecedor.upsert({
      where: { ni: fornecedor.ni },
      create: {
        ni: fornecedor.ni,
        razaoSocial: fornecedor.razaoSocial,
      },
      update: {
        razaoSocial: fornecedor.razaoSocial,
      },
    });
    return this.toDomain(record);
  }

  async update(fornecedor: Fornecedor): Promise<Fornecedor> {
    const record = await prisma.fornecedor.update({
      where: { id: fornecedor.id },
      data: {
        ni: fornecedor.ni,
        razaoSocial: fornecedor.razaoSocial,
      },
    });
    return this.toDomain(record);
  }

  private toDomain(record: {
    id: number;
    ni: string;
    razaoSocial: string;
    createdAt: Date;
    updatedAt: Date;
  }): Fornecedor {
    return new Fornecedor(record.id, record.ni, record.razaoSocial, record.createdAt, record.updatedAt);
  }
}
