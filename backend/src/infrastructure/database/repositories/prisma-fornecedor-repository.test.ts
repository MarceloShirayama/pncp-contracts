import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Fornecedor } from '../../../domain/entities/fornecedor';
import prisma from '../prisma';
import { PrismaFornecedorRepository } from './prisma-fornecedor-repository';

vi.mock('../prisma', () => ({
  default: {
    fornecedor: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
    },
  },
}));

const mockPrisma = vi.mocked(prisma);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PrismaFornecedorRepository', () => {
  const mockFornecedorRecord = {
    id: 1,
    ni: '12345678000199',
    razaoSocial: 'Fornecedor Teste',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  it('should find fornecedor by id', async () => {
    mockPrisma.fornecedor.findUnique.mockResolvedValue(mockFornecedorRecord);

    const repo = new PrismaFornecedorRepository();
    const result = await repo.findById(1);

    expect(mockPrisma.fornecedor.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(result).toBeInstanceOf(Fornecedor);
    expect(result?.id).toBe(1);
    expect(result?.ni).toBe('12345678000199');
    expect(result?.razaoSocial).toBe('Fornecedor Teste');
  });

  it('should return null when fornecedor not found by id', async () => {
    mockPrisma.fornecedor.findUnique.mockResolvedValue(null);

    const repo = new PrismaFornecedorRepository();
    const result = await repo.findById(999);

    expect(result).toBeNull();
  });

  it('should find fornecedor by ni', async () => {
    mockPrisma.fornecedor.findUnique.mockResolvedValue(mockFornecedorRecord);

    const repo = new PrismaFornecedorRepository();
    const result = await repo.findByNi('12345678000199');

    expect(mockPrisma.fornecedor.findUnique).toHaveBeenCalledWith({ where: { ni: '12345678000199' } });
    expect(result?.ni).toBe('12345678000199');
  });

  it('should save new fornecedor via upsert', async () => {
    mockPrisma.fornecedor.upsert.mockResolvedValue(mockFornecedorRecord);

    const repo = new PrismaFornecedorRepository();
    const fornecedor = new Fornecedor(0, '12345678000199', 'Fornecedor Teste', new Date(), new Date());
    const result = await repo.save(fornecedor);

    expect(mockPrisma.fornecedor.upsert).toHaveBeenCalledWith({
      where: { ni: '12345678000199' },
      create: { ni: '12345678000199', razaoSocial: 'Fornecedor Teste' },
      update: { razaoSocial: 'Fornecedor Teste' },
    });
    expect(result).toBeInstanceOf(Fornecedor);
    expect(result.ni).toBe('12345678000199');
  });

  it('should update existing fornecedor', async () => {
    const updatedRecord = { ...mockFornecedorRecord, razaoSocial: 'Fornecedor Atualizado' };
    mockPrisma.fornecedor.update.mockResolvedValue(updatedRecord);

    const repo = new PrismaFornecedorRepository();
    const fornecedor = new Fornecedor(1, '12345678000199', 'Fornecedor Atualizado', new Date(), new Date());
    const result = await repo.update(fornecedor);

    expect(mockPrisma.fornecedor.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { ni: '12345678000199', razaoSocial: 'Fornecedor Atualizado' },
    });
    expect(result.razaoSocial).toBe('Fornecedor Atualizado');
  });
});
