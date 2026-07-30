export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  /** Campo usado por el formulario dinámico para renderizar la ficha técnica. */
  fichaTecnica?: string;
}

export interface Proveedor {
  id: number;
  nombre: string;
  telefono?: string;
  email?: string;
  direccion?: string;
}

export type FichaTecnica = Record<string, string | number | boolean | null | undefined>;

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
  categoria: Pick<Categoria, 'id' | 'nombre' | 'slug'>;
  proveedor?: Pick<Proveedor, 'id' | 'nombre'>;
  fichaTecnica?: FichaTecnica;
  oferta?: boolean;
  nuevo?: boolean;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  dni?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: 'ADMIN' | 'VENDEDOR';
}

export interface VentaItem {
  producto: Pick<Producto, 'id' | 'nombre' | 'precio'>;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id: number;
  fecha: string;
  cliente: Pick<Cliente, 'id' | 'nombre' | 'apellido'>;
  usuario: Pick<Usuario, 'id' | 'nombre'>;
  items: VentaItem[];
  total: number;
}

export interface CarritoItem {
  producto: Producto;
  cantidad: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}
