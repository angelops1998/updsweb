import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Venta } from '../../core/models';
import { VentaService } from '../../core/services/venta.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminHead } from '../../shared/components/admin-head/admin-head.component';
import { Button } from '../../shared/components/button/button.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { Modal } from '../../shared/components/modal/modal.component';
import { PrecioPipe } from '../../shared/pipes/precio.pipe';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [AdminHead, Button, Loader, Modal, PrecioPipe, DatePipe],
  template: `
    <main class="ice-container py-10">
      <app-admin-head
        [showNuevo]="false"
        eyebrow="POS"
        titulo="Ventas"
        descripcion="Historial de ventas registradas. Anulación con confirmación." />

      @if (loading()) {
        <app-loader [overlay]="false" label="Cargando ventas..."></app-loader>
      } @else if (items().length === 0) {
        <div class="ice-empty-row">No hay ventas registradas.</div>
      } @else {
        <div class="ice-table-wrap">
          <table class="ice-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Vendedor</th>
                <th class="text-right">Items</th>
                <th class="text-right">Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (v of items(); track v.id) {
                <tr>
                  <td>{{ v.id }}</td>
                  <td>{{ v.fecha | date: 'dd/MM/yyyy HH:mm' }}</td>
                  <td>{{ v.cliente.nombre }} {{ v.cliente.apellido }}</td>
                  <td class="text-ice-ink-muted">{{ v.usuario.nombre }}</td>
                  <td class="text-right">{{ v.items.length }}</td>
                  <td class="text-right">{{ v.total | precio }}</td>
                  <td>
                    <div class="ice-table-cell-actions">
                      <button type="button" class="ice-row-action" (click)="ver(v)">Ver</button>
                      <button type="button" class="ice-row-action danger" (click)="anular(v)">Anular</button>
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
      [open]="!!ventaSeleccionada()"
      title="Detalle de venta"
      size="lg"
      (close)="cerrar()">
      @if (ventaSeleccionada(); as v) {
        <div class="venta-detalle">
          <p class="ice-eyebrow">Venta #{{ v.id }}</p>
          <p class="text-ice-ink-muted text-sm">
            {{ v.fecha | date: 'dd/MM/yyyy HH:mm' }}
          </p>
          <div class="venta-detalle-grid">
            <div>
              <p class="venta-detalle-h">Cliente</p>
              <p>{{ v.cliente.nombre }} {{ v.cliente.apellido }}</p>
            </div>
            <div>
              <p class="venta-detalle-h">Vendedor</p>
              <p>{{ v.usuario.nombre }}</p>
            </div>
          </div>

          <h3 class="ice-section-title ficha-title">Items</h3>
          <ul class="checkout-items-list">
            @for (it of v.items; track it.producto.id) {
              <li>
                <span class="checkout-item-name">{{ it.producto.nombre }}</span>
                <span class="text-ice-ink-muted">× {{ it.cantidad }}</span>
                <span class="checkout-item-sub">{{ it.subtotal | precio }}</span>
              </li>
            }
          </ul>
          <div class="checkout-total">
            <span>Total</span><span>{{ v.total | precio }}</span>
          </div>
        </div>
      }
      <div modalFooter class="flex justify-end gap-2">
        @if (ventaSeleccionada(); as v) {
          <button type="button" appButton variant="danger" (click)="anular(v)">Anular venta</button>
        }
        <button type="button" appButton variant="ghost" (click)="cerrar()">Cerrar</button>
      </div>
    </app-modal>
  `,
})
export class Ventas {
  private service = inject(VentaService);
  private toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly items = signal<Venta[]>([]);
  protected readonly ventaSeleccionada = signal<Venta | null>(null);

  constructor() {
    this.cargar();
  }

  protected ver(v: Venta) {
    this.ventaSeleccionada.set(v);
  }

  protected cerrar() {
    this.ventaSeleccionada.set(null);
  }

  protected anular(v: Venta) {
    if (!confirm(`¿Anular la venta #${v.id}? Esta acción no se puede deshacer.`)) return;
    this.service.delete(v.id).subscribe({
      next: () => {
        this.items.update((l) => l.filter((x) => x.id !== v.id));
        this.ventaSeleccionada.set(null);
        this.toast.success('Venta anulada.');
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
