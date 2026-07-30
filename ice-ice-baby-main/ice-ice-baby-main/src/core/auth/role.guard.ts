import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService, Rol } from '../services/auth.service';

/**
 * Verifica rol: pasar `roles` permitidos.
 *   const roleGuard = RoleGuard(['ADMIN']);
 */
export function RoleGuard(roles: Rol[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const current = auth.rol();
    if (current && roles.includes(current)) return true;
    // Si está logueado pero sin permiso, lo mandamos al catálogo (solo lectura).
    if (auth.isLoggedIn()) return router.createUrlTree(['/catalogo']);
    return router.createUrlTree(['/login']);
  };
}
