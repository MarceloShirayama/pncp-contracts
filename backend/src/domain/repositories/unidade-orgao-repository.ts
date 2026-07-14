import { UnidadeOrgao } from '../entities/unidade-orgao';

export interface UnidadeOrgaoRepository {
  findByOrgaoAndCodigo(orgaoId: number, codigoUnidade: string): Promise<UnidadeOrgao | null>;
  save(unidade: UnidadeOrgao): Promise<UnidadeOrgao>;
}
