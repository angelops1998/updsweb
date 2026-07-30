import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Cliente } from '../models';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private http = inject(HttpService);

  getAll(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>('/clientes');
  }

  getById(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`/clientes/${id}`);
  }

  create(payload: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>('/clientes', payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/clientes/${id}`);
  }
}
