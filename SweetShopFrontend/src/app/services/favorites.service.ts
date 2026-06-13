import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product';

const STORAGE_KEY = 'sweetshop_favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoritesSignal = signal<Product[]>(this.loadFavorites());
  readonly favorites = this.favoritesSignal.asReadonly();

  isFavorite(productId: number): boolean {
    return this.favoritesSignal().some((product) => product.id === productId);
  }

  toggle(product: Product): boolean {
    if (this.isFavorite(product.id)) {
      this.favoritesSignal.set(this.favoritesSignal().filter((item) => item.id !== product.id));
      this.saveFavorites();
      return false;
    }

    this.favoritesSignal.set([...this.favoritesSignal(), product]);
    this.saveFavorites();
    return true;
  }

  remove(productId: number): void {
    this.favoritesSignal.set(this.favoritesSignal().filter((item) => item.id !== productId));
    this.saveFavorites();
  }

  private loadFavorites(): Product[] {
    try {
      const rawFavorites = localStorage.getItem(STORAGE_KEY);
      return rawFavorites ? JSON.parse(rawFavorites) as Product[] : [];
    } catch {
      return [];
    }
  }

  private saveFavorites(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.favoritesSignal()));
  }
}
