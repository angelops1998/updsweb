import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Producto } from '../../core/models';
import { ProductoService } from '../../core/services/producto.service';
import { CartService } from '../../core/services/cart.service';
import { FlyToCartService } from '../../core/services/fly-to-cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Button } from '../../shared/components/button/button.component';
import { Badge } from '../../shared/components/badge/badge.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { CrackedIceDivider } from '../../shared/components/cracked-ice/cracked-ice.component';
import { PrecioPipe } from '../../shared/pipes/precio.pipe';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [
    RouterLink,
    Button,
    Badge,
    Loader,
    CrackedIceDivider,
    PrecioPipe,
  ],
  template: `
    <main class="ice-container py-10">
      @if (loading()) {
        <div class="ice-catalogo-loader">
          <app-loader [overlay]="false" label="Cargando producto..."></app-loader>
        </div>
      } @else if (!producto()) {
        <div class="ice-catalogo-empty">
          <p class="text-3xl mb-2" aria-hidden="true">❄</p>
          <h2 class="ice-section-title">Producto no encontrado</h2>
          <p class="text-ice-ink-muted">El producto que buscás no existe o fue removido.</p>
          <a routerLink="/catalogo" appButton variant="ghost" class="mt-4">Volver al catálogo</a>
        </div>
      } @else {
        <a routerLink="/catalogo" class="ice-breadcrumb">← Catálogo</a>

        <div class="producto-detalle">
          <div class="producto-detalle-img">
            @if (producto()!.imagenUrl) {
              <img
                [src]="producto()!.imagenUrl"
                [alt]="producto()!.nombre"
                loading="lazy"
                decoding="async" />
            } @else {
              <div class="app-producto-card-placeholder">
                <span aria-hidden="true">❄</span>
              </div>
            }
            <div class="producto-detalle-badges">
              @if (producto()!.nuevo) { <app-badge variant="new">Nuevo</app-badge> }
              @if (producto()!.oferta) { <app-badge variant="offer">Oferta</app-badge> }
            </div>
          </div>

          <div class="producto-detalle-info">
            <p class="ice-eyebrow">{{ producto()!.categoria?.nombre }}</p>
            <h1 class="ice-section-title mt-1">{{ producto()!.nombre }}</h1>
            <p class="producto-detalle-price">{{ producto()!.precio | precio }}</p>

            @if (producto()!.descripcion) {
              <p class="producto-detalle-desc">{{ producto()!.descripcion }}</p>
            }

            <div class="producto-detalle-stock">
              @if ((producto()!.stock ?? 0) > 0) {
                <app-badge variant="success">Disponible</app-badge>
                <span class="text-sm text-ice-ink-muted">Stock: {{ producto()!.stock }}</span>
              } @else {
                <app-badge variant="warn">Sin stock</app-badge>
              }
            </div>

            <div class="producto-detalle-actions">
              <button appButton size="lg" (click)="addToCart($event)" [disabled]="(producto()!.stock ?? 0) === 0">
                Agregar al carrito
              </button>
              <a routerLink="/carrito" appButton variant="ghost" size="lg">Ver carrito</a>
            </div>

            @if (fichaTecnicaEntries().length) {
              <app-cracked-ice class="block -mx-4 my-5"></app-cracked-ice>
              <h2 class="ice-section-title ficha-title">Ficha técnica</h2>
              <dl class="ficha-grid">
                @for (entry of fichaTecnicaEntries(); track entry.key) {
                  <dt>{{ entry.label }}</dt>
                  <dd>{{ entry.value }}</dd>
                }
              </dl>
            }
          </div>
        </div>
      }
    </main>
  `,
})
export class ProductoDetalle {
  private route = inject(ActivatedRoute);
  private productoService = inject(ProductoService);
  private cart = inject(CartService);
  private toast = inject(ToastService);
  private flyToCart = inject(FlyToCartService);

  protected readonly loading = signal(true);
  protected readonly producto = signal<Producto | null>(null);

  protected readonly fichaTecnicaEntries = signal<{ key: string; label: string; value: string }[]>([]);

  constructor() {
    this.route.paramMap.subscribe((pm) => {
      const id = pm.get('id');
      if (!id) return;
      this.loading.set(true);
      this.productoService.getById(Number(id)).subscribe({
        next: (p) => {
          this.producto.set(p);
          this.buildFicha(p);
          this.loading.set(false);
        },
        error: () => {
          this.producto.set(null);
          this.loading.set(false);
        },
      });
    });
  }

  protected addToCart(e?: MouseEvent) {
    const p = this.producto();
    if (!p) return;
    if (e) {
      this.flyToCart.animarYAgregar(e, p);
    } else {
      this.cart.add(p, 1);
      this.toast.success(`"${p.nombre}" agregado al carrito.`);
    }
  }

  private buildFicha(p: Producto) {
    const ficha = p.fichaTecnica ?? {};
    const entries = Object.entries(ficha).map(([k, v]) => ({
      key: k,
      label: prettifyKey(k),
      value: formatValue(v),
    }));
    this.fichaTecnicaEntries.set(entries);
  }
}

function prettifyKey(k: string): string {
  return k
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  return String(v);
}
