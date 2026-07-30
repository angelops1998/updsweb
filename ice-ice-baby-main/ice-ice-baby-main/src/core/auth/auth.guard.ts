import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/**
 * Protege rutas que requieren sesión iniciada.
 */
export const AuthGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login']);
};

/**
 * Redirige desde /login si ya hay sesión iniciada.
 */
export const AlreadyLoggedIn: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) return true;
  const rol = auth.rol();
  return router.createUrlTree([rol === 'ADMIN' ? '/admin/productos' : '/ventas']);
};
