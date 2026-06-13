import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { NotifyService } from '../../services/notify.service';
import { OrdersService } from '../../services/orders.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class CheckoutComponent {
  readonly cart = inject(CartService);
  readonly saving = signal(false);
  private readonly ordersService = inject(OrdersService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  form = {
    name: '',
    phone: '',
    address: '',
    delivery_type: 'Recoger en tienda',
    payment_method: 'Tarjeta',
    card_name: '',
    card_number: '',
    card_expiration: '',
    card_cvv: ''
  };

  get requiresAddress(): boolean {
    return this.form.delivery_type === 'Entrega a domicilio';
  }

  get isTransferPayment(): boolean {
    return this.form.payment_method === 'Transferencia';
  }

  get isCardPayment(): boolean {
    return this.form.payment_method === 'Tarjeta';
  }

  submit(): void {
    if (this.cart.items().length === 0) {
      this.notify.show('Agrega productos al carrito antes de hacer el pedido.', 'error');
      return;
    }

    if (!this.form.name || !this.form.phone) {
      this.notify.show('Completa los datos del cliente.', 'error');
      return;
    }

    if (this.requiresAddress && !this.form.address) {
      this.notify.show('Agrega la direccion de entrega.', 'error');
      return;
    }

    if (
      this.isCardPayment &&
      (!this.form.card_name || !this.form.card_number || !this.form.card_expiration || !this.form.card_cvv)
    ) {
      this.notify.show('Completa los datos de la tarjeta.', 'error');
      return;
    }

    this.saving.set(true);
    this.ordersService.createOrder({
      customer: {
        name: this.form.name,
        phone: this.form.phone,
        address: this.requiresAddress ? this.form.address : 'Recoger en tienda'
      },
      delivery_type: this.form.delivery_type,
      payment_method: this.form.payment_method,
      items: this.cart.items().map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.cart.clear();
        this.notify.show('Pago registrado correctamente.', 'success');
        this.router.navigate(['/orders']);
      },
      error: (error) => {
        this.saving.set(false);
        this.notify.show(error.error?.error || 'No se pudo registrar el pedido.', 'error');
      }
    });
  }
}
