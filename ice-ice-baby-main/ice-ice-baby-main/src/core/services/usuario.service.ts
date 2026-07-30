import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpService } from './http.service';
import { Usuario } from '../models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpService);

  getAll(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>('/usuarios');
  }

  create(payload: { nombre: string; email: string; rol: 'ADMIN' | 'VENDEDOR'; password?: string }): Observable<Usuario> {
    return this.http.post<Usuario>('/usuarios', payload);
  }
}
