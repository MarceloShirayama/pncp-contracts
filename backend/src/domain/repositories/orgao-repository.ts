import { Orgao } from '../entities/orgao';

export interface OrgaoRepository {
  findByCnpj(cnpj: string): Promise<Orgao | null>;
  save(orgao: Orgao): Promise<Orgao>;
}
