import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Categoria } from '../models';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpService);

  getAll(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/categorias');
  }

  create(payload: { nombre: string; slug?: string }): Observable<Categoria> {
    return this.http.post<Categoria>('/categorias', payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/categorias/${id}`);
  }
}

