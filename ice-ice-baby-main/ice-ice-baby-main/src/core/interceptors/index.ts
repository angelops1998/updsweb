import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { errorInterceptor } from './error.interceptor';

/**
 * Proveedores de los interceptores HTTP de la app.
 * Usa la forma funcional (`withInterceptors`) estándar en Angular 17+.
 */
export const httpInterceptorProviders: EnvironmentProviders = makeEnvironmentProviders([
  provideHttpClient(withInterceptors([errorInterceptor])),
]);
