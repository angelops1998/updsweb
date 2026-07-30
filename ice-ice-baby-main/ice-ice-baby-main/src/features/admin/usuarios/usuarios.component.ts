import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Usuario } from '../../../core/models';
import { UsuarioService } from '../../../core/services/usuario.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminHead } from '../../../shared/components/admin-head/admin-head.component';
import { Badge } from '../../../shared/components/badge/badge.component';
import { Button } from '../../../shared/components/button/button.component';
import { Loader } from '../../../shared/components/loader/loader.component';
import { Modal } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule, AdminHead, Badge, Button, Loader, Modal],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        eyebrow="Admin"
        titulo="Usuarios"
        descripcion="Usuarios con acceso al panel. Ninguno se muestra con su clave."
        nuevoLabel="+ Crear usuario"
        (nuevo)="abrir()" />

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando usuarios..."></app-loader>
      } @else if (items().length === 0) {
        <div class="ice-empty-row">No hay usuarios registrados.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              @for (u of items(); track u.id) {
                <tr>
                  <td>{{ u.id }}</td>
                  <td>{{ u.nombre }}</td>
                  <td class="text-ice-ink-muted">{{ u.email }}</td>
                  <td>
                    @if (u.rol === 'ADMIN') {
                      <app-badge variant="new">Admin</app-badge>
                    } @else {
                      <app-badge variant="neutral">Vendedor</app-badge>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </main>

    <app-modal
      [open]="modalAbierto()"
      title="Nuevo usuario"
      (close)="cerrar()">
      <form [formGroup]="form" (ngSubmit)="guardar()" class="space-y-3">
        <label class="ice-field">
          <span>Nombre*</span>
          <input class="ice-input" formControlName="nombre" [class.is-invalid]="invalido('nombre')" />
        </label>
        <label class="ice-field">
          <span>Email*</span>
          <input
            type="email"
            class="ice-input"
            formControlName="email"
            [class.is-invalid]="invalido('email')" />
          @if (invalido('email')) {
            <small class="ice-field-error">Email inválido.</small>
          }
        </label>
        <label class="ice-field">
          <span>Contraseña*</span>
          <input
            type="password"
            class="ice-input"
            formControlName="password"
            autocomplete="new-password"
            [class.is-invalid]="invalido('password')" />
        </label>
        <label class="ice-field">
          <span>Rol*</span>
          <select class="ice-input" formControlName="rol">
            <option value="VENDEDOR">Vendedor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
      </form>
      <div modalFooter class="flex justify-end gap-2">
        <button type="button" appButton variant="ghost" (click)="cerrar()">Cancelar</button>
        <button type="button" appButton [disabled]="form.invalid" (click)="guardar()">Guardar</button>
      </div>
    </app-modal>
  `,
})
export class Usuarios {
  private fb = inject(FormBuilder);
  private service = inject(UsuarioService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Usuario[]>([]);
  protected readonly modalAbierto = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rol: ['VENDEDOR', [Validators.required]],
  });

  constructor() {
    this.cargar();
  }

  protected invalido(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected abrir() {
    this.form.reset({ rol: 'VENDEDOR' });
    this.modalAbierto.set(true);
  }
  protected cerrar() {
    this.modalAbierto.set(false);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.getRawValue();
    this.service.create(payload as any).subscribe({
      next: (u) => {
        this.items.update((l) => [...l, u]);
        this.modalAbierto.set(false);
        this.toast.success('Usuario creado.');
      },
      error: () => {},
    });
  }

  private cargar() {
    this.service.getAll().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
