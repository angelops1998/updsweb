import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Proveedor } from '../models';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private http = inject(HttpService);

  getAll(): Observable<Proveedor[]> {
    return this.http.get<Proveedor[]>('/proveedores');
  }

  create(payload: Partial<Proveedor>): Observable<Proveedor> {
    return this.http.post<Proveedor>('/proveedores', payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/proveedores/${id}`);
  }
}
