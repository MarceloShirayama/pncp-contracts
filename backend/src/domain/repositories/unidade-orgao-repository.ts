import type { UnidadeOrgao } from '../entities/unidade-orgao';

export interface UnidadeOrgaoRepository {
  findById(id: number): Promise<UnidadeOrgao | null>;
  findByOrgaoAndCodigo(orgaoId: number, codigoUnidade: string): Promise<UnidadeOrgao | null>;
  save(unidade: UnidadeOrgao): Promise<UnidadeOrgao>;
  search(query: string): Promise<UnidadeOrgao[]>;
}
