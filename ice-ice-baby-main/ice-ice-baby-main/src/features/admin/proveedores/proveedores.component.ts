import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Proveedor } from '../../../core/models';
import { ProveedorService } from '../../../core/services/proveedor.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminHead } from '../../../shared/components/admin-head/admin-head.component';
import { Button } from '../../../shared/components/button/button.component';
import { Loader } from '../../../shared/components/loader/loader.component';
import { Modal } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-proveedores',
  standalone: true,
  imports: [ReactiveFormsModule, AdminHead, Button, Loader, Modal],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        eyebrow="Admin"
        titulo="Proveedores"
        descripcion="Administra los proveedores para el formulario de producto."
        nuevoLabel="+ Crear proveedor"
        (nuevo)="abrir()" />

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando proveedores..."></app-loader>
      } @else if (items().length === 0) {
        <div class="ice-empty-row">No hay proveedores. Creá el primero.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of items(); track p.id) {
                <tr>
                  <td>{{ p.id }}</td>
                  <td>{{ p.nombre }}</td>
                  <td class="text-ice-ink-muted">{{ p.telefono ?? '—' }}</td>
                  <td class="text-ice-ink-muted">{{ p.email ?? '—' }}</td>
                  <td>
                    <div class="ice-table-cell-actions">
                      <button
                        type="button"
                        class="ice-row-action danger"
                        (click)="eliminar(p)">
                        Eliminar
                      </button>
                    </div>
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
      title="Nuevo proveedor"
      (close)="cerrar()">
      <form [formGroup]="form" (ngSubmit)="guardar()" class="space-y-3">
        <label class="ice-field">
          <span>Nombre*</span>
          <input class="ice-input" formControlName="nombre" [class.is-invalid]="invalido('nombre')" />
        </label>
        <label class="ice-field">
          <span>Teléfono</span>
          <input class="ice-input" formControlName="telefono" />
        </label>
        <label class="ice-field">
          <span>Email</span>
          <input type="email" class="ice-input" formControlName="email" />
        </label>
        <label class="ice-field">
          <span>Dirección</span>
          <input class="ice-input" formControlName="direccion" />
        </label>
      </form>
      <div modalFooter class="flex justify-end gap-2">
        <button type="button" appButton variant="ghost" (click)="cerrar()">Cancelar</button>
        <button type="button" appButton [disabled]="form.invalid" (click)="guardar()">Guardar</button>
      </div>
    </app-modal>
  `,
})
export class Proveedores {
  private fb = inject(FormBuilder);
  private service = inject(ProveedorService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Proveedor[]>([]);
  protected readonly modalAbierto = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    telefono: [''],
    email: ['', [Validators.email]],
    direccion: [''],
  });

  constructor() {
    this.cargar();
  }

  protected invalido(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected abrir() {
    this.form.reset();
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
    this.service.create(payload).subscribe({
      next: (p) => {
        this.items.update((l) => [...l, p]);
        this.modalAbierto.set(false);
        this.toast.success('Proveedor creado.');
      },
      error: () => {},
    });
  }

  protected eliminar(p: Proveedor) {
    if (!confirm(`¿Eliminar el proveedor "${p.nombre}"?`)) return;
    this.service.delete(p.id).subscribe({
      next: () => {
        this.items.update((l) => l.filter((x) => x.id !== p.id));
        this.toast.success('Proveedor eliminado.');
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
