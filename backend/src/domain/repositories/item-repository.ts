import type { Item } from '../entities/item';

export interface ItemRepository {
  findByContrato(contratoId: number): Promise<Item[]>;
  save(item: Item): Promise<Item>;
  update(item: Item): Promise<Item>;
}
