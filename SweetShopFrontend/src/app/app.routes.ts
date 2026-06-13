import { Routes } from '@angular/router';
import { CartComponent } from './pages/cart/cart';
import { CatalogComponent } from './pages/catalog/catalog';
import { CheckoutComponent } from './pages/checkout/checkout';
import { FavoritesComponent } from './pages/favorites/favorites';
import { HomeComponent } from './pages/home/home';
import { LoginComponent } from './pages/login/login';
import { OrdersComponent } from './pages/orders/orders';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalog', component: CatalogComponent, canActivate: [authGuard] },
  { path: 'favorites', component: FavoritesComponent, canActivate: [authGuard] },
  { path: 'cart', component: CartComponent, canActivate: [authGuard] },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'orders', component: OrdersComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: '' }
];
