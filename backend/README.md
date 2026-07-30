# Backend — Ice Ice Baby Computer

API REST del trabajo práctico de desarrollo full stack.
**Stack**: Python + FastAPI + SQLAlchemy + PostgreSQL, servido con Uvicorn.

Le da servicio al front-end en Angular que está en `../ice-ice-baby-main`.

## Requisitos

- Python 3.11 o superior
- PostgreSQL con la base `tienda_informatica` ya creada
  (ejecutar antes el script `../tienda_informatica.sql`)

## Cómo levantarlo

```bash
cd backend

# 1. Crear el entorno virtual e instalar dependencias (solo la primera vez)
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 2. Configurar la conexión a la base (ajustar usuario/clave si hace falta)
export DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/tienda_informatica"

# 3. Arrancar el servidor EN EL PUERTO 8080
.venv/bin/uvicorn app.main:app --reload --port 8080
```

> **Importante**: el puerto tiene que ser el **8080**, porque es el que el
> front-end tiene configurado en `src/environments/environment.ts`. Si se
> levanta en otro puerto, la aplicación no encuentra la API.

La API queda en `http://localhost:8080`.
**Documentación interactiva** (para probar todos los endpoints desde el navegador):
`http://localhost:8080/docs`

CORS está abierto, así que el front puede llamar a la API desde su puerto
(el 4200 de Angular) sin configuración extra.

## Formato de los datos

La base usa nombres con guión bajo (`imagen_url`, `precio_unitario`) y el
front-end usa camelCase (`imagenUrl`, `precioUnitario`). La traducción la hace
Pydantic automáticamente en `schemas.py` mediante un `alias_generator`, así que:

- **La API responde siempre en camelCase**, que es lo que esperan los modelos
  de TypeScript del front (`src/core/models/index.ts`).
- **Al recibir datos acepta las dos formas**, por si se prueba desde `/docs`.

Además, cada recurso se identifica con `id` (no `id_producto` ni `id_venta`),
que es como lo nombra el front.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/login` | Login. Body: `{"email": "...", "password": "..."}`. Devuelve `{usuario, token}` o 401. |
| GET | `/categorias` | Lista de categorías (con `slug` y `fichaTecnica`). |
| POST | `/categorias` | Crear categoría (si no se manda `slug`, se genera del nombre). |
| DELETE | `/categorias/{id}` | Eliminar (409 si tiene productos). |
| GET | `/proveedores` | Lista de proveedores. |
| POST | `/proveedores` | Crear proveedor. |
| DELETE | `/proveedores/{id}` | Eliminar (409 si tiene productos). |
| GET | `/productos` | Catálogo. Filtros: `?categoria=<slug>`, `?q=<texto>`, `?orden=<criterio>`. |
| GET | `/productos/{id}` | Un producto con su categoría, proveedor y ficha técnica. |
| POST | `/productos` | Crear producto. |
| PUT | `/productos/{id}` | Actualizar (se mandan solo los campos a cambiar). |
| DELETE | `/productos/{id}` | Eliminar (409 si aparece en ventas). |
| GET | `/clientes` | Lista de clientes. |
| GET | `/clientes/{id}` | Un cliente. |
| POST | `/clientes` | Crear cliente. |
| DELETE | `/clientes/{id}` | Eliminar (409 si tiene ventas). |
| GET | `/usuarios` | Lista de usuarios (sin claves). |
| POST | `/usuarios` | Crear usuario (`rol`: `ADMIN` o `VENDEDOR`). |
| GET | `/ventas` | Lista de ventas (más recientes primero) con cliente, vendedor e items. |
| GET | `/ventas/{id}` | Una venta completa. |
| POST | `/ventas` | Registrar una venta (ver abajo). |
| DELETE | `/ventas/{id}` | Anular venta y sus renglones. |

### Filtros del catálogo

- `categoria`: el **slug** de una categoría (`procesador_cpu`,
  `tarjeta_grafica_gpu`, …), un **grupo del menú** (`placas-madre-memorias`,
  `refrigeracion-fuentes-gabinetes`, `tarjetas-graficas`, `procesadores`,
  `perifericos`) o el id numérico.
- `q`: texto a buscar en el nombre y la descripción.
- `orden`: `precio-asc`, `precio-desc`, `nombre-asc`, `nombre-desc`, `nuevos`.

## Cómo registrar una venta

El front manda **solo los productos y cantidades**; el backend toma el precio
actual de la base, controla y descuenta stock, y calcula el total. Todo en una
transacción, así que si algo falla no queda nada a medias.

```json
POST /ventas
{
  "idCliente": 1,
  "idUsuario": 2,
  "items": [
    { "idProducto": 27, "cantidad": 2 },
    { "idProducto": 39, "cantidad": 1 }
  ]
}
```

Errores que el front contempla (su interceptor los muestra como toast):

- `404` — cliente, usuario o producto inexistente.
- `409` — stock insuficiente (el mensaje dice qué producto y cuánto hay).

Las respuestas de error incluyen la clave `message` además de `detail`, porque
el interceptor del front (`src/core/interceptors/error.interceptor.ts`) lee
`error.message` para mostrar el mensaje.

## Usuarios de prueba (cargados por el script SQL)

| Email | Clave | Rol |
|---|---|---|
| `admin@iceicebaby.com` | `admin123` | ADMIN |
| `jlopez@iceicebaby.com` | `vendedor123` | VENDEDOR |
| `mgarcia@iceicebaby.com` | `vendedor123` | VENDEDOR |

> Nota: el login compara la clave en texto plano porque así se carga en la base
> para la evaluación, y el `token` que devuelve es un valor al azar que sirve
> para que el flujo de sesión del front funcione, pero no se valida en cada
> pedido. En una aplicación real las claves irían hasheadas (bcrypt) y el token
> sería un JWT firmado que el backend verifica.

## Estructura del código

```
backend/
├── requirements.txt        # dependencias
└── app/
    ├── main.py             # app FastAPI, CORS, manejo de errores y routers
    ├── database.py         # conexión a PostgreSQL (DATABASE_URL)
    ├── models.py           # modelos SQLAlchemy (mapean las tablas del script SQL)
    ├── schemas.py          # esquemas Pydantic (traducción snake_case ↔ camelCase)
    └── routers/            # un archivo por recurso
        ├── categorias.py
        ├── proveedores.py
        ├── productos.py    # filtros por slug, búsqueda y orden
        ├── clientes.py
        ├── usuarios.py     # incluye /login
        └── ventas.py       # venta transaccional con control de stock
```
