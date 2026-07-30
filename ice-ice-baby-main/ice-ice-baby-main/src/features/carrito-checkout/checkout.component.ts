import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Cliente } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ClienteService } from '../../core/services/cliente.service';
import { ToastService } from '../../core/services/toast.service';
import { VentaService } from '../../core/services/venta.service';
import { Button } from '../../shared/components/button/button.component';
import { CrackedIceDivider } from '../../shared/components/cracked-ice/cracked-ice.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { Modal } from '../../shared/components/modal/modal.component';
import { PrecioPipe } from '../../shared/pipes/precio.pipe';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    Button,
    Modal,
    Loader,
    CrackedIceDivider,
    PrecioPipe,
  ],
  template: `
    <main class="ice-container py-10">
      <p class="ice-eyebrow">Checkout</p>
      <h1 class="ice-section-title mt-1">Confirmar <span class="text-ice-accent">compra</span></h1>

      @if (cart.items().length === 0) {
        <div class="ice-catalogo-empty">
          <p class="text-3xl mb-2" aria-hidden="true">🛒</p>
          <h2 class="ice-section-title">No hay items en el carrito</h2>
          <a routerLink="/catalogo" appButton class="mt-4">Ir al catálogo</a>
        </div>
      } @else {
        <div class="checkout-wrap">
          <section class="checkout-cliente">
            <h2 class="ice-section-title">Cliente</h2>
            <p class="text-ice-ink-muted text-sm mb-3">
              Elegí un cliente existente o registrá uno nuevo directamente.
            </p>

            <div class="checkout-cliente-actions">
              <select
                class="ice-input"
                [value]="clienteId()"
                (change)="onSelectCliente($event)"
                aria-label="Cliente existente">
                <option value="">— Nuevo cliente —</option>
                @for (c of clientes(); track c.id) {
                  <option [value]="c.id">{{ c.nombre }} {{ c.apellido }}{{ c.email ? ' (' + c.email + ')' : '' }}</option>
                }
              </select>
              <button type="button" appButton variant="ghost" (click)="abrirNuevo()">
                + Alta de cliente
              </button>
            </div>

            @if (clienteSeleccionado()) {
              <p class="checkout-cliente-info">
                <strong>{{ clienteSeleccionado()!.nombre }} {{ clienteSeleccionado()!.apellido }}</strong>
                @if (clienteSeleccionado()!.telefono) {
                  · <span class="text-ice-ink-muted">{{ clienteSeleccionado()!.telefono }}</span>
                }
              </p>
            }
          </section>

          <section class="checkout-items">
            <h2 class="ice-section-title">Resumen</h2>
            <app-cracked-ice class="block -mx-4 my-2"></app-cracked-ice>
            <ul class="checkout-items-list">
              @for (item of cart.items(); track item.producto.id) {
                <li>
                  <span class="checkout-item-name">{{ item.producto.nombre }}</span>
                  <span class="text-ice-ink-muted">× {{ item.cantidad }}</span>
                  <span class="checkout-item-sub">{{ item.cantidad * item.producto.precio | precio }}</span>
                </li>
              }
            </ul>
            <div class="checkout-total">
              <span>Total</span><span>{{ cart.total() | precio }}</span>
            </div>
          </section>
        </div>

        <div class="checkout-confirm">
          <button appButton size="lg" [disabled]="submitting() || !clienteId()" (click)="confirmar()">
            @if (submitting()) {
              <app-loader></app-loader> Procesando…
            } @else {
              Confirmar compra
            }
          </button>
          <a routerLink="/carrito" appButton variant="ghost" size="lg">Volver al carrito</a>
        </div>
      }
    </main>

    <!-- Modal alta rápida de cliente -->
    <app-modal
      [open]="modalNuevo()"
      title="Alta rápida de cliente"
      (close)="cerrarNuevo()">
      <form [formGroup]="nuevoForm" (ngSubmit)="guardarNuevo()" class="space-y-3">
        <label class="ice-field">
          <span>Nombre*</span>
          <input class="ice-input" formControlName="nombre" [class.is-invalid]="invalidNuevo('nombre')" />
        </label>
        <label class="ice-field">
          <span>Apellido*</span>
          <input class="ice-input" formControlName="apellido" [class.is-invalid]="invalidNuevo('apellido')" />
        </label>
        <label class="ice-field">
          <span>Teléfono</span>
          <input class="ice-input" formControlName="telefono" />
        </label>
        <label class="ice-field">
          <span>Email</span>
          <input type="email" class="ice-input" formControlName="email" />
        </label>
      </form>
      <div modalFooter class="flex justify-end gap-2">
        <button type="button" appButton variant="ghost" (click)="cerrarNuevo()">Cancelar</button>
        <button type="button" appButton [disabled]="!nuevoForm.valid" (click)="guardarNuevo()">Guardar</button>
      </div>
    </app-modal>

    <!-- Pantalla success -->
    @if (lastVenta()) {
      <app-modal [open]="!!lastVenta()" title="¡Compra confirmada!" (close)="cerrarSuccess()">
        <p class="text-ice-ink-muted mb-2">Venta registrada con éxito.</p>
        <p class="text-sm text-ice-ink-muted">N° de venta: <strong>#{{ lastVenta()?.id }}</strong></p>
        <p class="text-sm text-ice-ink-muted">Total: <strong>{{ lastVenta()?.total | precio }}</strong></p>
        <div modalFooter class="flex justify-end gap-2">
          <a routerLink="/ventas" appButton (click)="cerrarSuccess()">Ir a Ventas</a>
          <button type="button" appButton variant="ghost" (click)="seguirComprando()">Seguir comprando</button>
        </div>
      </app-modal>
    }
  `,
})
export class Checkout {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected cart = inject(CartService);
  protected auth = inject(AuthService);
  private clienteService = inject(ClienteService);
  private ventaService = inject(VentaService);
  private toast = inject(ToastService);

  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly clienteId = signal<number | null>(null);
  protected readonly clienteSeleccionado = computed<Cliente | null>(
    () => this.clientes().find((c) => c.id === this.clienteId()) ?? null,
  );

