import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Cliente } from '../../core/models';
import { ClienteService } from '../../core/services/cliente.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminHead } from '../../shared/components/admin-head/admin-head.component';
import { Button } from '../../shared/components/button/button.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { Modal } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [ReactiveFormsModule, AdminHead, Button, Loader, Modal],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        eyebrow="POS"
        titulo="Clientes"
        descripcion="Listado y alta de clientes. Sin claves, sin historial crediticio."
        nuevoLabel="+ Nuevo cliente"
        (nuevo)="abrir()" />

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando clientes..."></app-loader>
      } @else if (items().length === 0) {
        <div class="ice-empty-row">No hay clientes. Creá el primero.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre completo</th>
                <th>DNI</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (c of items(); track c.id) {
                <tr>
                  <td>{{ c.id }}</td>
                  <td>{{ c.nombre }} {{ c.apellido }}</td>
                  <td class="text-ice-ink-muted">{{ c.dni ?? '—' }}</td>
                  <td class="text-ice-ink-muted">{{ c.telefono ?? '—' }}</td>
                  <td class="text-ice-ink-muted">{{ c.email ?? '—' }}</td>
                  <td>
                    <div class="ice-table-cell-actions">
                      <button
                        type="button"
                        class="ice-row-action danger"
                        (click)="eliminar(c)">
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
      title="Nuevo cliente"
      (close)="cerrar()">
      <form [formGroup]="form" (ngSubmit)="guardar()" class="space-y-3">
        <div class="prod-row">
          <label class="ice-field">
            <span>Nombre*</span>
            <input class="ice-input" formControlName="nombre" [class.is-invalid]="invalido('nombre')" />
          </label>
          <label class="ice-field">
            <span>Apellido*</span>
            <input class="ice-input" formControlName="apellido" [class.is-invalid]="invalido('apellido')" />
          </label>
        </div>
        <label class="ice-field">
          <span>DNI</span>
          <input class="ice-input" formControlName="dni" />
        </label>
        <label class="ice-field">
          <span>Teléfono</span>
          <input class="ice-input" formControlName="telefono" />
        </label>
        <label class="ice-field">
          <span>Email</span>
          <input type="email" class="ice-input" formControlName="email" [class.is-invalid]="invalido('email')" />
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
export class Clientes {
  private fb = inject(FormBuilder);
  private service = inject(ClienteService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Cliente[]>([]);
  protected readonly modalAbierto = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    apellido: ['', [Validators.required]],
    dni: [''],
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
      next: (c) => {
        this.items.update((l) => [...l, c]);
        this.modalAbierto.set(false);
        this.toast.success('Cliente creado.');
      },
      error: () => {},
    });
  }

  protected eliminar(c: Cliente) {
    if (!confirm(`¿Eliminar al cliente "${c.nombre} ${c.apellido}"?`)) return;
    this.service.delete(c.id).subscribe({
      next: () => {
        this.items.update((l) => l.filter((x) => x.id !== c.id));
        this.toast.success('Cliente eliminado.');
      },
      // 409 (con ventas) → interceptor global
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
