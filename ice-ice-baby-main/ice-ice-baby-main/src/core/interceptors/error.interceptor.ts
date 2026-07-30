import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Interceptor central de errores HTTP.
 *  - 401: limpia la sesión y redirige a /login
 *  - 404: emite toast 'recurso no encontrado'
 *  - 409: muestra el mensaje devuelto por el backend (ej. stock insuficiente,
 *         categoría con productos asociados)
 *  - 0/5xx: mensaje genérico de red/servidor
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService, { optional: true });
  const toast = inject(ToastService, { optional: true });

  return next(req).pipe(
    catchError((err) => {
      const status = err?.status ?? 0;
      const backendMsg: string | undefined = err?.error?.message ?? err?.error?.error;

      if (status === 401) {
        auth?.logout();
        toast?.show('Tu sesión ha expirado. Volvé a iniciar sesión.', 'error');
        router.navigate(['/login']);
      } else if (status === 404) {
        const msg = backendMsg ?? 'Recurso no encontrado.';
        toast?.show(msg, 'error');
      } else if (status === 409) {
        const msg = backendMsg ?? 'Conflicto con el recurso solicitado.';
        toast?.show(msg, 'warning');
      } else if (status === 0) {
        toast?.show('No se pudo conectar con el servidor.', 'error');
      } else if (status >= 500) {
        toast?.show('Error del servidor. Intentá de nuevo más tarde.', 'error');
      } else if (backendMsg) {
        toast?.show(backendMsg, 'error');
      }

      return throwError(() => err);
    }),
  );
};
