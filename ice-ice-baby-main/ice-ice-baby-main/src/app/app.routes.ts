import { Routes } from '@angular/router';

import { AuthGuard, AlreadyLoggedIn, RoleGuard } from '../core/auth';

/**
 * Todas las rutas usan `loadComponent` con extension `.ts` para que esbuild
 * (con `module: preserve`) las resuelva correctamente y haga code-splitting
 * por chunk de ruta. Las guards se mantienen como imports estáticos.
 *
 * Los imports dinámicos van sin `then` (Angular 21 lo acepta también con el
 * `default` export pattern, pero usamos `export class` por consistencia).
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../features/landing/landing.component').then((m) => m.Landing),
    title: 'Ice Ice Baby Computer',
  },
  {
    path: 'demo',
    loadComponent: () => import('../features/demo/demo.component').then((m) => m.Demo),
    title: 'Demo · Sistema de diseño',
  },
  {
    path: 'catalogo',
    loadComponent: () =>
      import('../features/catalogo/catalogo.component').then((m) => m.Catalogo),
    title: 'Catálogo',
  },
  {
    path: 'producto/:id',
    loadComponent: () =>
      import('../features/producto-detalle/producto-detalle.component').then(
        (m) => m.ProductoDetalle,
      ),
    title: 'Producto',
  },
  {
    path: 'login',
    loadComponent: () => import('../features/auth/login.component').then((m) => m.Login),
    title: 'Iniciar sesión',
    canActivate: [AlreadyLoggedIn],
  },
  {
    path: 'carrito',
    loadComponent: () =>
      import('../features/carrito-checkout/carrito.component').then((m) => m.Carrito),
    title: 'Carrito',
    canActivate: [AuthGuard],
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('../features/carrito-checkout/checkout.component').then((m) => m.Checkout),
    title: 'Checkout',
    canActivate: [AuthGuard],
  },
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard(['ADMIN'])],
    children: [
      {
        path: 'categorias',
        loadComponent: () =>
          import('../features/admin/categorias/categorias.component').then((m) => m.Categorias),
        title: 'Admin · Categorías',
      },
      {
        path: 'proveedores',
        loadComponent: () =>
          import('../features/admin/proveedores/proveedores.component').then(
            (m) => m.Proveedores,
          ),
        title: 'Admin · Proveedores',
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('../features/admin/productos/productos.component').then((m) => m.Productos),
        title: 'Admin · Productos',
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('../features/admin/usuarios/usuarios.component').then((m) => m.Usuarios),
        title: 'Admin · Usuarios',
      },
    ],
  },
  {
    path: 'clientes',
    loadComponent: () =>
      import('../features/clientes/clientes.component').then((m) => m.Clientes),
    title: 'Clientes',
    canActivate: [AuthGuard, RoleGuard(['ADMIN', 'VENDEDOR'])],
  },
  {
    path: 'ventas',
    loadComponent: () =>
      import('../features/ventas/ventas.component').then((m) => m.Ventas),
    title: 'Ventas',
    canActivate: [AuthGuard, RoleGuard(['ADMIN', 'VENDEDOR'])],
  },
  { path: '**', redirectTo: '' },
];
