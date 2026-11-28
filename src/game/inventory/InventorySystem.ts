import { ITEMS_DATA } from '../../data/items';
import { InventoryItem } from '../../types/game';

export class InventorySystem {
  private items: string[] = [];

  public reset(initialIds: string[] = ['el_feneri']): void {
    this.items = [...initialIds];
  }

  public addItem(id: string): boolean {
    if (!ITEMS_DATA[id]) return false;
    if (this.items.includes(id)) return false;
    this.items.push(id);
    return true;
  }

  public removeItem(id: string): void {
    this.items = this.items.filter((item) => item !== id);
  }

  public hasItem(id: string): boolean {
    return this.items.includes(id);
  }

  public getItemIds(): string[] {
    return [...this.items];
  }

  public getItems(): InventoryItem[] {
    return this.items
      .map((id) => ITEMS_DATA[id])
      .filter((item): item is InventoryItem => Boolean(item));
  }
}
