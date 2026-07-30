import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { CrackedIceDivider } from '../cracked-ice/cracked-ice.component';

/**
 * Footer glassmorfístico transparente con sección de contacto.
 * Fondo: vidrio translúcido con blur sobre el video de fondo.
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, CrackedIceDivider],
  template: `
    <footer class="ice-footer glass-footer">
      <app-cracked-ice></app-cracked-ice>

      <div class="ice-container ice-footer-inner">
        <!-- Marca -->
        <div class="ice-footer-brand">
          <img src="logo.png" alt="Ice Ice Baby Computer" class="ice-logo-img" width="28" height="28" />
          <div>
            <p class="ice-footer-title">Ice Ice Baby <strong>Computer</strong></p>
            <p class="ice-footer-sub">Componentes y periféricos de PC.</p>
          </div>
        </div>

        <!-- Links -->
        <nav class="ice-footer-cols">
          <div>
            <p class="ice-footer-h">Tienda</p>
            <a routerLink="/catalogo">Catálogo</a>
            <a routerLink="/catalogo" [queryParams]="{ categoria: 'tarjetas-graficas' }">Tarjetas Gráficas</a>
            <a routerLink="/catalogo" [queryParams]="{ categoria: 'procesadores' }">Procesadores</a>
          </div>
          <div>
            <p class="ice-footer-h">Soporte</p>
            <a routerLink="/">Envíos</a>
            <a routerLink="/">Garantía</a>
            <a routerLink="/">Contacto</a>
          </div>
          <div>
            <p class="ice-footer-h">Cuenta</p>
            @if (auth.isLoggedIn()) {
              <a routerLink="/ventas">Mis ventas</a>
              <a routerLink="/clientes">Mis clientes</a>
            } @else {
              <a routerLink="/login">Iniciar sesión</a>
            }
          </div>
        </nav>

        <!-- Sección de Contacto / CTA con vidrio -->
        <div class="footer-contact-glass">
          <h3 class="footer-contact-title">¿Necesitás asesoramiento?</h3>
          <p class="footer-contact-sub">
            Escribinos y te ayudamos a armar tu PC ideal según tu presupuesto y uso.
          </p>
          <div class="footer-contact-actions">
            <a href="https://wa.me/5491100000000" target="_blank" rel="noopener" class="footer-contact-btn footer-btn-wa">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.558 4.116 1.535 5.845L.057 23.571a.75.75 0 00.938.938l5.726-1.478A11.963 11.963 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.728 9.728 0 01-5.04-1.406l-.36-.214-3.732.963.993-3.632-.234-.375A9.705 9.705 0 012.25 12c0-5.376 4.374-9.75 9.75-9.75s9.75 4.374 9.75 9.75-4.374 9.75-9.75 9.75z"/></svg>
              WhatsApp
            </a>
            <a routerLink="/catalogo" class="footer-contact-btn footer-btn-catalog">
              Ver catálogo
            </a>
          </div>
        </div>
      </div>

      <div class="ice-footer-bottom">
        <div class="ice-container">
          <p>&copy; {{ year }} Ice Ice Baby Computer. Todos los derechos reservados.</p>
          <p class="ice-footer-sub">Hecho con hielo, código y cariño. 🧊</p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly auth = inject(AuthService);
  readonly year = new Date().getFullYear();
}
