# Cómo levantar el proyecto completo

Guía para poner a andar los tres pedazos del trabajo práctico: base de datos,
backend y front-end. Hay que abrir **dos terminales** y dejarlas corriendo.

## Antes de empezar (una sola vez)

Se necesita tener instalado:

- **PostgreSQL** (versión 14 o superior)
- **Python** 3.11 o superior
- **Node.js** 20 o superior (para el front-end en Angular)

---

## Paso 1 — Crear la base de datos

Desde la carpeta raíz del proyecto:

```bash
psql -U postgres -f tienda_informatica.sql
```

Eso crea la base `tienda_informatica` con las 7 tablas y carga el catálogo
completo: 9 categorías, 2 proveedores, 85 productos con imagen y ficha técnica,
4 clientes, 3 usuarios y 3 ventas de ejemplo.

Se puede volver a ejecutar cuando se quiera para dejar todo como al principio,
incluso con el backend levantado: el script cierra las conexiones abiertas antes
de borrar la base, y el backend se vuelve a conectar solo.

---

## Paso 2 — Levantar el backend (terminal 1)

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
export DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/tienda_informatica"
.venv/bin/uvicorn app.main:app --reload --port 8080
```

> El entorno virtual y el `pip install` solo hacen falta la primera vez.
> En `DATABASE_URL` hay que poner el usuario y la clave de PostgreSQL de cada uno.

La API queda en **http://localhost:8080** y su documentación interactiva en
**http://localhost:8080/docs**.

**El puerto tiene que ser el 8080**: es el que el front-end tiene configurado.

---

## Paso 3 — Levantar el front-end (terminal 2)

```bash
cd ice-ice-baby-main/ice-ice-baby-main
npm install
npm start
```

> El `npm install` solo hace falta la primera vez.

La aplicación queda en **http://localhost:4200**. Esa es la que se abre en el
navegador para la demostración.

---

## Usuarios para entrar al sistema

| Email | Clave | Rol | Qué ve |
|---|---|---|---|
| `admin@iceicebaby.com` | `admin123` | ADMIN | Panel de administración completo |
| `jlopez@iceicebaby.com` | `vendedor123` | VENDEDOR | Ventas y clientes |
| `mgarcia@iceicebaby.com` | `vendedor123` | VENDEDOR | Ventas y clientes |

---

## Recorrido sugerido para mostrar en la defensa

1. **Catálogo** (`/catalogo`): los 85 productos salen de PostgreSQL. Probar el
   filtro por categoría, el buscador y el orden por precio.
2. **Detalle de un producto**: la ficha técnica (núcleos, socket, TDP…) sale de
   la columna `ficha_tecnica` de tipo JSONB, distinta para cada rubro.
3. **Login** con el usuario administrador.
4. **Carrito y checkout**: agregar productos, elegir un cliente y confirmar.
   La venta se guarda en la base y **el stock se descuenta solo**.
5. **Ventas** (`/ventas`): aparece la venta recién hecha con su total.
6. **Admin → Productos**: dar de alta o editar un producto y verlo aparecer en
   el catálogo.
7. Para mostrar el control de stock: intentar comprar más unidades de las que
   hay. El backend responde con un error y el front muestra el aviso.

---

## Cómo está conectado todo

```
  Navegador
     │
     ▼
  Front-end Angular  ──── HTTP (JSON) ────►  Backend FastAPI  ────►  PostgreSQL
  localhost:4200                              localhost:8080         tienda_informatica
```

- El front-end tiene la dirección de la API en
  `src/environments/environment.ts` (`apiUrl: 'http://localhost:8080'`).
- El backend acepta pedidos desde cualquier origen (CORS abierto), por eso el
  front puede llamarlo desde otro puerto.
- El backend responde en camelCase (`imagenUrl`, `precioUnitario`) para que
  coincida con los modelos de TypeScript, aunque en la base las columnas se
  llamen `imagen_url` y `precio_unitario`.

---

## Si algo no anda

| Síntoma | Causa probable | Solución |
|---|---|---|
| El catálogo muestra productos pero no se guardan las ventas | El backend no está levantado | Revisar la terminal 1; el front tiene datos de respaldo para el catálogo, por eso igual se ven productos |
| "No se pudo conectar con el servidor" | El backend no corre o está en otro puerto | Levantarlo en el 8080 |
| El backend no arranca y dice que no puede conectar | La base no existe o el usuario/clave de `DATABASE_URL` está mal | Rehacer el paso 1 y revisar `DATABASE_URL` |
| Al reejecutar el script dice "is being accessed by other users" | Versión vieja del script | Usar el script actual, que cierra las conexiones antes de borrar la base |
| Las imágenes de los productos no se ven | Falta descomprimir `IMAGENES.zip` dentro de la carpeta del front | Descomprimirlo ahí y reiniciar `npm start` |
