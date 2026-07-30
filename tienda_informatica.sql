-- ============================================================
--  BASE DE DATOS: tienda_informatica
--  Sistema de ventas para un local de informática
--  (computadoras, componentes e insumos informáticos)
--
--  Motor: PostgreSQL
--  Trabajo práctico — Desarrollo full stack
--
--  CÓMO EJECUTARLO (desde la terminal):
--      psql -U postgres -f tienda_informatica.sql
--
--  Se puede volver a ejecutar cuando se quiera: borra la base y la
--  vuelve a crear con los datos originales.
--
--  Si usan pgAdmin: crear primero la base "tienda_informatica"
--  a mano, abrir el Query Tool sobre esa base y ejecutar desde
--  la sección "TABLAS" en adelante (las líneas DROP/CREATE
--  DATABASE y \c solo funcionan en psql).
-- ============================================================

-- PostgreSQL no permite borrar una base que está en uso. Si el backend
-- quedó corriendo, sus conexiones bloquean el DROP de abajo, así que
-- primero se cierran. (Si la base todavía no existe, no hace nada.)
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE datname = 'tienda_informatica' AND pid <> pg_backend_pid();

DROP DATABASE IF EXISTS tienda_informatica;
CREATE DATABASE tienda_informatica;

\c tienda_informatica

-- ============================================================
--  TABLAS
-- ============================================================

CREATE TABLE categoria (
    id_categoria       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre             VARCHAR(60) NOT NULL UNIQUE,
    -- Identificador corto y sin acentos, usado por el front-end en las URLs
    -- del catálogo (por ejemplo /catalogo?categoria=procesador_cpu).
    slug               VARCHAR(60) NOT NULL UNIQUE,
    -- Indica qué plantilla de ficha técnica corresponde a esta categoría.
    ficha_tecnica_tipo VARCHAR(60)
);

CREATE TABLE proveedor (
    id_proveedor  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        VARCHAR(100) NOT NULL,
    telefono      VARCHAR(20),
    email         VARCHAR(100),
    direccion     VARCHAR(150)
);

