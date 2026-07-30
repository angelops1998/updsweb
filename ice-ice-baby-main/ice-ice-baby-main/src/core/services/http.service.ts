import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

/**
 * Servicio base HTTP.
 *  - Inyecta el token automáticamente cuando exista (login simple).
 *  - Centraliza el baseURL usando `environment.apiUrl`.
 *  - `postUnauthenticated` se usa para /login (sin token previo).
 */
@Injectable({ providedIn: 'root' })
export class HttpService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  private authHeaders(): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    try {
      const raw = localStorage.getItem('iibc.session');
      if (raw) {
        const u = JSON.parse(raw);
        if (u?.token) headers = headers.set('Authorization', `Bearer ${u.token}`);
      }
    } catch {
      /* ignore */
    }
    return headers;
  }

  get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Observable<T> {
    let httpParams: HttpParams | undefined;
    if (params) {
      let p = new HttpParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
      }
      httpParams = p;
    }
    return this.http.get<T>(this.base + path, {
      headers: this.authHeaders(),
      params: httpParams,
    });
  }

  postUnauthenticated<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.base + path, body, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
    });
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.base + path, body, { headers: this.authHeaders() });
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.base + path, body, { headers: this.authHeaders() });
  }

  patch<T>(path: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.base + path, body, { headers: this.authHeaders() });
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.base + path, { headers: this.authHeaders() });
  }
}
