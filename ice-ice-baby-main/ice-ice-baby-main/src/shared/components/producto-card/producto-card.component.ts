import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Producto } from '../../../core/models';
import { Badge } from '../badge/badge.component';
import { PrecioPipe } from '../../pipes/precio.pipe';
import { FlyToCartService } from '../../../core/services/fly-to-cart.service';

/**
 * Tarjeta de producto compacta tipo Dock flotante.
 * Muestra imagen, badges, precio, subtítulo y CTA "Agregar al carrito" animado.
 */
@Component({
  selector: 'app-producto-card',
  standalone: true,
  imports: [RouterLink, Badge, PrecioPipe],
  template: `
    <div
      class="app-producto-card"
      [style.animation-delay]="(producto().id * 0.45 % 3.2).toFixed(2) + 's'"
    >
      <a
        [routerLink]="['/producto', producto().id]"
        class="app-producto-card-link"
        [attr.aria-label]="'Ver ' + producto().nombre"
      >
        <div class="app-producto-card-img">
          @if (producto().imagenUrl) {
            <img
              [src]="producto().imagenUrl"
              [alt]="producto().nombre"
              loading="lazy"
              decoding="async"
              class="app-producto-card-pic" />
          } @else {
            <div class="app-producto-card-placeholder">
              <span aria-hidden="true">❄</span>
            </div>
          }
          <div class="app-producto-card-badges">
            @if (producto().nuevo) { <app-badge variant="new">Nuevo</app-badge> }
            @if (producto().oferta) { <app-badge variant="offer">Oferta</app-badge> }
          </div>
        </div>

        <div class="app-producto-card-body">
          <h3 class="app-producto-card-title">{{ producto().nombre }}</h3>
          @if (producto().categoria?.nombre) {
            <p class="app-producto-card-sub">{{ producto().categoria.nombre }}</p>
          }
          @if (producto().descripcion) {
            <p class="app-producto-card-desc">{{ producto().descripcion }}</p>
          }
          <p class="app-producto-card-price">{{ producto().precio | precio }}</p>
        </div>
      </a>

      <div class="app-producto-card-actions p-3 pt-0">
        <button
          type="button"
          class="ice-btn-add-cart"
          (click)="onAddToCart($event)"
          [attr.aria-label]="'Agregar ' + producto().nombre + ' al carrito'"
        >
          <span>🛒 Agregar al carrito</span>
        </button>
      </div>
    </div>
  `,
})
export class ProductoCard {
  readonly producto = input.required<Producto>();
  readonly subtitulo = input<string | null>(null);

  private flyToCart = inject(FlyToCartService);

  protected onAddToCart(event: MouseEvent) {
    event.stopPropagation();
    event.preventDefault();
    this.flyToCart.animarYAgregar(event, this.producto());
  }
}

