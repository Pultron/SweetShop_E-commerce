import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

const STORAGE_KEY = 'sweetshop_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartItem[]>(this.loadCart());

  readonly items = this.itemsSignal.asReadonly();
  readonly totalItems = computed(() => this.itemsSignal().reduce((sum, item) => sum + item.quantity, 0));
  readonly total = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0)
  );

  addProduct(product: Product): void {
    const items = this.itemsSignal();
    const existing = items.find((item) => item.product.id === product.id);

    if (existing) {
      this.itemsSignal.set(
        items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, item.product.stock) }
            : item
        )
      );
    } else {
      this.itemsSignal.set([...items, { product, quantity: 1 }]);
    }

    this.saveCart();
  }

  updateQuantity(productId: number, quantity: number): void {
    const safeQuantity = Math.max(1, quantity);
    this.itemsSignal.set(
      this.itemsSignal().map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(safeQuantity, item.product.stock) }
          : item
      )
    );
    this.saveCart();
  }

  removeProduct(productId: number): void {
    this.itemsSignal.set(this.itemsSignal().filter((item) => item.product.id !== productId));
    this.saveCart();
  }

  clear(): void {
    this.itemsSignal.set([]);
    this.saveCart();
  }

  private loadCart(): CartItem[] {
    try {
      const rawCart = localStorage.getItem(STORAGE_KEY);
      return rawCart ? JSON.parse(rawCart) as CartItem[] : [];
    } catch {
      return [];
    }
  }

  private saveCart(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.itemsSignal()));
  }
}
