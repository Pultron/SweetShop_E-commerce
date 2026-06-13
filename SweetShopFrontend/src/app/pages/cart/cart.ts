import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent {
  readonly cart = inject(CartService);
  private readonly notify = inject(NotifyService);

  updateQuantity(productId: number, quantity: number): void {
    this.cart.updateQuantity(productId, Number(quantity));
  }

  remove(productId: number): void {
    this.cart.removeProduct(productId);
    this.notify.show('Producto eliminado del carrito.', 'info');
  }
}
