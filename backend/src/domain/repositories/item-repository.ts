import type { Item } from '../entities/item';

export interface ItemRepository {
  findById(id: number): Promise<Item | null>;
  findByContrato(contratoId: number): Promise<Item[]>;
  save(item: Item): Promise<Item>;
  update(item: Item): Promise<Item>;
}
