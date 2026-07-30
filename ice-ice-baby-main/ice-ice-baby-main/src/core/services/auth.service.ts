import { Injectable, signal, computed, inject } from '@angular/core';

import { HttpService } from './http.service';

export type Rol = 'ADMIN' | 'VENDEDOR';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  token?: string;
}

interface LoginResponse {
  usuario: Omit<UsuarioSesion, 'token'>;
  token?: string;
}

const STORAGE_KEY = 'iibc.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpService);

  private readonly _usuario = signal<UsuarioSesion | null>(this.restore());
  readonly usuario = this._usuario.asReadonly();
  readonly isLoggedIn = computed(() => this._usuario() !== null);
  readonly rol = computed(() => this._usuario()?.rol ?? null);

  /**
   * Devuelve un Observable que el llamador debe subscribir.
   * El componente decide navegación y feedback de error (el interceptor
   * global ya muestra toasts para 401/404/etc).
   */
  login(email: string, password: string) {
    return this.http.postUnauthenticated<LoginResponse>('/login', { email, password });
  }

  /**
   * Persiste la sesión tras un login exitoso.
   */
  storeSession(res: LoginResponse): UsuarioSesion {
    const user: UsuarioSesion = { ...res.usuario, token: res.token };
    this.persist(user);
    this._usuario.set(user);
    return user;
  }

  logout(): void {
    this._usuario.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  private persist(u: UsuarioSesion): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } catch {
      /* ignore */
    }
  }

  private restore(): UsuarioSesion | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UsuarioSesion) : null;
    } catch {
      return null;
    }
  }
}
