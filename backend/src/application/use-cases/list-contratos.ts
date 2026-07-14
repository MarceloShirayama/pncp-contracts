import type { Contrato } from '../../domain/entities/contrato';
import type { ContratoFilters, ContratoRepository } from '../../domain/repositories/contrato-repository';

export interface ListContratosResult {
  data: Contrato[];
  total: number;
  pagina: number;
  limite: number;
}

export class ListContratosUseCase {
  constructor(private readonly contratoRepo: ContratoRepository) {}

  async execute(filters: ContratoFilters = {}): Promise<ListContratosResult> {
    const pagina = filters.pagina ?? 1;
    const limite = filters.limite ?? 20;
    const result = await this.contratoRepo.findWithFilters({
      ...filters,
      pagina,
      limite,
    });
    return { data: result.data, total: result.total, pagina, limite };
  }
}
