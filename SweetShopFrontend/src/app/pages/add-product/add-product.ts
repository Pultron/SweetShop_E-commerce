import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryOption, Product, ProductForm } from '../../models/product';
import { NotifyService } from '../../services/notify.service';
import { ProductsService } from '../../services/products.service';

const EMPTY_FORM: ProductForm = {
  name: '',
  description: '',
  price: 0,
  image_url: '',
  stock: 0,
  category_id: 1
};

@Component({
  selector: 'app-add-product',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-product.html',
  styleUrl: './add-product.scss'
})
export class AddProductComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly notify = inject(NotifyService);

  readonly products = signal<Product[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly loading = signal(false);

  readonly categories: CategoryOption[] = [
    { id: 1, name: 'Pasteles' },
    { id: 2, name: 'Cheesecakes' },
    { id: 3, name: 'Cupcakes' },
    { id: 4, name: 'Galletas' },
    { id: 5, name: 'Pays' },
    { id: 6, name: 'Brownies' }
  ];

  form: ProductForm = { ...EMPTY_FORM };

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
        this.notify.show('No se pudieron cargar productos.', 'error');
      }
    });
  }

  save(): void {
    if (!this.form.name || !this.form.description || !this.form.image_url) {
      this.notify.show('Completa nombre, descripcion e imagen.', 'error');
      return;
    }

    if (Number(this.form.price) <= 0 || Number(this.form.stock) < 0) {
      this.notify.show('Precio y stock deben ser validos.', 'error');
      return;
    }

    const payload: ProductForm = {
      name: this.form.name,
      description: this.form.description,
      image_url: this.form.image_url,
      price: Number(this.form.price),
      stock: Number(this.form.stock),
      category_id: Number(this.form.category_id)
    };

    const id = this.editingId();
    const request = id
      ? this.productsService.updateProduct(id, payload)
      : this.productsService.createProduct(payload);

    request.subscribe({
      next: () => {
        this.notify.show(id ? 'Producto actualizado.' : 'Producto agregado.', 'success');
        this.resetForm();
        this.loadProducts();
      },
      error: (error) => {
        this.notify.show(error.error?.error || 'No se pudo guardar el producto.', 'error');
      }
    });
  }

  edit(product: Product): void {
    this.editingId.set(product.id);
    this.form = {
      name: product.name,
      description: product.description,
      price: Number(product.price),
      image_url: product.image_url,
      stock: Number(product.stock),
      category_id: Number(product.category_id)
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(product: Product): void {
    const confirmed = window.confirm(`Eliminar ${product.name}?`);

    if (!confirmed) {
      return;
    }

    this.productsService.deleteProduct(product.id).subscribe({
      next: () => {
        this.notify.show('Producto eliminado.', 'info');
        this.loadProducts();
      },
      error: (error) => {
        this.notify.show(error.error?.error || 'No se pudo eliminar el producto.', 'error');
      }
    });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form = { ...EMPTY_FORM };
  }
}
