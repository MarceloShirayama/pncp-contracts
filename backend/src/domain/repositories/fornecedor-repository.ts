import type { Fornecedor } from '../entities/fornecedor';

export interface FornecedorRepository {
  findById(id: number): Promise<Fornecedor | null>;
  findByNi(ni: string): Promise<Fornecedor | null>;
  save(fornecedor: Fornecedor): Promise<Fornecedor>;
}
