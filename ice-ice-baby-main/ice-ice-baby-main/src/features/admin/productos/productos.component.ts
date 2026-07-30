import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria, Producto, Proveedor } from '../../../core/models';
import { CategoriaService } from '../../../core/services/categoria.service';
import { ProductoService } from '../../../core/services/producto.service';
import { ProveedorService } from '../../../core/services/proveedor.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminHead } from '../../../shared/components/admin-head/admin-head.component';
import { Badge } from '../../../shared/components/badge/badge.component';
import { Button } from '../../../shared/components/button/button.component';
import { CrackedIceDivider } from '../../../shared/components/cracked-ice/cracked-ice.component';
import { Loader } from '../../../shared/components/loader/loader.component';
import { Modal } from '../../../shared/components/modal/modal.component';
import { PrecioPipe } from '../../../shared/pipes/precio.pipe';
import { CampoFicha, fichaDeCategoria } from './ficha-tecnica.map';

import { IMAGENES_SIN_ASIGNAR, PRODUCTOS_PENDIENTES } from '../../../core/data/inventory-data.const';

type Modo = 'alta' | 'edicion';

interface FilaProducto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
}

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    AdminHead,
    Badge,
    Button,
    CrackedIceDivider,
    Loader,
    Modal,
    PrecioPipe,
  ],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        eyebrow="Admin"
        titulo="Productos"
        descripcion="Alta y edición de productos con ficha técnica dinámica por categoría."
        nuevoLabel="+ Crear producto"
        (nuevo)="abrirAlta()" />

      <div class="reportes-inventario grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
        <div class="ice-card p-4 rounded-xl border border-ice-border bg-ice-card">
          <h3 class="text-base font-bold text-ice-text flex items-center gap-2">
            <span>🖼️</span> Imágenes sin asignar ({{ imagenesSinAsignar.length }})
          </h3>
          <p class="text-xs text-ice-ink-muted mt-1">
            Archivos de imagen que no se pudieron asociar con certeza a ningún producto de los archivos de texto:
          </p>
          <ul class="mt-2 text-xs space-y-1 font-mono text-ice-accent">
            @for (img of imagenesSinAsignar; track img) {
              <li class="bg-ice-base p-1.5 rounded border border-ice-border/50">{{ img }}</li>
            }
          </ul>
        </div>

        <div class="ice-card p-4 rounded-xl border border-ice-border bg-ice-card">
          <h3 class="text-base font-bold text-ice-text flex items-center gap-2">
            <span>⚠️</span> Productos pendientes de revisión ({{ productosPendientes.length }})
          </h3>
          <p class="text-xs text-ice-ink-muted mt-1">
            Productos con datos incompletos o pendientes de vincular según las reglas de validación:
          </p>
          <ul class="mt-2 text-xs space-y-2">
            @for (p of productosPendientes; track p.nombre) {
              <li class="bg-ice-base p-2 rounded border border-amber-200 text-amber-800">
                <strong>{{ p.nombre }}</strong> ({{ p.categoria }})
                <p class="text-[11px] text-amber-700 mt-0.5">{{ p.motivo }}</p>
              </li>
            }
          </ul>
        </div>
      </div>

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando productos..."></app-loader>
      } @else if (filas().length === 0) {
        <div class="ice-empty-row">No hay productos. Creá el primero.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th class="text-right">Precio</th>
                <th class="text-right">Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of filas(); track p.id) {
                <tr>
                  <td>{{ p.id }}</td>
                  <td>
                    @if (p.imagenUrl) {
                      <img
                        [src]="p.imagenUrl"
                        [alt]="p.nombre"
                        width="40"
                        height="40"
                        loading="lazy"
                        decoding="async"
                        class="admin-thumb" />
                    } @else {
                      <div class="admin-thumb admin-thumb-empty">❄</div>
                    }
                  </td>
                  <td>{{ p.nombre }}</td>
                  <td><app-badge variant="neutral">{{ p.categoria }}</app-badge></td>
                  <td class="text-right">{{ p.precio | precio }}</td>
                  <td class="text-right">{{ p.stock }}</td>
                  <td>
                    <div class="ice-table-cell-actions">
                      <button
                        type="button"
                        class="ice-row-action"
                        (click)="abrirEdicion(p.id)">Editar</button>
                      <button
                        type="button"
                        class="ice-row-action danger"
                        (click)="eliminar(p.id)">Eliminar</button>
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
      [title]="modo() === 'alta' ? 'Nuevo producto' : 'Editar producto'"
      size="lg"
      (close)="cerrar()">
      <form [formGroup]="form" (ngSubmit)="guardar()">
        <div class="prod-grid">
          <div class="prod-left">
            <label class="ice-field">
              <span>Categoría*</span>
              <select class="ice-input" formControlName="categoriaId" (change)="onCategoriaChange()">
                <option value="">— Seleccioná —</option>
                @for (c of categorias(); track c.id) {
                  <option [value]="c.id">{{ c.nombre }}</option>
                }
              </select>
            </label>

            <label class="ice-field">
              <span>Proveedor*</span>
              <select class="ice-input" formControlName="proveedorId">
                <option value="">— Seleccioná —</option>
                @for (p of proveedores(); track p.id) {
                  <option [value]="p.id">{{ p.nombre }}</option>
                }
              </select>
            </label>

            <label class="ice-field">
              <span>Nombre*</span>
              <input class="ice-input" formControlName="nombre" [class.is-invalid]="invalido('nombre')" />
            </label>

            <label class="ice-field">
              <span>Descripción</span>
              <textarea class="ice-input" rows="2" formControlName="descripcion"></textarea>
            </label>

            <div class="prod-row">
              <label class="ice-field">
                <span>Precio*</span>
                <input type="number" min="0" step="0.01" class="ice-input" formControlName="precio" />
              </label>
              <label class="ice-field">
                <span>Stock*</span>
                <input type="number" min="0" step="1" class="ice-input" formControlName="stock" />
              </label>
            </div>

            <div class="prod-row prod-row-check">
              <label class="ice-field-check">
                <input type="checkbox" formControlName="nuevo" />
                <span>Nuevo (badge)</span>
              </label>
              <label class="ice-field-check">
                <input type="checkbox" formControlName="oferta" />
                <span>Oferta (badge)</span>
              </label>
            </div>
          </div>

          <div class="prod-right">
            <div class="prod-imagen">
              <span class="ice-field-label">Imagen del producto</span>
              <div class="prod-imagen-drop">
                @if (previewImagen()) {
                  <img [src]="previewImagen()" alt="preview" class="prod-imagen-preview" />
                } @else {
                  <span class="prod-imagen-hint">Soltá o seleccioná una imagen</span>
                }
              </div>
              <input
                type="file"
                accept="image/*"
                (change)="onFile($event)"
                class="prod-imagen-input" />
            </div>
          </div>
        </div>

        <app-cracked-ice class="block -mx-4 my-4"></app-cracked-ice>

        <h2 class="ice-section-title ficha-title">Ficha técnica</h2>
        @if (camposFicha().length === 0) {
          <p class="text-ice-ink-muted text-sm">
            Elegí una categoría para ver los campos de ficha técnica.
          </p>
        } @else {
          <div class="ficha-grid">
            @for (campo of camposFicha(); track campo.key) {
              <dt>{{ campo.label }}{{ campo.unidad ? ' (' + campo.unidad + ')' : '' }}</dt>
              <dd>
                @switch (campo.tipo) {
                  @case ('checkbox') {
                    <input type="checkbox" [formControlName]="campo.key" />
                  }
                  @case ('select') {
                    <select class="ice-input" [formControlName]="campo.key">
                      <option value="">—</option>
                      @for (opt of campo.opciones; track opt) {
                        <option [value]="opt">{{ opt }}</option>
                      }
                    </select>
                  }
                  @case ('number') {
                    <input type="number" class="ice-input" [formControlName]="campo.key" />
                  }
                  @default {
                    <input type="text" class="ice-input" [formControlName]="campo.key" />
                  }
                }
              </dd>
            }
          </div>
        }
      </form>
      <div modalFooter class="flex justify-end gap-2">
        <button type="button" appButton variant="ghost" (click)="cerrar()">Cancelar</button>
        <button type="button" appButton [disabled]="form.invalid" (click)="guardar()">Guardar</button>
      </div>
    </app-modal>
  `,
})
export class Productos {
  protected readonly imagenesSinAsignar = IMAGENES_SIN_ASIGNAR;
  protected readonly productosPendientes = PRODUCTOS_PENDIENTES;
  private fb = inject(FormBuilder);
  private service = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private proveedorService = inject(ProveedorService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly filas = signal<FilaProducto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly proveedores = signal<Proveedor[]>([]);
  protected readonly modalAbierto = signal(false);
  protected readonly previewImagen = signal<string | null>(null);

  protected readonly modo = signal<Modo>('alta');
  protected readonly editandoId = signal<number | null>(null);

  protected readonly camposFicha = computed<CampoFicha[]>(() => {
    const id = this.form?.get('categoriaId')?.value;
    const cat = this.categorias().find((c) => String(c.id) === String(id));
    return fichaDeCategoria(cat?.slug);
  });

  protected readonly form = this.fb.nonNullable.group({
    categoriaId: [null as number | null, Validators.required],
    proveedorId: [null as number | null, Validators.required],
    nombre: ['', [Validators.required]],
    descripcion: [''],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    nuevo: [false],
    oferta: [false],
    imagenUrl: ['' as string],
  });

  private fichaGroup: Record<string, any> = {};

  constructor() {
    this.cargarCategorias();
    this.cargarProveedores();
    this.cargar();
  }

  protected invalido(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected onCategoriaChange() {
    this.actualizarFichaGroup();
  }

  protected onFile(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.previewImagen.set(reader.result as string);
    reader.readAsDataURL(file);
    // Nota: aquí se guarda la dataURL como imagenUrl. En producción conviene
    // subir el archivo a un backend/CDN y guardar la URL final.
  }

  protected abrirAlta() {
    this.modo.set('alta');
    this.editandoId.set(null);
    this.previewImagen.set(null);
    this.form.reset({
      categoriaId: null,
      proveedorId: null,
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      nuevo: false,
      oferta: false,
      imagenUrl: '',
    });
    this.limpiarFichaGroup();
    this.modalAbierto.set(true);
  }

  protected abrirEdicion(id: number) {
    this.modo.set('edicion');
    this.editandoId.set(id);
    this.service.getById(id).subscribe({
      next: (p) => {
        this.form.reset({
          categoriaId: p.categoria?.id ?? null,
          proveedorId: p.proveedor?.id ?? null,
          nombre: p.nombre,
          descripcion: p.descripcion ?? '',
          precio: p.precio,
          stock: p.stock,
          nuevo: p.nuevo ?? false,
          oferta: p.oferta ?? false,
          imagenUrl: p.imagenUrl ?? '',
        });
        this.previewImagen.set(p.imagenUrl ?? null);
        this.actualizarFichaGroup(p.fichaTecnica ?? {});
        this.modalAbierto.set(true);
      },
      error: () => {},
    });
  }

  protected cerrar() {
    this.modalAbierto.set(false);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const base = this.form.getRawValue();
    const fichaValues: Record<string, unknown> = {};
    for (const c of this.camposFicha()) {
      const ctrl = this.form.get(c.key);
      if (ctrl) fichaValues[c.key] = ctrl.value;
    }
    const cat = this.categorias().find((c) => c.id === base.categoriaId);

    const payload: any = {
      nombre: base.nombre,
      descripcion: base.descripcion,
      precio: base.precio,
      stock: base.stock,
      nuevo: base.nuevo,
      oferta: base.oferta,
      imagenUrl: this.previewImagen() ?? base.imagenUrl,
      categoria: cat ?? undefined,
      proveedor: this.proveedores().find((p) => p.id === base.proveedorId) ?? undefined,
      fichaTecnica: fichaValues,
    };

    const id = this.editandoId();
    if (this.modo() === 'alta') {
      this.service.create(payload).subscribe({
        next: () => {
          this.toast.success('Producto creado.');
          this.modalAbierto.set(false);
          this.cargar();
        },
        error: () => {},
      });
    } else if (id != null) {
      this.service.update(id, payload).subscribe({
        next: () => {
          this.toast.success('Producto actualizado.');
          this.modalAbierto.set(false);
          this.cargar();
        },
        error: () => {},
      });
    }
  }

  protected eliminar(id: number) {
    if (!confirm(`¿Eliminar el producto #${id}?`)) return;
    this.service.delete(id).subscribe({
      next: () => {
        this.filas.update((l) => l.filter((x) => x.id !== id));
        this.toast.success('Producto eliminado.');
      },
      // 409 (en ventas) lo maneja el interceptor global.
      error: () => {},
    });
  }

  private cargar() {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (list) => {
        this.filas.set(
          list.map((p) => ({
            id: p.id,
            nombre: p.nombre,
            categoria: p.categoria?.nombre ?? '—',
            precio: p.precio,
            stock: p.stock,
            imagenUrl: p.imagenUrl,
          })),
        );
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  private cargarCategorias() {
    this.categoriaService.getAll().subscribe({
      next: (list) => this.categorias.set(list),
      error: () => this.categorias.set([]),
    });
  }
  private cargarProveedores() {
    this.proveedorService.getAll().subscribe({
      next: (list) => this.proveedores.set(list),
      error: () => this.proveedores.set([]),
    });
  }

  private actualizarFichaGroup(valoresIniciales: Record<string, unknown> = {}) {
    const campos = this.camposFicha();
    // Limpia controles anteriores que no pertenezcan a la nueva categoría.
    for (const key of Object.keys(this.fichaGroup)) {
      if (!campos.find((c) => c.key === key)) {
        (this.form as any).removeControl(key);
        delete this.fichaGroup[key];
      }
    }
    for (const c of campos) {
      const existing = this.fichaGroup[c.key];
      const init = valoresIniciales[c.key] ?? (c.tipo === 'checkbox' ? false : '');
      if (!existing) {
        (this.form as any).addControl(c.key, this.fb.control(init));
        this.fichaGroup[c.key] = true;
      } else {
        this.form.get(c.key)?.setValue(init);
      }
    }
  }

  private limpiarFichaGroup() {
    for (const key of Object.keys(this.fichaGroup)) {
      (this.form as any).removeControl(key);
    }
    this.fichaGroup = {};
  }
}
