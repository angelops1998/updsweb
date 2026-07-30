# Documentación — Base de datos `tienda_informatica`

## Descripción general

Base de datos relacional desarrollada en **PostgreSQL** para el sistema de gestión de un
local de informática dedicado a la venta de computadoras, componentes e insumos
informáticos. Cubre el circuito básico del negocio: catálogo de productos organizado por
categorías y proveedores, registro de clientes, usuarios del sistema con roles, y registro
de ventas con su detalle (esquema maestro–detalle).

Toda la base se entrega en **un único archivo** (`tienda_informatica.sql`) que crea la base,
las tablas, una vista y carga el catálogo completo del local: 9 categorías, 2 proveedores y
85 productos con imagen y ficha técnica, más clientes, usuarios y ventas de ejemplo.

## Estructura de la base

La base tiene 7 tablas y 1 vista:

| Tabla | Descripción |
|---|---|
| `categoria` | Rubros de los productos (procesadores, placas de video, memorias, gabinetes…). Cada uno tiene un `slug` que el front-end usa en las URLs del catálogo. |
| `proveedor` | Proveedores a los que se les compra la mercadería, con datos de contacto. |
| `producto` | Catálogo de artículos: nombre, descripción, precio, stock, imagen, ficha técnica, y referencias a su categoría y proveedor. |
| `cliente` | Clientes del local, con DNI, email único, teléfono y dirección. |
| `usuario` | Usuarios del sistema (para el login), con rol `ADMIN` o `VENDEDOR`. |
| `venta` | Cabecera de cada venta: fecha, cliente, usuario que la registró y total. |
| `detalle_venta` | Renglones de cada venta: producto, cantidad, precio unitario y subtotal. |

**Vista `v_ventas_detalle`**: devuelve cada renglón de venta ya "armado" (fecha, nombre del
cliente, producto, cantidad, precio y subtotal), útil para reportes sin escribir los JOIN.

## Relaciones

- Un `producto` pertenece a una `categoria` (obligatorio) y a un `proveedor` (opcional).
- Una `venta` pertenece a un `cliente` y fue registrada por un `usuario`.
- Una `venta` tiene uno o más `detalle_venta`; cada detalle referencia un `producto`.
- Si se elimina una venta, sus detalles se eliminan automáticamente (`ON DELETE CASCADE`).

## Cómo ejecutar el script

Desde la terminal, con PostgreSQL instalado:

```bash
psql -U postgres -f tienda_informatica.sql
```

El script puede ejecutarse más de una vez: arranca con `DROP DATABASE IF EXISTS`, por lo
que cada ejecución deja la base recién creada y con los datos de ejemplo.

## Datos incluidos

- **9 categorías** con su slug (procesadores, tarjetas gráficas, placas madre, memorias,
  almacenamiento, fuentes, refrigeración, gabinetes y periféricos).
- **2 proveedores** y **85 productos** reales del catálogo, cada uno con su imagen y su
  ficha técnica.
- **4 clientes**, **3 usuarios** del sistema (1 administrador y 2 vendedores) y **3 ventas**
  completas cuyos totales se calculan a partir de sus renglones.

Usuarios de prueba para el login:

| Email | Clave | Rol |
|---|---|---|
| `admin@iceicebaby.com` | `admin123` | ADMIN |
| `jlopez@iceicebaby.com` | `vendedor123` | VENDEDOR |
| `mgarcia@iceicebaby.com` | `vendedor123` | VENDEDOR |

Consultas rápidas para verificar que todo cargó bien:

```sql
SELECT COUNT(*) FROM producto;
SELECT * FROM v_ventas_detalle;
```

## Aclaraciones

1. **Ejecución desde pgAdmin**: las líneas `DROP DATABASE`, `CREATE DATABASE` y `\c` son
   para ejecutar el archivo con `psql` desde la terminal. Si se usa pgAdmin, hay que crear
   primero la base `tienda_informatica` a mano, abrir el Query Tool sobre esa base y
   ejecutar el script desde la sección "TABLAS" en adelante, porque `\c` es un comando
   propio de psql.

2. **Decisiones de diseño**: el `subtotal` de `detalle_venta` es una **columna generada**
   (`GENERATED ALWAYS AS (cantidad * precio_unitario) STORED`), es decir que la base lo
   calcula sola y no puede quedar inconsistente. La ficha técnica de los productos se
   guarda en una columna **JSONB**, porque cada rubro tiene atributos distintos (un
   procesador tiene núcleos y socket; una fuente, potencia y certificación) y así no hace
   falta una tabla de columnas vacías por cada tipo. Hay restricciones `CHECK` que impiden
   precios y cantidades negativas o stock menor a cero, y `ON DELETE CASCADE` para que al
   borrar una venta se borren sus renglones. Las claves de los usuarios están en texto
   plano únicamente porque se trata de un trabajo de evaluación; en una aplicación real se
   almacenarían hasheadas (por ejemplo con bcrypt) desde el back-end.
