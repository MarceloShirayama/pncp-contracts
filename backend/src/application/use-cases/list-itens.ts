import type { ItemFilters, ItemRepository, ItemRow } from '../../domain/repositories/item-repository';

export interface ListItensResult {
  data: ItemRow[];
  total: number;
  pagina: number;
  limite: number;
}

export class ListItensUseCase {
  constructor(private readonly itemRepo: ItemRepository) {}

  async execute(filters: ItemFilters = {}): Promise<ListItensResult> {
    const pagina = filters.pagina ?? 1;
    const limite = filters.limite ?? 20;
    const result = await this.itemRepo.findWithFilters({
      ...filters,
      pagina,
      limite,
    });
    return { data: result.data, total: result.total, pagina, limite };
  }
}
