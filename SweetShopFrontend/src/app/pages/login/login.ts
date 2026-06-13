import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  authMode: 'login' | 'register' = 'login';

  loginForm = {
    email: '',
    password: ''
  };

  registerForm = {
    nombre: '',
    email: '',
    password: ''
  };

  login(): void {
    this.authService.login(this.loginForm.email, this.loginForm.password).subscribe({
      next: (response) => {
        this.notify.show(`Bienvenido, ${response.user.nombre}.`, 'welcome');
        this.router.navigateByUrl(this.returnUrl);
      },
      error: () => this.notify.show('Credenciales invalidas.', 'error')
    });
  }

  register(): void {
    this.authService
      .register(this.registerForm.nombre, this.registerForm.email, this.registerForm.password)
      .subscribe({
        next: (response) => {
          this.notify.show(`Bienvenido, ${response.user.nombre}.`, 'welcome');
          this.router.navigateByUrl(this.returnUrl);
        },
        error: (error) => this.notify.show(error.error?.error || 'No se pudo registrar.', 'error')
      });
  }

  private get returnUrl(): string {
    return this.route.snapshot.queryParamMap.get('returnUrl') || '/catalog';
  }
}