CREATE TABLE producto (
    id_producto   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        VARCHAR(150) NOT NULL,
    descripcion   TEXT,
    precio        NUMERIC(12,2) NOT NULL CHECK (precio > 0),
    stock         INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    imagen_url    VARCHAR(255),
    id_categoria  INT NOT NULL REFERENCES categoria (id_categoria),
    id_proveedor  INT REFERENCES proveedor (id_proveedor),
    -- Especificaciones técnicas variables según la categoría (núcleos de un
    -- procesador, VRAM de una placa de video, etc.). Se guarda en JSONB
    -- porque cada rubro tiene atributos distintos.
    ficha_tecnica JSONB,
    oferta        BOOLEAN NOT NULL DEFAULT FALSE,
    nuevo         BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_producto_categoria ON producto (id_categoria);

CREATE TABLE cliente (
    id_cliente    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        VARCHAR(50) NOT NULL,
    apellido      VARCHAR(50) NOT NULL,
    dni           VARCHAR(15),
    email         VARCHAR(100) UNIQUE,
    telefono      VARCHAR(20),
    direccion     VARCHAR(150)
);

-- Usuarios del sistema (para el login del back-end)
CREATE TABLE usuario (
    id_usuario    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        VARCHAR(80) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    -- En una app real acá va el hash (bcrypt); texto plano solo
    -- porque es un trabajo de evaluación.
    clave         VARCHAR(100) NOT NULL,
    rol           VARCHAR(20) NOT NULL CHECK (rol IN ('ADMIN', 'VENDEDOR'))
);

CREATE TABLE venta (
    id_venta      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha         TIMESTAMP NOT NULL DEFAULT NOW(),
    id_cliente    INT NOT NULL REFERENCES cliente (id_cliente),
    id_usuario    INT NOT NULL REFERENCES usuario (id_usuario),
    total         NUMERIC(12,2) NOT NULL CHECK (total >= 0)
);

CREATE TABLE detalle_venta (
    id_detalle      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_venta        INT NOT NULL REFERENCES venta (id_venta) ON DELETE CASCADE,
    id_producto     INT NOT NULL REFERENCES producto (id_producto),
    cantidad        INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(12,2) NOT NULL CHECK (precio_unitario > 0),
    -- El subtotal se calcula solo: cantidad x precio
    subtotal        NUMERIC(12,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED
);

-- Vista útil para reportes: cada renglón de venta ya "armado"
CREATE VIEW v_ventas_detalle AS
SELECT v.id_venta,
       v.fecha,
       c.nombre || ' ' || c.apellido AS cliente,
       p.nombre                      AS producto,
       d.cantidad,
       d.precio_unitario,
       d.subtotal
FROM venta v
JOIN cliente c        ON c.id_cliente  = v.id_cliente
JOIN detalle_venta d  ON d.id_venta    = v.id_venta
JOIN producto p       ON p.id_producto = d.id_producto
ORDER BY v.id_venta, d.id_detalle;

-- ============================================================
--  DATOS DEL CATÁLOGO
--  Categorías, proveedores y productos reales del local.
-- ============================================================

-- Categorías del catálogo (coinciden con los slugs del front-end)
INSERT INTO categoria (id_categoria, nombre, slug, ficha_tecnica_tipo) OVERRIDING SYSTEM VALUE VALUES
(1, 'Procesador / CPU', 'procesador_cpu', 'procesador_cpu'),
(2, 'Tarjeta Gráfica / GPU', 'tarjeta_grafica_gpu', 'tarjeta_grafica_gpu'),
(3, 'Placa Madre', 'placa_madre', 'placa_madre'),
(4, 'Memoria RAM', 'memoria_ram', 'memoria_ram'),
(5, 'Almacenamiento', 'almacenamiento', 'almacenamiento'),
(6, 'Fuente de Alimentación', 'fuente_alimentacion_psu', 'fuente_alimentacion_psu'),
(7, 'Refrigeración', 'refrigeracion', 'refrigeracion'),
(8, 'Gabinete', 'gabinete_case', 'gabinete_case'),
(9, 'Periféricos', 'perifericos', 'perifericos');

-- Proveedores
INSERT INTO proveedor (id_proveedor, nombre, telefono, email, direccion) OVERRIDING SYSTEM VALUE VALUES
(1, 'Distribuidor Oficial', '011-4555-1234', 'ventas@distribuidoroficial.com', 'Av. Corrientes 1234, CABA'),
(2, 'Proveedor Componentes S.A.', '011-4888-9900', 'contacto@megabit.com', 'Av. Rivadavia 5600, CABA');

-- Productos del catálogo (85 artículos con imagen y ficha técnica)
INSERT INTO producto (id_producto, nombre, descripcion, precio, stock, imagen_url,
                      id_categoria, id_proveedor, ficha_tecnica, oferta, nuevo)
OVERRIDING SYSTEM VALUE VALUES
(1, 'ASUS PRIME B550M-K', 'Esta es una placa base de formato Micro-ATX diseñada para procesadores de AMD utilizando el socket AM4 y el chipset B550. Está muy bien equipada para montar tu PC, ya que incluye cuatro ranuras para memoria RAM DDR4 y te permite instalar almacenamiento ultrarrápido gracias a sus dos puertos M.2 con soporte para tecnología PCIe 4.0.', 299.0, 15, '/IMAGENES/ASUS PRIME B550M-K.png', 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1700", "tdp_watts": 125}'::jsonb, FALSE, FALSE),
(2, 'DeepCool LS720 ARGB 360mm', 'Se trata de un sistema de refrigeración líquida (AIO) de alto rendimiento con un enorme radiador de 360 mm. Para mantener las temperaturas a raya, incorpora tres ventiladores FC120 ARGB PWM de 120 mm, y su bomba de agua de cuarta generación destaca visualmente por tener un elegante diseño de espejo infinito. Además, es muy versátil, ya que es compatible con los sockets modernos como Intel LGA 1700/1200 y AMD AM5/AM4.', 229.0, 15, '/IMAGENES/DeepCool LS720 ARGB 360mm.png', 7, 1, '{"tdp_soportado_watts": 300, "tamano_radiador_ventilador_mm": "360 mm (3x 120mm)"}'::jsonb, FALSE, FALSE),
(3, 'Intel Core Ultra 7 (Series 2) Unlocked', 'Este es un potente procesador de nueva generación basado en la arquitectura Arrow Lake y diseñado para el zócalo LGA 1851. Al ser una versión "Unlocked" (desbloqueada), te da la libertad de hacerle overclock para exprimir aún más su rendimiento. Una de sus grandes ventajas es que integra una NPU dedicada para tareas de inteligencia artificial y destaca por tener una eficiencia energética muy mejorada.', 389.0, 15, '/IMAGENES/Intel Core Ultra 7 (Series 2) Unlocked.png', 1, 1, '{"nucleos_hilos": "16 núcleos / 24 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1851", "tdp_watts": 120}'::jsonb, FALSE, TRUE),
(4, 'Intel Core Ultra 5 (Series 2) Unlocked', 'Estamos ante un procesador muy equilibrado de la arquitectura Arrow Lake para el zócalo LGA 1851. Orientado a la gama media-alta, es ideal tanto para gaming como para multitarea exigente. Al igual que su hermano mayor, tiene el multiplicador desbloqueado, lo que te permite ajustar y potenciar su rendimiento si te gusta el overclocking.', 279.0, 15, '/IMAGENES/Intel Core Ultra 5 (Series 2) Unlocked.png', 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1851", "tdp_watts": 65}'::jsonb, FALSE, FALSE),
(5, 'Intel Core Ultra 9 (Series 2)', 'Este es el procesador tope de gama de la serie Arrow Lake para el zócalo LGA 1851. Está pensado para los usuarios más entusiastas que buscan el máximo rendimiento posible, ya que te ofrece la mayor cantidad de núcleos de rendimiento y eficiencia de toda su generación, ideal para tareas ultra pesadas o el gaming más extremo.', 599.0, 15, '/IMAGENES/Intel Core Ultra 9 (Series 2).png', 1, 1, '{"nucleos_hilos": "24 núcleos / 32 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1851", "tdp_watts": 170}'::jsonb, TRUE, FALSE),
(6, 'AMD Ryzen 9 9000 Series con 3D V-Cache', 'Este brutal procesador, basado en la moderna arquitectura Zen 5 para el zócalo AM5, es una auténtica bestia para videojuegos. Su secreto radica en la tecnología 3D V-Cache, la cual apila una cantidad masiva de memoria caché L3 directamente en el chip, logrando así que los juegos alcancen las tasas de cuadros por segundo más altas del mercado.', 599.0, 15, '/IMAGENES/AMD Ryzen 9 9000 Series con 3D V-Cache.png', 1, 1, '{"nucleos_hilos": "24 núcleos / 32 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "36 MB L3 / 96 MB 3D V-Cache", "socket_generacion": "AM5", "tdp_watts": 170}'::jsonb, FALSE, TRUE),
(7, 'Gigabyte GeForce RTX 5080 GAMING OC 16G', 'Esta es una impresionante tarjeta gráfica impulsada por la arquitectura NVIDIA Blackwell. Viene equipada con 16 GB de rapidísima memoria VRAM GDDR7 y un masivo sistema de refrigeración WINDFORCE 3X con tres ventiladores para mantenerla fresca. Además, cuenta con overclock de fábrica para darte un extra de potencia y soporta la última tecnología de escalado DLSS 4.', 1199.0, 15, '/IMAGENES/Gigabyte GeForce RTX 5080 GAMING OC 16G.png', 2, 1, '{"vram_capacidad_gb": 16, "vram_tipo": "GDDR6X", "nucleos_procesamiento": 10752, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "360 W (16-pin PCIe Gen 5)", "tdp_watts": 360}'::jsonb, FALSE, FALSE),
(8, 'Gigabyte GeForce RTX 5090 GAMING OC 32G', 'Estamos hablando de la tarjeta gráfica insignia absoluta de NVIDIA con arquitectura Blackwell, diseñada para jugar sin problemas en resoluciones 4K e incluso 8K, o para trabajos pesadísimos de Inteligencia Artificial. Cuenta con unos increíbles 32 GB de memoria VRAM GDDR7 y está acompañada por el inmenso disipador WINDFORCE 3X que garantiza que toda esa potencia bruta se mantenga a buena temperatura.', 2499.0, 15, '/IMAGENES/Gigabyte GeForce RTX 5090 GAMING OC 32G.png', 2, 1, '{"vram_capacidad_gb": 32, "vram_tipo": "GDDR6X", "nucleos_procesamiento": 16384, "ancho_bus_bits": 512, "tdp_conector_alimentacion": "575 W (16-pin PCIe Gen 5)", "tdp_watts": 575}'::jsonb, FALSE, FALSE),
(9, 'Cooler Master MasterCase H500', 'Este es un gabinete de formato Mid-Tower que destaca muchísimo por su excelente flujo de aire. Para lograrlo, incluye de fábrica dos ventiladores frontales gigantes de 200 mm con iluminación ARGB y uno trasero de 120 mm. Físicamente luce genial, permitiéndote lucir tus componentes gracias a su panel lateral de cristal templado, y te da la opción de usar un panel frontal de malla o acrílico transparente según tu gusto.', 149.0, 15, '/IMAGENES/Cooler Master MasterCase H500.png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 380, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, TRUE),
(10, 'Sapphire PURE AMD Radeon RX 9070 XT 16GB', 'Se trata de una tarjeta gráfica de muy alto rendimiento ensamblada por Sapphire para su elegante línea PURE. Cuenta con 16 GB de memoria de video y destaca muchísimo por su hermoso diseño en color blanco inmaculado, respaldado por un sistema de refrigeración de triple ventilador que garantiza excelentes temperaturas mientras juegas.', 649.0, 15, '/IMAGENES/Sapphire PURE AMD Radeon RX 9070 XT 16GB.png', 2, 1, '{"vram_capacidad_gb": 16, "vram_tipo": "GDDR6", "nucleos_procesamiento": 6144, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "304 W (16-pin PCIe Gen 5)", "tdp_watts": 304}'::jsonb, TRUE, FALSE),
(11, 'ASUS PRIME AMD Radeon RX 9070 XT OC Edition 16GB', 'Esta es una potente tarjeta gráfica de ASUS que te ofrece 16 GB de memoria VRAM GDDR6. Pertenece a la línea PRIME, lo que se traduce en un diseño muy sobrio y elegante en tonos negro y plata. Viene con un sistema de enfriamiento de tres ventiladores y, al ser una edición OC, trae un overclock aplicado desde fábrica para que obtengas más rendimiento directamente al sacarla de la caja.', 649.0, 15, '/IMAGENES/ASUS PRIME AMD Radeon RX 9070 XT OC Edition 16GB.png', 2, 1, '{"vram_capacidad_gb": 16, "vram_tipo": "GDDR6", "nucleos_procesamiento": 6144, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "304 W (16-pin PCIe Gen 5)", "tdp_watts": 304}'::jsonb, FALSE, FALSE),
(12, 'Noctua NH-D15 chromax.black', 'Este es uno de los mejores disipadores por aire para procesadores del mercado. Tiene un diseño masivo de doble torre térmica y viene acompañado de dos silenciosos ventiladores NF-A15 HS-PWM de 140 mm. Lo mejor de esta edición "chromax.black" es que abandona los colores tradicionales de la marca para ofrecerte un acabado totalmente negro, desde el disipador y los heatpipes hasta los propios ventiladores.', 299.0, 15, NULL, 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1700", "tdp_watts": 125}'::jsonb, FALSE, TRUE),
(13, 'HyperX Predator DDR4 RGB', 'Estos son módulos de memoria RAM DDR4 pensados para darte alto rendimiento con un estilo agresivo. Cuentan con un robusto disipador de aluminio en color negro que mantiene las temperaturas controladas, y en su parte superior lucen una espectacular barra de iluminación RGB dinámica que puedes sincronizar perfectamente con el software de tu placa base.', 129.0, 15, '/IMAGENES/HyperX Predator DDR4 RGB.png', 3, 1, '{"chipset": "Intel B360", "factor_forma": "ATX", "fases_alimentacion_vrm": 8, "conectividad_pcie_m2_wifi_audio": "PCIe 4.0 / Dual M.2 / WiFi 6E / Realtek HD Audio"}'::jsonb, FALSE, FALSE),
(14, 'ASUS ROG Strix Helios', 'Este es un imponente gabinete de tamaño Mid a Full-Tower construido con materiales súper premium. Su chasis utiliza aluminio cepillado de alta calidad y cuenta con nada menos que tres paneles de cristal templado ahumado para que exhibas todo tu hardware. Como detalles únicos, incluye unas prácticas asas de tela para facilitar su transporte y una llamativa iluminación Aura Sync RGB integrada en su panel frontal.', 429.0, 15, '/IMAGENES/ASUS ROG Strix Helios.png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 450, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, FALSE),
(15, 'TEAMGROUP T-Force Delta RGB DDR5', 'Se trata de memoria RAM de última generación DDR5 que combina gran velocidad con un diseño espectacular. Su disipador de aluminio tiene un corte geométrico y minimalista muy moderno, pero lo que más llama la atención es su iluminación RGB superior que ofrece un ángulo de visión ultra amplio de 120 grados, llenando tu PC de color.', 159.0, 15, '/IMAGENES/TEAMGROUP T-Force Delta RGB DDR5.png', 4, 1, '{"capacidad_gb": 32, "tipo_ddr": "DDR5", "frecuencia_mts": 6000, "latencia_cl": "CL30", "soporte_perfil_xmp_expo": true}'::jsonb, TRUE, TRUE),
(16, 'AMD Ryzen Threadripper 9000 Series', 'Este es un procesador de categoría HEDT (para estaciones de trabajo) basado en la potente arquitectura Zen 5. Está diseñado específicamente para profesionales que necesitan un poder de cómputo colosal, como renderizado 3D masivo o manejo de servidores, ya que ofrece una cantidad brutal de núcleos y una enorme cantidad de líneas PCIe para conectar múltiples dispositivos a máxima velocidad.', 2999.0, 15, '/IMAGENES/AMD Ryzen Threadripper 9000 Series.png', 1, 1, '{"nucleos_hilos": "24 núcleos / 32 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "AM5", "tdp_watts": 350}'::jsonb, FALSE, FALSE),
(17, 'DeepCool Castle 240EX RGB', 'Se trata de un sistema de refrigeración líquida de circuito cerrado (AIO) que utiliza un radiador de 240 mm y dos ventiladores de 120 mm. Su punto más destacado a nivel visual es el bloque de la bomba, el cual incorpora un precioso efecto de espejo infinito RGB, y además te permite personalizar el logo interior de DeepCool para darle un toque único a tu armado.', 129.0, 15, '/IMAGENES/DeepCool Castle 240EX RGB.png', 7, 1, '{"tdp_soportado_watts": 220, "tamano_radiador_ventilador_mm": "240 mm (2x 120mm)"}'::jsonb, FALSE, FALSE),
(18, 'ASUS ROG Maximus XII Extreme', 'Esta es una placa base de formato E-ATX de la gama más alta y entusiasta de ASUS, equipada con el socket Intel LGA 1200 y el chipset Z490. Está construida sin compromisos, orientada al overclocking extremo, y utiliza componentes de altísima calidad. Un detalle increíble es que integra una pequeña pantalla OLED donde puedes monitorear temperaturas o poner animaciones personalizadas.', 599.0, 15, '/IMAGENES/ASUS ROG Maximus XII Extreme.png', 3, 1, '{"chipset": "Intel B360", "factor_forma": "Micro-ATX", "fases_alimentacion_vrm": 8, "conectividad_pcie_m2_wifi_audio": "PCIe 4.0 / Dual M.2 / WiFi 6E / Realtek HD Audio"}'::jsonb, FALSE, TRUE),
(19, 'Corsair Carbide Series SPEC-04 (Negro/Amarillo)', 'Estamos ante un gabinete Mid-Tower con una estética muy llamativa y agresiva. Su diseño se caracteriza por un panel frontal asimétrico y angular que combina el color negro con vibrantes detalles en amarillo. Dependiendo de la versión exacta, cuenta con una ventana lateral que te permite observar el interior de tu equipo.', 89.0, 15, '/IMAGENES/Corsair Carbide Series SPEC-04 (NegroAmarillo).png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 380, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, FALSE),
(20, 'Noctua NH-D15 G2', 'Esta es la esperada segunda generación del rey de los disipadores por aire. Mantiene el brutal diseño de doble torre térmica pero optimiza su base de contacto y aumenta la densidad de las aletas para enfriar aún mejor. Viene equipado con dos ventiladores Noctua de 140 mm de próxima generación, manteniendo los clásicos y emblemáticos colores marrón y beige de la marca.', 129.0, 15, '/IMAGENES/Noctua NH-D15 G2.png', 7, 1, '{"tdp_soportado_watts": 300, "tamano_radiador_ventilador_mm": "240 mm (2x 120mm)"}'::jsonb, TRUE, FALSE),
(21, 'DeepCool Castle 240 RGB', 'Este es otro excelente sistema de refrigeración líquida AIO de DeepCool con un radiador de 240 mm. Al igual que otros modelos de la familia Castle, su principal atractivo es la bomba de agua con forma cilíndrica, que cuenta con una cubierta superior que proyecta un espectacular efecto de espejo infinito y una iluminación RGB muy inmersiva.', 129.0, 15, '/IMAGENES/DeepCool Castle 240 RGB.png', 7, 1, '{"tdp_soportado_watts": 220, "tamano_radiador_ventilador_mm": "240 mm (2x 120mm)"}'::jsonb, FALSE, TRUE),
(22, 'Corsair Carbide Series SPEC-04 (Negro/Rojo)', 'Este gabinete Mid-Tower es idéntico al modelo SPEC-04 anterior en cuanto a su formato y su distintivo diseño frontal asimétrico y angular. La única gran diferencia es su esquema de colores, ya que esta versión reemplaza los detalles amarillos por unos agresivos acentos en color rojo a lo largo de la parrilla frontal.', 89.0, 15, '/IMAGENES/Corsair Carbide Series SPEC-04 (NegroRojo).png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 380, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, FALSE),
(23, 'ASUS ROG Ryujin III 360 ARGB Hatsune Miku Edition', 'Esta es una refrigeración líquida premium de 360 mm, pero en una edición súper especial dedicada a Hatsune Miku. No solo incluye ventiladores ARGB y detalles en color turquesa inspirados en el personaje, sino que la bomba cuenta con una increíble pantalla LCD a color de 3.5 pulgadas donde puedes reproducir métricas del sistema o animaciones personalizadas de Miku.', 229.0, 15, '/IMAGENES/ASUS ROG Ryujin III 360 ARGB Hatsune Miku Edition.png', 7, 1, '{"tdp_soportado_watts": 300, "tamano_radiador_ventilador_mm": "360 mm (3x 120mm)"}'::jsonb, FALSE, FALSE),
(24, 'ASUS ROG Hyperion GR701 EVA-02 Edition', 'Este monumental gabinete Full-Tower es una pieza de colección, siendo una edición especial de Evangelion basada en la Unidad-02 de Asuka. Su diseño exterior en colores rojo, negro y verde es impresionante. Posee una estructura de aluminio en forma de X, puertas batientes dobles y un espacio interior masivo capaz de albergar los sistemas de refrigeración más grandes del mercado.', 429.0, 15, '/IMAGENES/ASUS ROG Hyperion GR701 EVA-02 Edition.png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 450, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, TRUE),
(25, 'Kingston FURY Beast DDR4', 'Si buscas memoria RAM DDR4 confiable y sin complicaciones, estos módulos son perfectos. Ofrecen un rendimiento excelente y sumamente estable gracias a su compatibilidad "Plug N Play". A nivel estético, cuentan con un disipador de calor de aluminio de bajo perfil en color negro que facilita su instalación bajo disipadores grandes, prescindiendo de la iluminación RGB.', 79.0, 15, '/IMAGENES/Kingston FURY Beast DDR4.png', 4, 1, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3600, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, TRUE, FALSE),
(26, 'AMD Ryzen 7 9800X3D', 'Este procesador con arquitectura Zen 5 para el zócalo AM5 es, sencillamente, uno de los mejores del mundo para jugar. Utiliza la revolucionaria tecnología 3D V-Cache de AMD, que le proporciona una cantidad colosal de memoria caché para que los videojuegos se ejecuten con las mayores tasas de fotogramas posibles, brindando una fluidez sin igual en resoluciones altas.', 599.0, 15, '/IMAGENES/AMD Ryzen 7 9800X3D.png', 1, 1, '{"nucleos_hilos": "16 núcleos / 24 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "36 MB L3 / 96 MB 3D V-Cache", "socket_generacion": "AM5", "tdp_watts": 120}'::jsonb, FALSE, FALSE),
(27, 'AMD Ryzen 5 9600X', 'Este chip es el rey de la gama media en la arquitectura Zen 5 (socket AM5). Generalmente equipado con 6 núcleos y 12 hilos, te ofrece un altísimo rendimiento a un precio más contenido, siendo una opción absolutamente fantástica para montar un equipo equilibrado que pueda con videojuegos modernos y tareas de productividad sin despeinarse.', 279.0, 15, '/IMAGENES/AMD Ryzen 5 9600X.png', 1, 1, '{"nucleos_hilos": "24 núcleos / 32 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "AM5", "tdp_watts": 65}'::jsonb, FALSE, TRUE),
(28, 'ASUS PRIME AMD Radeon RX 9060 XT OC Edition 16GB', 'Esta tarjeta gráfica es una opción formidable para la gama media, ideal para jugar con fluidez en resolución 1440p. Con un generoso búfer de 16 GB de memoria, pertenece a la sobria línea PRIME de ASUS, lo que garantiza un diseño elegante y viene con overclock de fábrica para brindarte un extra de potencia al instante.', 399.0, 15, '/IMAGENES/ASUS PRIME AMD Radeon RX 9060 XT OC Edition 16GB.png', 2, 1, '{"vram_capacidad_gb": 16, "vram_tipo": "GDDR6", "nucleos_procesamiento": 6144, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "190 W (16-pin PCIe Gen 5)", "tdp_watts": 190}'::jsonb, FALSE, FALSE),
(29, 'G.Skill Trident Z Royal', 'Posiblemente las memorias RAM más lujosas del mercado. Estos módulos destacan inmediatamente por su acabado pulido tipo espejo en color oro. Pero lo que las hace realmente únicas es su iluminación RGB superior, diseñada con una barra cristalina que simula diamantes o joyas, refractando la luz de una manera espectacular dentro de tu PC.', 159.0, 15, '/IMAGENES/G.Skill Trident Z Royal.png', 4, 1, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3600, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, FALSE),
(30, 'ASUS TUF Gaming LC III 360 ARGB', 'Se trata de un sistema de refrigeración líquida muy resistente y confiable de la línea TUF. Cuenta con un radiador de 360 mm acompañado de tres ventiladores ARGB optimizados para alta presión estática. El bloque de agua posee un diseño industrial robusto con la bomba integrada de bajo ruido y el logotipo de TUF elegantemente iluminado.', 229.0, 15, '/IMAGENES/ASUS TUF Gaming LC III 360 ARGB.png', 7, 1, '{"tdp_soportado_watts": 300, "tamano_radiador_ventilador_mm": "360 mm (3x 120mm)"}'::jsonb, TRUE, TRUE),
(31, 'ASUS TUF Gaming GeForce RTX 5070 OC Edition 12GB', 'Esta potente tarjeta gráfica con arquitectura NVIDIA Blackwell te ofrece 12 GB de memoria GDDR7. Fiel a la filosofía TUF, está construida como un tanque: posee una carcasa metálica muy robusta, un backplate trasero reforzado y un eficiente sistema de refrigeración de triple ventilador Axial-tech, todo esto con overclocking de fábrica.', 599.0, 15, '/IMAGENES/ASUS TUF Gaming GeForce RTX 5070 OC Edition 12GB.png', 2, 1, '{"vram_capacidad_gb": 12, "vram_tipo": "GDDR6X", "nucleos_procesamiento": 6144, "ancho_bus_bits": 192, "tdp_conector_alimentacion": "250 W (16-pin PCIe Gen 5)", "tdp_watts": 250}'::jsonb, FALSE, FALSE),
(32, 'Corsair Vengeance RGB RS', 'Estos módulos de memoria RAM DDR4 ofrecen una combinación genial de rendimiento y estética. Están cubiertos por un atractivo disipador de aluminio anodizado en negro decorado con patrones de triángulos. En la parte superior, incorporan una iluminación RGB dinámica súper brillante dividida en 6 zonas que puedes personalizar individualmente.', 69.0, 15, '/IMAGENES/Corsair Vengeance RGB RS.png', 4, 1, '{"capacidad_gb": 32, "tipo_ddr": "DDR4", "frecuencia_mts": 3600, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, FALSE),
(33, 'Corsair Vengeance RGB PRO', 'Se trata de módulos de RAM DDR4 orientados a los amantes de la iluminación. Su disipador de perfil alto tiene pequeñas aberturas para ayudar a la disipación pasiva, pero la verdadera estrella es su inmensa barra de luz RGB multizona en el borde superior, la cual ofrece una de las iluminaciones más vívidas y fáciles de sincronizar del mercado.', 159.0, 15, '/IMAGENES/Corsair Vengeance RGB PRO.png', 4, 1, '{"capacidad_gb": 32, "tipo_ddr": "DDR4", "frecuencia_mts": 3600, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, TRUE),
(34, 'ASUS TUF Gaming GT502', 'Este es un innovador gabinete Mid-Tower que utiliza un diseño de doble cámara, separando los componentes que más se calientan para mejorar el flujo de aire. Lo más llamativo es que prescinde del pilar frontal, uniendo dos paneles de cristal templado para darte una vista panorámica perfecta de tu hardware. Como extra, incorpora unas robustas asas de tela tejida que soportan hasta 30 kilos.', 149.0, 15, '/IMAGENES/ASUS TUF Gaming GT502.png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 380, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, FALSE),
(35, 'ASUS PRIME B460M-A R2.0', 'Esta placa base en formato Micro-ATX está diseñada para procesadores Intel de décima generación (socket LGA 1200 y chipset B460). Es una opción muy completa y económica que te proporciona cuatro ranuras para que instales tu memoria RAM DDR4, además de contar con puertos SATA y ranuras M.2 para conectar tus discos de almacenamiento rápido.', 299.0, 15, '/IMAGENES/ASUS PRIME B460M-A R2.0.png', 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1700", "tdp_watts": 125}'::jsonb, TRUE, FALSE),
(36, 'Kingston NV2 500GB', 'Este es un disco de estado sólido (SSD) en formato compacto M.2 2280 que te ofrece 500 GB de almacenamiento. Es una opción excelente para actualizar tu equipo, ya que aprovecha la interfaz PCIe 4.0 NVMe para entregarte velocidades de lectura muy rápidas de hasta 3500 MB/s, lo que hará que Windows y tus programas abran en un abrir y cerrar de ojos.', 49.0, 15, '/IMAGENES/Kingston NV2 500GB.png', 5, 1, '{"formato_interfaz": "M.2 NVMe", "velocidad_lectura_escritura_mbs": "500 MB/s", "durabilidad_tbw": 600}'::jsonb, FALSE, TRUE),
(37, 'Cooler Master MasterCase H500', 'Este fantástico gabinete Mid-Tower te garantiza un flujo de aire masivo. Viene equipado desde fábrica con dos enormes ventiladores frontales RGB o ARGB de 200 mm que meten muchísimo aire frío. Además, te permite exhibir tus componentes a través de su cristal templado lateral y te da la opción de usar un panel frontal de malla para mejor ventilación.', 149.0, 15, '/IMAGENES/Cooler Master MasterCase H500.png', 8, 1, '{"compatibilidad_factor_forma": "E-ATX / ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 380, "flujo_aire_airflow": "Mesh frontal de alto flujo con filtros antipolvo"}'::jsonb, FALSE, FALSE),
(38, 'Corsair Vengeance LPX DDR4', 'Estos módulos de memoria RAM DDR4 están diseñados pensando en el rendimiento y la compatibilidad. Su principal característica es que utilizan un disipador de calor de aluminio puro en color negro con un perfil extremadamente bajo (LPX). Esto las hace perfectas si tienes un gabinete pequeño o si usas un disipador de procesador muy grande que bloquearía memorias más altas.', 299.0, 15, '/IMAGENES/Corsair Vengeance LPX DDR4.png', 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1700", "tdp_watts": 125}'::jsonb, FALSE, FALSE),
(39, 'ASUS TUF Gaming GeForce RTX 5060 Ti OC Edition 8GB', 'Esta es una sólida tarjeta gráfica de gama media impulsada por la arquitectura NVIDIA Blackwell y equipada con 8 GB de memoria GDDR7. Destaca por su durabilidad de grado militar y su enorme sistema de refrigeración de triple ventilador Axial-tech. Además, al ser la versión OC, viene acelerada de fábrica y soporta tecnologías revolucionarias como DLSS 4.', 389.0, 15, '/IMAGENES/ASUS TUF Gaming GeForce RTX 5060 Ti OC Edition 8GB.png', 2, 1, '{"vram_capacidad_gb": 8, "vram_tipo": "GDDR6X", "nucleos_procesamiento": 6144, "ancho_bus_bits": 192, "tdp_conector_alimentacion": "160 W (16-pin PCIe Gen 5)", "tdp_watts": 160}'::jsonb, FALSE, TRUE),
(40, 'ASUS ROG Maximus Z790 Hero EVA-02 Edition', 'Esta placa base es una auténtica joya de coleccionista. Construida para procesadores Intel (socket LGA 1700), tiene una impresionante temática de Evangelion basada en la Unidad-02 de Asuka con colores rojos y detalles del anime. Más allá de su belleza, es una placa de gama super alta, lista para soportar memorias DDR5, tarjetas PCIe 5.0 y el overclocking más exigente.', 299.0, 15, '/IMAGENES/ASUS ROG Maximus Z790 Hero EVA-02 Edition.png', 1, 1, '{"nucleos_hilos": "16 núcleos / 24 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "AM5", "tdp_watts": 125}'::jsonb, TRUE, FALSE),
(41, 'ASUS ROG Strix B360-F Gaming', 'Esta placa base de formato ATX está pensada para los procesadores Intel de 8.ª y 9.ª generación (socket LGA 1151). Tiene todo lo que un gamer necesita: un excelente sistema de audio, un diseño agresivo con escudo I/O premontado, disipadores térmicos integrados para tus unidades M.2 y soporte para la famosa iluminación personalizable Aura Sync RGB de ASUS.', 299.0, 15, '/IMAGENES/ASUS ROG Strix B360-F Gaming.jpeg', 1, 1, '{"nucleos_hilos": "14 núcleos / 20 hilos", "frecuencia_base_turbo_ghz": "3.8 GHz / 5.5 GHz", "cache_l2_l3": "32 MB L3", "socket_generacion": "LGA 1700", "tdp_watts": 125}'::jsonb, FALSE, FALSE),
(42, 'ASUS ROG Strix B360-H Gaming', 'Muy similar a su hermana de la serie F, esta placa base ATX para el socket Intel LGA 1151 y chipset B360 te ofrece una fantástica base para tu PC gaming. Resalta visualmente por sus fuertes acentos en color rojo y negro con texto cibernético impreso en la placa. Te proporciona un audio excelente con SupremeFX y cuenta con doble ranura M.2 para almacenamiento de alta velocidad.', 129.0, 15, '/IMAGENES/ASUS ROG Strix B360-H Gaming.jpeg', 3, 1, '{"chipset": "Intel B360", "factor_forma": "Micro-ATX", "fases_alimentacion_vrm": 8, "conectividad_pcie_m2_wifi_audio": "PCIe 4.0 / Dual M.2 / WiFi 6E / Realtek HD Audio"}'::jsonb, FALSE, TRUE),
(43, 'Samsung 970 EVO Plus 1TB', 'Este es un SSD en formato M.2 NVMe que se ganó la reputación de ser uno de los discos PCIe Gen 3 más confiables y rápidos del mercado. Te ofrece 1 TB de capacidad y utiliza la tecnología V-NAND de Samsung, lo que se traduce en un rendimiento altísimo y sostenido, ideal tanto para instalar juegos pesados como para trabajar con edición de video o renderizado.', 89.0, 15, '/IMAGENES/Samsung 970 EVO Plus 1TB.jpeg', 5, 1, '{"formato_interfaz": "M.2 NVMe", "velocidad_lectura_escritura_mbs": "3500 / 3000 MB/s", "durabilidad_tbw": 600}'::jsonb, FALSE, FALSE),
(44, 'Samsung 980 1TB', 'Otro excelente SSD de formato M.2 de Samsung con 1 TB de capacidad, utilizando también la interfaz PCIe Gen 3. A diferencia del modelo EVO Plus, este disco utiliza un diseño "DRAM-less", pero lo compensa de forma inteligente usando la tecnología HMB (Host Memory Buffer) para usar una pequeña parte de la RAM de tu PC, manteniendo así un gran rendimiento a un costo más accesible.', 89.0, 15, '/IMAGENES/Samsung 980 1TB.png', 5, 1, '{"formato_interfaz": "M.2 NVMe", "velocidad_lectura_escritura_mbs": "500 MB/s", "durabilidad_tbw": 600}'::jsonb, FALSE, FALSE),
(45, 'Kingston A400 960GB', 'Esta unidad de estado sólido en formato tradicional de 2.5 pulgadas es la opción ideal si necesitas revivir una laptop o PC antigua, o simplemente si buscas gran capacidad a buen precio. Te ofrece 960 GB de espacio y utiliza la interfaz SATA 3. Aunque no es tan rápido como un M.2, es hasta 10 veces más rápido que un disco duro mecánico tradicional, acelerando increíblemente tu sistema.', 89.0, 15, '/IMAGENES/Kingston A400 960GB.png', 5, 1, '{"formato_interfaz": "SATA", "velocidad_lectura_escritura_mbs": "500 MB/s", "durabilidad_tbw": 600}'::jsonb, TRUE, TRUE),
(46, 'Procesador 1', '  Microarquitectura: Intel Core i7 (Familia LGA / Land Grid Array)   Tipo de Zócalo (Socket): Compatible con placas base de arquitectura LGA (ej. LGA 1156 / LGA 1366)   Configuración de Núcleos/Hil', 299.0, 10, '/componentes/procesador1.png', 1, 2, '{"nucleos_hilos": "4 núcleos / 8 hilos", "frecuencia_base_turbo_ghz": "3.6 GHz / 4.2 GHz", "cache_l2_l3": "8 MB L3", "socket_generacion": "LGA 1156 / LGA 1366", "tdp_watts": 95}'::jsonb, FALSE, FALSE),
(47, 'Procesador 2', '  Microarquitectura: Intel Core i3 (Familia LGA / Land Grid Array)   Tipo de Zócalo (Socket): Compatible con placas base de arquitectura LGA de escritorio   Configuración de Núcleos/Hilos: 2 Núcleo', 299.0, 10, '/componentes/procesador2.jpg', 1, 2, '{"nucleos_hilos": "2 núcleos / 4 hilos", "frecuencia_base_turbo_ghz": "3.6 GHz / 4.2 GHz", "cache_l2_l3": "8 MB L3", "socket_generacion": "LGA 1155", "tdp_watts": 65}'::jsonb, FALSE, FALSE),
(48, 'Procesador 3', '  Microarquitectura: AMD Ryzen 5 (Modelo 3400G con Gráficos Radeon RX Vega 11 integrados)   Tipo de Zócalo (Socket): Compatible con placas base de arquitectura AM4   Configuración de Núcleos/Hilos:', 299.0, 10, '/componentes/procesador3.webp', 1, 2, '{"nucleos_hilos": "4 núcleos / 8 hilos", "frecuencia_base_turbo_ghz": "3.6 GHz / 4.2 GHz", "cache_l2_l3": "8 MB L3", "socket_generacion": "AM4", "tdp_watts": 65}'::jsonb, TRUE, FALSE),
(49, 'Procesador 4', '  Microarquitectura: Intel Xeon (Familia de procesadores para servidores y estaciones de trabajo de alto rendimiento)   Tipo de Zócalo (Socket): Compatible con placas base de arquitectura LGA (Land ', 299.0, 10, '/componentes/procesador4.png', 1, 2, '{"nucleos_hilos": "8 núcleos / 16 hilos", "frecuencia_base_turbo_ghz": "3.6 GHz / 4.2 GHz", "cache_l2_l3": "8 MB L3", "socket_generacion": "LGA 2011", "tdp_watts": 130}'::jsonb, FALSE, FALSE),
(50, 'Procesador 5', '  Microarquitectura: Intel Core i7 con insignia gráfica clásica "Intel inside CORE i7" (Familia LGA / Land Grid Array)   Tipo de Zócalo (Socket): Compatible con placas base de arquitectura LGA de al', 299.0, 10, '/componentes/procesador5.png', 1, 2, '{"nucleos_hilos": "4 núcleos / 8 hilos", "frecuencia_base_turbo_ghz": "3.6 GHz / 4.2 GHz", "cache_l2_l3": "8 MB L3", "socket_generacion": "LGA 1155", "tdp_watts": 95}'::jsonb, FALSE, FALSE),
(51, 'Refrigeración 1', '  Marca: Gigabyte (Línea AORUS)   Tipo de Componente: Sistema de refrigeración por aire para CPU de alto rendimiento (Disipador de torre con ventilador)   Diseño Térmico: Estructura de torre de ale', 89.0, 10, '/componentes/refrigeracion1.png', 7, 2, '{"tdp_soportado_watts": 180, "tamano_radiador_ventilador_mm": "120 mm"}'::jsonb, FALSE, FALSE),
(52, 'Refrigeración 2', '  Marca: Cooler Master   Tipo de Componente: Sistema de refrigeración por aire para CPU de alto rendimiento (Disipador de torre con doble ventilador)   Diseño Térmico: Estructura de torre de aletas', 89.0, 10, '/componentes/refrigeracion2.png', 7, 2, '{"tdp_soportado_watts": 210, "tamano_radiador_ventilador_mm": "240 mm (2x 120mm)"}'::jsonb, TRUE, FALSE),
(53, 'Refrigeración 3', '  Marca: EK Water Blocks (EKWB) / Componente de alta gama personalizado   Tipo de Componente: Sistema de refrigeración líquida personalizada (Custom Loop / Refrigeración líquida abierta)   Tipo de ', 229.0, 10, '/componentes/refrigeracion3.png', 7, 2, '{"tdp_soportado_watts": 240, "tamano_radiador_ventilador_mm": "120 mm"}'::jsonb, FALSE, FALSE),
(54, 'Refrigeración 4', '  Marca: Cooler Master (Serie MasterLiquid / Nepton)   Tipo de Componente: Sistema de refrigeración líquida Todo en Uno (AIO - All-in-One Liquid Cooler)   Tipo de Refrigeración: Refrigeración líqui', 89.0, 10, '/componentes/refrigeracion4.png', 7, 2, '{"tdp_soportado_watts": 270, "tamano_radiador_ventilador_mm": "240 mm (2x 120mm)"}'::jsonb, FALSE, FALSE),
(55, 'Refrigeración 5', '  Marca: Thermaltake (Serie Water 3.0)   Tipo de Componente: Sistema de refrigeración líquida Todo en Uno (AIO - All-in-One Liquid Cooler)   Tipo de Refrigeración: Refrigeración líquida de circuito', 89.0, 10, '/componentes/refrigeracion5.png', 7, 2, '{"tdp_soportado_watts": 300, "tamano_radiador_ventilador_mm": "120 mm"}'::jsonb, FALSE, FALSE),
(56, 'Fuente 1', '  Marca: Thermaltake (Serie Smart DPS G)   Tipo de Componente: Fuente de alimentación para PC (PSU - Power Supply Unit)   Tipo de Fuente: Fuente de poder con certificación de eficiencia energética ', 69.0, 10, '/componentes/fuente1.png', 6, 2, '{"potencia_watts": 500, "certificacion_80plus": "Bronze", "diseno_cableado": "No modular"}'::jsonb, TRUE, FALSE),
(57, 'Fuente 2', '  Marca: Sentey (Serie Metal Blade Power Modular - Modelo MBP750-HM)   Tipo de Componente: Fuente de alimentación para PC (PSU - Power Supply Unit) con certificación de eficiencia energética 80 Plus', 99.0, 10, '/componentes/fuente2.png', 6, 2, '{"potencia_watts": 650, "certificacion_80plus": "Gold", "diseno_cableado": "Semi-modular"}'::jsonb, FALSE, FALSE),
(58, 'Fuente 3', '  Marca: Corsair (Serie VS - Modelo VS550)   Tipo de Componente: Fuente de alimentación para PC (PSU - Power Supply Unit)   Tipo de Fuente: Fuente de poder de diseño estándar con chasis metálico de', 119.0, 10, '/componentes/fuente3.png', 6, 2, '{"potencia_watts": 750, "certificacion_80plus": "Gold", "diseno_cableado": "Semi-modular"}'::jsonb, FALSE, FALSE),
(59, 'Fuente 4', '  Marca: Thermaltake (Serie Smart RGB)   Tipo de Componente: Fuente de alimentación para PC (PSU - Power Supply Unit) con certificación de eficiencia energética 80 Plus   Capacidad de Potencia: Mod', 149.0, 10, '/componentes/fuente4.png', 6, 2, '{"potencia_watts": 850, "certificacion_80plus": "Gold", "diseno_cableado": "Modular"}'::jsonb, FALSE, FALSE),
(60, 'Fuente 5', '  Marca: Thermaltake (Serie Toughpower DPS G RGB)   Tipo de Componente: Fuente de alimentación para PC (PSU - Power Supply Unit) de gama alta con certificación de eficiencia energética y capacidades', 219.0, 10, '/componentes/fuente5.png', 6, 2, '{"potencia_watts": 1000, "certificacion_80plus": "Platinum", "diseno_cableado": "Modular"}'::jsonb, TRUE, FALSE),
(61, 'Gabinetes 1', '  Marca: Sentey (Gabinete de tipo torre media / Mid-Tower con estética gamer)   Tipo de Componente: Gabinete o chasis para PC de escritorio   Diseño y Estética: Chasis de color negro con detalles a', 89.0, 10, '/componentes/gabinete1.png', 8, 2, '{"compatibilidad_factor_forma": "ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 360, "flujo_aire_airflow": "Mesh frontal optimizado ARGB"}'::jsonb, FALSE, FALSE),
(62, 'Hasta 4 unidades SSD de 2.5".', 'Las especificaciones técnicas del gabinete mostrado en la imagen (modelo AZZA Hive 450, referencia CSAZ-450) son las siguientes: Tipo de gabinete: ATX Mid-Tower. Color: Negro (tanto en el exterior com', 89.0, 10, '/componentes/gabinete2.png', 8, 2, '{"compatibilidad_factor_forma": "ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 360, "flujo_aire_airflow": "Mesh frontal optimizado ARGB"}'::jsonb, FALSE, FALSE),
(63, '2 puertos USB.', '  Tipo de gabinete: Mini-Tower o ATX compacto.   Color: Negro con detalles en rojo en el botón de encendido superior y en la parte inferior del panel frontal.   Compatibilidad con placas madre: Pla', 89.0, 10, '/componentes/gabinete3.png', 8, 2, '{"compatibilidad_factor_forma": "ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 360, "flujo_aire_airflow": "Mesh frontal optimizado ARGB"}'::jsonb, FALSE, FALSE),
(64, 'Thermaltake Armor Revo Gene', 'Thermaltake Armor Revo Gene Marca: Thermaltake Tipo de gabinete: Mid-Tower (Torre media gamer)', 89.0, 10, '/componentes/gabinete4.png', 8, 2, '{"compatibilidad_factor_forma": "ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 360, "flujo_aire_airflow": "Mesh frontal optimizado ARGB"}'::jsonb, TRUE, FALSE),
(65, 'Corsair', 'Corsair Obsidian Series 500D (o variante de la serie Obsidian con panel lateral acrílico/vidrio y bahías frontales de 5.25", como el Corsair Obsidian 550D o 650D) Marca: Corsair Tipo de gabinete: Mid-', 89.0, 10, '/componentes/gabinete5.png', 8, 2, '{"compatibilidad_factor_forma": "ATX / Micro-ATX / Mini-ITX", "longitud_max_gpu": 360, "flujo_aire_airflow": "Mesh frontal optimizado ARGB"}'::jsonb, FALSE, FALSE),
(66, 'Mars Gaming MM1', 'Mars Gaming MM1 Marca: Mars Gaming Tipo de periférico: Mouse óptico para videojuegos (Gaming Mouse)', 49.0, 10, '/componentes/periferico1.png', 9, 2, '{"sensor_dpi_max": 12000, "polling_rate_hz": 1000, "peso_gramos_ergonomia": "90g ergonómico"}'::jsonb, FALSE, FALSE),
(67, 'E-Blue', 'E-Blue Cobra Junior (o E-Blue Elated / teclado gamer multimedia similar con retroiluminación LED) Marca: E-Blue Tipo de periférico: Teclado gamer de membrana con diseño multimedia', 49.0, 10, '/componentes/periferico2.png', 9, 2, '{"sensor_dpi_max": 12000, "polling_rate_hz": 1000, "peso_gramos_ergonomia": "90g ergonómico"}'::jsonb, FALSE, FALSE),
(68, 'Epson', 'Epson EcoTank L3150 (o modelo multifuncional de la serie EcoTank L3210 / L3110) Marca: Epson Tipo de periférico / dispositivo: Impresora multifuncional de inyección de tinta con sistema de tanque de t', 49.0, 10, '/componentes/periferico3.png', 9, 2, '{"sensor_dpi_max": 12000, "polling_rate_hz": 1000, "peso_gramos_ergonomia": "90g ergonómico"}'::jsonb, TRUE, FALSE),
(69, 'Thermaltake (Tt eSPORTS)', 'Thermaltake Tt eSPORTS Cronos Riing RGB (o Cronos RGB Gaming Headset) Marca: Thermaltake (Tt eSPORTS) Tipo de periférico: Auriculares gamer de diadema con micrófono integrado (Gaming Headset)', 49.0, 10, '/componentes/periferico4.png', 9, 2, '{"sensor_dpi_max": 12000, "polling_rate_hz": 1000, "peso_gramos_ergonomia": "90g ergonómico"}'::jsonb, FALSE, FALSE),
(70, 'Acer (línea Predator)', 'Acer Predator X34 (o Acer Predator Z35 / monitor curvo de la serie Predator) Marca: Acer (línea Predator) Tipo de periférico: Monitor curvo para videojuegos (Gaming Monitor) de alto rendimiento', 49.0, 10, '/componentes/periferico5.png', 9, 2, '{"sensor_dpi_max": 12000, "polling_rate_hz": 1000, "peso_gramos_ergonomia": "90g ergonómico"}'::jsonb, FALSE, FALSE),
(71, 'MSI', 'MSI GeForce GTX 960 / 970 / 1060 Gaming 2G/4G/6G (Diseño de la serie Twin Frozr V) Marca: MSI Tipo de componente: Tarjeta gráfica dedicada para videojuegos (GPU)', 499.0, 10, '/componentes/tarjetagrafica1.png', 2, 2, '{"vram_capacidad_gb": 2, "vram_tipo": "GDDR5", "nucleos_procesamiento": 1536, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "120 W (Conector 8-pin)", "tdp_watts": 120}'::jsonb, FALSE, FALSE),
(72, 'MSI', 'MSI GeForce GTX 980 Ti Lightning (o MSI GeForce GTX 780 Ti / 980 Lightning) Marca: MSI Tipo de componente: Tarjeta gráfica dedicada de gama alta orientada a entusiastas y overclocking extremo (serie L', 499.0, 10, '/componentes/tarjetagrafica2.png', 2, 2, '{"vram_capacidad_gb": 4, "vram_tipo": "GDDR5", "nucleos_procesamiento": 1536, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "250 W (Conector 8-pin)", "tdp_watts": 250}'::jsonb, TRUE, FALSE),
(73, 'Gigabyte GeForce GTX 1050 OC 2GB (GV-N1050OC-2GD)', 'Gigabyte GeForce GTX 1050 OC 2GB (GV-N1050OC-2GD) Marca: Gigabyte Tipo de componente: Tarjeta gráfica dedicada para videojuegos (GPU)', 499.0, 10, '/componentes/tarjetagrafica3.png', 2, 2, '{"vram_capacidad_gb": 4, "vram_tipo": "GDDR5", "nucleos_procesamiento": 1536, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "190 W (Conector 8-pin)", "tdp_watts": 190}'::jsonb, FALSE, FALSE),
(74, 'MSI Radeon R9 285 Gaming 2G OC Edition', 'MSI Radeon R9 285 Gaming 2G OC Edition Marca: MSI Tipo de componente: Tarjeta gráfica dedicada para videojuegos (GPU)', 179.0, 10, '/componentes/tarjetagrafica4.png', 2, 2, '{"vram_capacidad_gb": 2, "vram_tipo": "GDDR5", "nucleos_procesamiento": 1536, "ancho_bus_bits": 256, "tdp_conector_alimentacion": "145 W (Conector 8-pin)", "tdp_watts": 145}'::jsonb, FALSE, FALSE),
(75, 'ASUS ROG Strix GeForce RTX 3060 OC 12GB', 'ASUS ROG Strix GeForce RTX 3060 OC 12GB Marca: ASUS (línea ROG Strix) Tipo de componente: Tarjeta gráfica dedicada de gama media-alta para videojuegos y creación de contenido (GPU)', 299.0, 10, '/componentes/tarjetagrafica5.png', 2, 2, '{"vram_capacidad_gb": 12, "vram_tipo": "GDDR6", "nucleos_procesamiento": 3584, "ancho_bus_bits": 192, "tdp_conector_alimentacion": "170 W (Conector 8-pin)", "tdp_watts": 170}'::jsonb, FALSE, FALSE),
(76, 'G.SKILL Trident Z RGB', 'G.SKILL Trident Z RGB Marca: G.SKILL Tipo de componente: Memoria RAM de alto rendimiento para equipos de escritorio (Gaming / Enthusiast)', 69.0, 10, '/componentes/ram1.png', 4, 2, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3200, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, TRUE, FALSE),
(77, 'Kingston HyperX Fury DDR4', 'Kingston HyperX Fury DDR4 Marca: Kingston (línea HyperX) Tipo de componente: Memoria RAM DDR4 de alto rendimiento para equipos de escritorio (Gaming / Enthusiast)', 79.0, 10, '/componentes/ram2.png', 4, 2, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3200, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, FALSE),
(78, 'Corsair Vengeance LED', 'Corsair Vengeance LED Marca: Corsair Tipo de componente: Memoria RAM DDR4 de alto rendimiento para equipos de escritorio (Gaming / Enthusiast)', 69.0, 10, '/componentes/ram3.png', 4, 2, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3200, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, FALSE),
(79, 'Corsair Vengeance RGB Pro', 'Corsair Vengeance RGB Pro Marca: Corsair Tipo de componente: Memoria RAM DDR4 de alto rendimiento para equipos de escritorio (Gaming / Enthusiast)', 159.0, 10, '/componentes/ram4.png', 4, 2, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3200, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, FALSE, FALSE),
(80, 'Corsair Vengeance RGB', 'Corsair Vengeance RGB Marca: Corsair Tipo de componente: Memoria RAM DDR4 de alto rendimiento para equipos de escritorio (Gaming / Enthusiast)', 69.0, 10, '/componentes/ram5.png', 4, 2, '{"capacidad_gb": 16, "tipo_ddr": "DDR4", "frecuencia_mts": 3200, "latencia_cl": "CL16", "soporte_perfil_xmp_expo": true}'::jsonb, TRUE, FALSE),
(81, 'MSI Z77A-GD65 Gaming', 'MSI Z77A-GD65 Gaming Marca: MSI Tipo de componente: Placa madre (Motherboard) de alto rendimiento para equipos de escritorio de la serie Gaming', 189.0, 10, '/componentes/placamadre1.png', 3, 2, '{"chipset": "Intel Z77", "factor_forma": "ATX", "fases_alimentacion_vrm": 12, "conectividad_pcie_m2_wifi_audio": "PCIe 3.0 / M.2 NVMe / SupremeFX Audio"}'::jsonb, FALSE, FALSE),
(82, 'ASUS M5A78L-M PLUS/USB3', 'ASUS M5A78L-M PLUS/USB3 Marca: ASUS Tipo de componente: Placa madre (Motherboard) formato micro-ATX orientada a equipos de escritorio de gama de entrada y media', 129.0, 10, '/componentes/placamadre2.png', 3, 2, '{"chipset": "AMD 760G", "factor_forma": "Micro-ATX", "fases_alimentacion_vrm": 12, "conectividad_pcie_m2_wifi_audio": "PCIe 3.0 / M.2 NVMe / SupremeFX Audio"}'::jsonb, FALSE, FALSE),
(83, 'ASUS Z170-K', 'ASUS Z170-K Marca: ASUS Tipo de componente: Placa madre (Motherboard) de alto rendimiento para equipos de escritorio orientada a juegos y productividad', 189.0, 10, '/componentes/placamadre3.png', 3, 2, '{"chipset": "Intel Z170", "factor_forma": "ATX", "fases_alimentacion_vrm": 12, "conectividad_pcie_m2_wifi_audio": "PCIe 3.0 / M.2 NVMe / SupremeFX Audio"}'::jsonb, FALSE, FALSE),
(84, 'ASUS Z170-Deluxe', 'ASUS Z170-Deluxe Marca: ASUS Tipo de componente: Placa madre (Motherboard) de gama alta para equipos de escritorio y entusiastas (serie Signature)', 599.0, 10, '/componentes/placamadre4.png', 3, 2, '{"chipset": "Intel Z170", "factor_forma": "ATX", "fases_alimentacion_vrm": 12, "conectividad_pcie_m2_wifi_audio": "PCIe 3.0 / M.2 NVMe / SupremeFX Audio"}'::jsonb, TRUE, FALSE),
(85, 'ASUS ROG Maximus VIII Hero Alpha', 'ASUS ROG Maximus VIII Hero Alpha Marca: ASUS (línea ROG - Republic of Gamers) Tipo de componente: Placa madre (Motherboard) de gama alta para entusiastas y jugadores orientada a overclocking extremo', 599.0, 10, '/componentes/placamdre5.png', 3, 2, '{"chipset": "Intel Z170 ROG", "factor_forma": "ATX", "fases_alimentacion_vrm": 12, "conectividad_pcie_m2_wifi_audio": "PCIe 3.0 / M.2 NVMe / SupremeFX Audio"}'::jsonb, FALSE, FALSE);

-- Reajustar las secuencias tras insertar IDs explícitos
SELECT setval(pg_get_serial_sequence('categoria', 'id_categoria'), (SELECT MAX(id_categoria) FROM categoria));
SELECT setval(pg_get_serial_sequence('proveedor', 'id_proveedor'), (SELECT MAX(id_proveedor) FROM proveedor));
SELECT setval(pg_get_serial_sequence('producto', 'id_producto'), (SELECT MAX(id_producto) FROM producto));

-- ============================================================
--  CLIENTES, USUARIOS Y VENTAS DE EJEMPLO
-- ============================================================

INSERT INTO cliente (nombre, apellido, dni, email, telefono, direccion) VALUES
('Juan',   'Pérez',     '30111222', 'juan.perez@gmail.com',     '11-5555-1111', 'Av. Santa Fe 1200, CABA'),
('María',  'González',  '28999888', 'maria.gonzalez@gmail.com', '11-5555-2222', 'Callao 850, CABA'),
('Carlos', 'Rodríguez', '33444555', 'carlos.rod@hotmail.com',   '11-5555-3333', 'Mitre 470, Lanús'),
('Lucía',  'Fernández', '35777666', 'lucia.fer@gmail.com',      '11-5555-4444', 'San Martín 1500, Vicente López');

INSERT INTO usuario (nombre, email, clave, rol) VALUES
('Administrador', 'admin@iceicebaby.com',   'admin123',    'ADMIN'),
('Javier López',  'jlopez@iceicebaby.com',  'vendedor123', 'VENDEDOR'),
('Marta García',  'mgarcia@iceicebaby.com', 'vendedor123', 'VENDEDOR');

-- Venta 1: Juan Pérez compra una placa madre y un procesador (atiende Javier López)
INSERT INTO venta (fecha, id_cliente, id_usuario, total) VALUES
('2026-07-10 10:30:00', 1, 2, 0);

INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario)
SELECT 1, id_producto, 1, precio FROM producto WHERE id_producto IN (1, 3);

-- Venta 2: María González compra dos artículos (atiende Javier López)
INSERT INTO venta (fecha, id_cliente, id_usuario, total) VALUES
('2026-07-20 16:45:00', 2, 2, 0);

INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario)
SELECT 2, id_producto, 2, precio FROM producto WHERE id_producto IN (5, 8);

-- Venta 3: Carlos Rodríguez compra un artículo (atiende Marta García)
INSERT INTO venta (fecha, id_cliente, id_usuario, total) VALUES
('2026-07-25 11:15:00', 3, 3, 0);

INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario)
SELECT 3, id_producto, 1, precio FROM producto WHERE id_producto = 12;

-- El total de cada venta se calcula a partir de sus renglones, así no puede
-- quedar inconsistente con los precios del catálogo.
UPDATE venta v
SET total = (SELECT COALESCE(SUM(subtotal), 0) FROM detalle_venta d WHERE d.id_venta = v.id_venta);

-- Descontar del stock lo que se vendió en estas ventas de ejemplo
UPDATE producto p
SET stock = p.stock - COALESCE(
        (SELECT SUM(d.cantidad) FROM detalle_venta d WHERE d.id_producto = p.id_producto), 0)
WHERE EXISTS (SELECT 1 FROM detalle_venta d WHERE d.id_producto = p.id_producto);

-- ============================================================
--  FIN — para verificar que todo cargó bien:
--      SELECT * FROM v_ventas_detalle;
--      SELECT COUNT(*) FROM producto;
-- ============================================================
