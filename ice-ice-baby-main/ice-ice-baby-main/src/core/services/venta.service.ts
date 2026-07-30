import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Venta } from '../models';

export interface RegistroVentaPayload {
  idCliente: number;
  idUsuario: number;
  items: { idProducto: number; cantidad: number }[];
}

@Injectable({ providedIn: 'root' })
export class VentaService {
  private http = inject(HttpService);

  getAll(): Observable<Venta[]> {
    return this.http.get<Venta[]>('/ventas');
  }

  getById(id: number): Observable<Venta> {
    return this.http.get<Venta>(`/ventas/${id}`);
  }

  create(payload: RegistroVentaPayload): Observable<Venta> {
    return this.http.post<Venta>('/ventas', payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/ventas/${id}`);
  }
}
