import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { NotifyService } from '../../services/notify.service';
import { ProductsService } from '../../services/products.service';
import { Product } from '../../models/product';

@Component({
  selector: 'app-catalog',
  imports: [CommonModule],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss'
})
export class CatalogComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly cartService = inject(CartService);
  readonly favoritesService = inject(FavoritesService);
  private readonly notify = inject(NotifyService);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productsService.getCatalog().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.show('No se pudo cargar el catalogo.', 'error');
      }
    });
  }

  addToCart(product: Product): void {
    if (product.stock <= 0) {
      this.notify.show('Este producto no tiene stock disponible.', 'error');
      return;
    }

    this.cartService.addProduct(product);
    this.notify.show(`${product.name} agregado al carrito.`, 'success');
  }

  toggleFavorite(product: Product): void {
    const added = this.favoritesService.toggle(product);
    this.notify.show(
      added ? `${product.name} agregado a favoritos.` : `${product.name} eliminado de favoritos.`,
      added ? 'success' : 'info'
    );
  }
}
