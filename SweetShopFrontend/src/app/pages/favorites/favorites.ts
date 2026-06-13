import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { NotifyService } from '../../services/notify.service';
import { Product } from '../../models/product';

@Component({
  selector: 'app-favorites',
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss'
})
export class FavoritesComponent {
  readonly favoritesService = inject(FavoritesService);
  private readonly cartService = inject(CartService);
  private readonly notify = inject(NotifyService);

  addToCart(product: Product): void {
    if (product.stock <= 0) {
      this.notify.show('Este producto no tiene stock disponible.', 'error');
      return;
    }

    this.cartService.addProduct(product);
    this.notify.show(`${product.name} agregado al carrito.`, 'success');
  }

  remove(product: Product): void {
    this.favoritesService.remove(product.id);
    this.notify.show(`${product.name} eliminado de favoritos.`, 'info');
  }
}
