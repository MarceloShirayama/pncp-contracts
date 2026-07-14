import type { Orgao } from '../entities/orgao';

export interface OrgaoRepository {
  findById(id: number): Promise<Orgao | null>;
  findByCnpj(cnpj: string): Promise<Orgao | null>;
  save(orgao: Orgao): Promise<Orgao>;
}
