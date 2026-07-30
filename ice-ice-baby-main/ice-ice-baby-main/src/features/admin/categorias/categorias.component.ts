import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria } from '../../../core/models';
import { CategoriaService } from '../../../core/services/categoria.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminHead } from '../../../shared/components/admin-head/admin-head.component';
import { Button } from '../../../shared/components/button/button.component';
import { Loader } from '../../../shared/components/loader/loader.component';
import { Modal } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-categorias',
  standalone: true,
  imports: [ReactiveFormsModule, AdminHead, Button, Loader, Modal],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        eyebrow="Admin"
        titulo="Categorías"
        descripcion="Administra las categorías de producto del catálogo."
        nuevoLabel="+ Crear categoría"
        (nuevo)="abrirNuevo()" />

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando categorías..."></app-loader>
      } @else if (items().length === 0) {
        <div class="ice-empty-row">No hay categorías. Creá la primera.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Slug</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (c of items(); track c.id) {
                <tr>
                  <td>{{ c.id }}</td>
                  <td>{{ c.nombre }}</td>
                  <td class="text-ice-ink-muted">{{ c.slug }}</td>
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
      title="Nueva categoría"
      (close)="cerrar()">
      <form [formGroup]="form" (ngSubmit)="guardar()" class="space-y-3">
        <label class="ice-field">
          <span>Nombre*</span>
          <input
            class="ice-input"
            formControlName="nombre"
            [class.is-invalid]="invalido('nombre')"
            placeholder="Ej: Tarjetas Gráficas" />
          @if (invalido('nombre')) {
            <small class="ice-field-error">Requerido.</small>
          }
        </label>
        <label class="ice-field">
          <span>Slug (opcional)</span>
          <input
            class="ice-input"
            formControlName="slug"
            placeholder="Se autogenera si lo vaciás" />
        </label>
      </form>
      <div modalFooter class="flex justify-end gap-2">
        <button type="button" appButton variant="ghost" (click)="cerrar()">Cancelar</button>
        <button type="button" appButton [disabled]="form.invalid" (click)="guardar()">Guardar</button>
      </div>
    </app-modal>
  `,
})
export class Categorias {
  private fb = inject(FormBuilder);
  private service = inject(CategoriaService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Categoria[]>([]);
  protected readonly modalAbierto = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    slug: [''],
  });

  constructor() {
    this.cargar();
  }

  protected invalido(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected abrirNuevo() {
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
    const { nombre, slug } = this.form.getRawValue();
    this.service.create({ nombre, slug: slug || undefined }).subscribe({
      next: (c) => {
        this.items.update((l) => [...l, c]);
        this.modalAbierto.set(false);
        this.toast.success('Categoría creada.');
      },
      error: () => {},
    });
  }

  protected eliminar(c: Categoria) {
    if (!confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    this.service.delete(c.id).subscribe({
      next: () => {
        this.items.update((l) => l.filter((x) => x.id !== c.id));
        this.toast.success('Categoría eliminada.');
      },
      // 409 (productos asociados) lo maneja el interceptor global (toast warning).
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