  protected readonly modalNuevo = signal(false);
  protected readonly submitting = signal(false);
  protected readonly lastVenta = signal<{ id: number; total: number } | null>(null);

  readonly nuevoForm = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    telefono: [''],
    email: ['', Validators.email],
  });

  constructor() {
    this.cargarClientes();
  }

  protected invalidNuevo(name: string): boolean {
    const c = this.nuevoForm.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  private cargarClientes() {
    this.clienteService.getAll().subscribe({
      next: (list) => this.clientes.set(list),
      error: () => this.clientes.set([]),
    });
  }

  protected onSelectCliente(e: Event) {
    const v = Number((e.target as HTMLSelectElement).value);
    this.clienteId.set(v || null);
  }

  protected abrirNuevo() {
    this.nuevoForm.reset();
    this.modalNuevo.set(true);
  }

  protected cerrarNuevo() {
    this.modalNuevo.set(false);
  }

  protected guardarNuevo() {
    if (this.nuevoForm.invalid) {
      this.nuevoForm.markAllAsTouched();
      return;
    }
    const payload = this.nuevoForm.getRawValue();
    this.clienteService.create(payload).subscribe({
      next: (c) => {
        this.clientes.update((list) => [...list, c]);
        this.clienteId.set(c.id);
        this.modalNuevo.set(false);
        this.toast.success('Cliente creado.');
      },
      error: () => {
        /* interceptor toast */
      },
    });
  }

  protected async confirmar() {
    const clienteId = this.clienteId();
    if (!clienteId) {
      this.toast.warning('Seleccioná o registrá un cliente.');
      return;
    }
    const usuario = this.auth.usuario();
    if (!usuario) {
      this.toast.warning('No hay usuario logueado.');
      return;
    }

    this.submitting.set(true);
    const items = this.cart.items().map((i) => ({
      idProducto: i.producto.id,
      cantidad: i.cantidad,
    }));

    this.ventaService.create({ idCliente: clienteId, idUsuario: usuario.id, items }).subscribe({
      next: (v) => {
        this.submitting.set(false);
        this.lastVenta.set({ id: v.id, total: v.total });
        this.cart.clear();
      },
      error: () => this.submitting.set(false),
    });
  }

  protected cerrarSuccess() {
    this.lastVenta.set(null);
    this.router.navigate(['/ventas']);
  }

  protected seguirComprando() {
    this.lastVenta.set(null);
    this.router.navigate(['/catalogo']);
  }
}
