# Ice Ice Baby Computer

E-commerce / punto de venta de componentes y periféricos de PC.
Frontend en Angular 17+ (standalone components, signals), Tailwind CSS + SCSS,
GSAP para animaciones del hero, RxJS para flujos 异步.

## Stack

- **Framework:** Angular 21 (standalone, signals, zoneless-ready)
- **Estilos:** Tailwind CSS + SCSS (glassmorphism, hielo, partículas canvas)
- **Animaciones:** GSAP (ScrollTrigger + timelines para el hero)
- **Estado:** Signals + RxJS (sin libs externas)
- **Forms:** Reactive Forms con validación dinámica según categoría de producto
- **Backend:** API REST bajo `http://localhost:8080` (ver `src/environments/`)

## Cómo levantar

```bash
npm install
npm start
```

Servidor dev: `http://localhost:4200/`

> Para login, recordá tener el backend corriendo en `http://localhost:8080@login`.
> Conviene subir clips cortos `.mp4` a `src/media/` (loop/muted) para el hero.

## Build

```bash
npm run build
```

## Estructura

```
src/
├─ app/                  → root component, config, routes
├─ core/
│  ├─ auth/              → AuthGuard, RoleGuard
│  ├─ interceptors/      → errorInterceptor (401/404/409) global
│  ├─ models/            → interfaces TS por entidad
│  └─ services/          → HttpService base + AuthService, Categorıa, ... ,
├─ shared/
│  ├─ components/        → Button, Card, Modal, Badge, Loader, Toast,
│  │                       IceParticles, CrackedIceDivider, Header, Footer,
│  │                       ProductoCard, AdminHead, ShellLayout
│  ├─ layout/
│  ├─ pipes/             → PrecioPipe
│  └─ directives/        → (vacíos)
├─ features/
│  ├─ landing/           → hero animado GSAP (5 bloques → filmstrip)
│  ├─ catalogo/          → grid + filtros + búsqueda
│  ├─ producto-detalle/  → detalle con ficha técnica
│  ├─ carrito-checkout/  → carrito + checkout + POST /ventas
│  ├─ auth/              → login
│  ├─ admin/
│  │   ├─ categorias/
│  │   ├─ proveedores/
│  │   ├─ productos/     → form producto con ficha técnica dinámica
│  │   └─ usuarios/
│  ├─ clientes/
│  └─ ventas/
├─ media/                → videos mp4 locales para el hero
└─ styles.scss           → tokens + Tailwind layers + utilidades .ice-*
```

## Sistema de diseño

Paleta "Ice Ice Baby Computer":

| Token CSS | Hex | Uso |
|---|---|---|
| `--ice-base` | `#F5F8FA` | fondo base |
| `--ice-card` | `#F0F4F8` | cards |
| `--ice-accent` | `#3498DB` | botones, enlaces, precio |
| `--ice-soft` | `#E0F7FA` | hover, chips |
| `--ice-border` | `#D1D9E0` | bordes de card y divisores |
| `--ice-text` | `#2C3E50` | texto principal |
| `--ice-text-muted` | `#7F8C8D` | texto secundario |

Efectos visuales clave:

- **Glassmorphism** en navbar, modals y cards destacadas (`.ice-glass`)
- **Partículas de hielo** en canvas de fondo (densidad baja, 35 partículas)
- **Grietas de hielo** SVG decorativas como divisores (`<app-cracked-ice>`)
- **Sombras azuladas:** `--ice-shadow-sm/md/lg`

## Roles y permisos

| Ruta | Permite | Guard |
|---|---|---|
| `/` `/catalogo` `/producto/:id` `/login` `/demo` | público | — |
| `/carrito` `/checkout` | autenticados | `AuthGuard` |
| `/admin/**` | ADMIN | `AuthGuard` + `RoleGuard(['ADMIN'])` |
| `/clientes` `/ventas` | ADMIN o VENDEDOR | `AuthGuard` + Roles |

## Endpoints consumidos

`POST /login`, `GET|POST|DELETE /categorias`, `GET|POST|DELETE /proveedores`,
`GET|POST|PUT|DELETE /productos`, `GET|POST|DELETE /clientes`,
`GET|POST /usuarios`, `GET|POST|DELETE /ventas`.

El `errorInterceptor` global interpreta:
- `401` → logout + redirect a `/login` + toast
- `404` → toast "recurso no encontrado"
- `409` → toast con el `message` que trae el backend (ej. stock insuficiente)
- `0/5xx` → toast genérico de red/servidor

## Notas

- Los imports dinámicos de rutas usan extensión `.ts` explícita (esbuild con
  `module: preserve` lo requiere).
- SSR desactivado (no ayuda en una tienda con GSAP + carrito en localStorage).
- El paciente de Ficha técnica de producto se construye dinámicamente según
  el slug de la categoría elegida, ver `features/admin/productos/ficha-tecnica.map.ts`.
