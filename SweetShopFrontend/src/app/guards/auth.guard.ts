import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotifyService);

  if (authService.currentUser()) {
    return true;
  }

  notify.show('Inicia sesion o registrate para continuar.', 'info');
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
