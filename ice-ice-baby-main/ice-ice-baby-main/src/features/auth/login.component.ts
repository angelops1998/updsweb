import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { Button } from '../../shared/components/button/button.component';
import { Loader } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, Button, Loader],
  template: `
    <main class="ice-login">
      <form [formGroup]="form" (ngSubmit)="submit()" class="ice-login-card ice-glass">
        <div class="ice-login-brand">
          <img src="logo.png" alt="Ice Ice Baby Computer" class="ice-logo-img" width="40" height="40" />
          <h1 class="ice-section-title">Bienvenido de nuevo</h1>
          <p class="ice-login-sub">Ingresá para administrar Ice Ice Baby Computer.</p>
        </div>

        <label class="ice-field">
          <span>Email</span>
          <input
            type="email"
            formControlName="email"
            class="ice-input"
            placeholder="admin@iibc.com"
            autocomplete="email"
            [class.is-invalid]="invalid('email')"
          />
          @if (invalid('email')) {
            <small class="ice-field-error">Ingresá un email válido.</small>
          }
        </label>

        <label class="ice-field">
          <span>Contraseña</span>
          <input
            type="password"
            formControlName="password"
            class="ice-input"
            placeholder="••••••••"
            autocomplete="current-password"
            [class.is-invalid]="invalid('password')"
          />
          @if (invalid('password')) {
            <small class="ice-field-error">La contraseña es requerida.</small>
          }
        </label>

        @if (errorMsg()) {
          <p class="ice-field-error" role="alert">{{ errorMsg() }}</p>
        }

        <button
          appButton
          type="submit"
          size="lg"
          [block]="true"
          [disabled]="loading()"
        >
          @if (loading()) {
            <app-loader></app-loader> Entrando…
          } @else {
            Iniciar sesión
          }
        </button>

        <p class="ice-login-footer">
          ¿Todavía no tenés cuenta?
          <a routerLink="/">Solicitá acceso</a>
        </p>
      </form>
    </main>
  `,
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly errorMsg = signal('');

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

  protected invalid(name: 'email' | 'password'): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected submit() {
    this.errorMsg.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        const user = this.auth.storeSession(res);
        this.loading.set(false);
        this.router.navigate([user.rol === 'ADMIN' ? '/admin/productos' : '/ventas']);
      },
      error: (err) => {
        this.loading.set(false);
        // El interceptor global ya muestra el toast. Reservamos este texto
        // como fallback en línea bajo el botón.
        this.errorMsg.set(
          err?.status === 401
            ? 'Credenciales inválidas.'
            : 'No se pudo iniciar sesión. Probá nuevamente.',
        );
      },
    });
  }
}
