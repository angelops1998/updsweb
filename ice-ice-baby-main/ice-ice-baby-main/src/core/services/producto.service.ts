import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Producto } from '../models';

export type OrdenProducto = 'precio-asc' | 'precio-desc' | 'nombre-asc' | 'nombre-desc' | 'nuevos';

export interface ProductoFiltros {
  categoria?: string;
  q?: string;
  orden?: OrdenProducto;
}

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private http = inject(HttpService);

  getAll(filtros: ProductoFiltros = {}): Observable<Producto[]> {
    return this.http.get<Producto[]>('/productos', {
      categoria: filtros.categoria,
      q: filtros.q,
      orden: filtros.orden,
    });
  }

  getById(id: number): Observable<Producto> {
    return this.http.get<Producto>(`/productos/${id}`);
  }

  create(payload: Partial<Producto> & { fichaTecnica?: Record<string, unknown> }): Observable<Producto> {
    return this.http.post<Producto>('/productos', payload);
  }

  update(id: number, payload: Partial<Producto>): Observable<Producto> {
    return this.http.put<Producto>(`/productos/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/productos/${id}`);
  }
}

