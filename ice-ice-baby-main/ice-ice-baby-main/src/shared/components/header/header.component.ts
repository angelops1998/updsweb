import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { Button } from '../button/button.component';

/**
 * Header con navegación tipo cápsula translúcida (glassmorphism).
 * Estructura: logo izq · nav central pill · iconos buscador/usuario/carrito der.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Button],
  template: `
    <header class="ice-header">
      <div class="ice-container ice-header-inner">
        <a routerLink="/" class="ice-logo" aria-label="Ice Ice Baby Computer — inicio">
          <img src="/logo.png" alt="Ice Ice Baby Computer" class="ice-logo-img" />
          <span class="ice-logo-text">Ice Ice Baby <strong>Computer</strong></span>
        </a>

        <button
          class="ice-burger"
          type="button"
          (click)="menuOpen.set(!menuOpen())"
          [attr.aria-expanded]="menuOpen()"
          aria-label="Menú"
        >
          <span></span><span></span><span></span>
        </button>

        <nav class="ice-pill-nav ice-pill-nav-light" [class.is-open]="menuOpen()">
          <a class="ice-pill-nav-link-light" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMenu()">Inicio</a>
          <a class="ice-pill-nav-link-light" routerLink="/catalogo" routerLinkActive="active" (click)="closeMenu()">Catálogo</a>
          @if (auth.isLoggedIn() && (auth.rol() === 'ADMIN' || auth.rol() === 'VENDEDOR')) {
            <a class="ice-pill-nav-link-light" routerLink="/ventas" routerLinkActive="active" (click)="closeMenu()">Ventas</a>
            <a class="ice-pill-nav-link-light" routerLink="/clientes" routerLinkActive="active" (click)="closeMenu()">Clientes</a>
          }
          @if (auth.rol() === 'ADMIN') {
            <a class="ice-pill-nav-link-light" routerLink="/admin/productos" routerLinkActive="active" (click)="closeMenu()">Admin</a>
          }
        </nav>

        <div class="ice-header-actions">
          <button type="button" class="ice-icon-btn" aria-label="Buscar" (click)="onSearch()">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="22" y2="22" />
            </svg>
          </button>

          @if (auth.isLoggedIn()) {
            <button type="button" class="ice-icon-btn" [attr.aria-label]="'Hola, ' + (auth.usuario()?.nombre ?? '')" (click)="onUser()">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
              </svg>
            </button>
          } @else {
            <a routerLink="/login" class="ice-icon-btn" aria-label="Iniciar sesión" (click)="closeMenu()">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
              </svg>
            </a>
          }

          <a routerLink="/carrito" class="ice-icon-btn ice-cart-btn" aria-label="Carrito" (click)="closeMenu()">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1.4" />
              <circle cx="18" cy="21" r="1.4" />
              <path d="M3 3h2l2.6 12.6a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6" />
            </svg>
            @if (cart.count() > 0) {
              <span class="ice-cart-count">{{ cart.count() }}</span>
            }
          </a>

          @if (auth.isLoggedIn()) {
            <button appButton type="button" variant="ghost" size="sm" class="ice-btn-logout" (click)="logout()">Salir</button>
          }
        </div>
      </div>
    </header>
  `,
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly menuOpen = signal(false);

  protected closeMenu() {
    this.menuOpen.set(false);
  }

  protected onSearch() {
    this.router.navigate(['/catalogo']);
  }

  protected onUser() {
    if (this.auth.rol() === 'ADMIN') this.router.navigate(['/admin/productos']);
    else this.router.navigate(['/ventas']);
  }

  protected logout() {
    this.auth.logout();
    this.toast.info('Sesión cerrada.');
    this.router.navigate(['/login']);
  }
}
