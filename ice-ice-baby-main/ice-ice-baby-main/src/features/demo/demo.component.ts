import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Button } from '../../shared/components/button/button.component';
import { Card } from '../../shared/components/card/card.component';
import { Badge } from '../../shared/components/badge/badge.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { Modal } from '../../shared/components/modal/modal.component';
import { CrackedIceDivider } from '../../shared/components/cracked-ice/cracked-ice.component';
import { IceParticles } from '../../shared/components/ice-particles/ice-particles.component';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [
    RouterLink,
    Button,
    Card,
    Badge,
    Loader,
    Modal,
    CrackedIceDivider,
    IceParticles,
  ],
  template: `
    <main class="ice-container py-10 space-y-10">
      <section>
        <p class="ice-eyebrow">Sistema de diseño</p>
        <h1 class="ice-hero-title">
          Demo · Ice Ice Baby <span class="text-ice-accent">Computer</span>
        </h1>
        <p class="mt-3 text-ice-ink-muted max-w-2xl">
          Página de exhibición de los componentes base. Cada feature posterior
          reutilizará estos bloques.
        </p>
      </section>

      <app-cracked-ice></app-cracked-ice>

      <section class="space-y-3">
        <h2 class="ice-section-title">Buttons</h2>
        <div class="flex flex-wrap gap-3">
          <button appButton variant="primary">Primario</button>
          <button appButton variant="ghost">Ghost</button>
          <button appButton variant="danger">Danger</button>
          <button appButton size="sm">Pequeño</button>
          <button appButton size="lg">Grande</button>
          <button appButton [disabled]="true">Deshabilitado</button>
          <a appButton variant="ghost" routerLink="/">Enlace</a>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Badges</h2>
        <div class="flex flex-wrap gap-2">
          <app-badge variant="new">Nuevo</app-badge>
          <app-badge variant="offer">Oferta</app-badge>
          <app-badge variant="success">Disponible</app-badge>
          <app-badge variant="warn">Poco stock</app-badge>
          <app-badge variant="neutral">Icekube</app-badge>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Cards</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <app-card [hover]="true">
            <h3 class="text-base font-semibold mb-1">Tarjeta estándar</h3>
            <p class="text-sm text-ice-ink-muted">Precio <span class="ice-price">$349.00</span></p>
          </app-card>
          <app-card [glass]="true" [hover]="true">
            <h3 class="text-base font-semibold mb-1">Glass card</h3>
            <p class="text-sm text-ice-ink-muted">Efecto vidrio esmerilado.</p>
          </app-card>
          <app-card padding="lg">
            <h3 class="text-base font-semibold mb-1">Padding large</h3>
            <p class="text-sm text-ice-ink-muted">Más respiración para destacar.</p>
          </app-card>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Loader</h2>
        <div class="flex items-center gap-6">
          <app-loader label="Cargando catálogo..."></app-loader>
          <app-loader [overlay]="false"></app-loader>
        </div>
        <div class="relative h-32 w-full max-w-sm ice-card">
          <app-loader [overlay]="true" label="Procesando..."></app-loader>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Modal</h2>
        <button appButton (click)="modalOpen.set(true)">Abrir modal</button>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Cracked Ice Divider</h2>
        <app-cracked-ice></app-cracked-ice>
      </section>

      <section class="space-y-3">
        <h2 class="ice-section-title">Ice Particles (densidad baja)</h2>
        <p class="text-ice-ink-muted text-sm">Visibles sutilmente en el fondo de toda la app.</p>
      </section>
    </main>

    <app-modal
      [open]="modalOpen()"
      title="Ejemplo de modal"
      (close)="modalOpen.set(false)"
    >
      <p class="text-ice-ink-muted">
        Cuerpo del modal con backdrop glassmorphism. Cerrá con ESC,
        botón × o clic fuera del panel.
      </p>
      <div modalFooter class="flex gap-2 justify-end">
        <button appButton variant="ghost" (click)="modalOpen.set(false)">Cancelar</button>
        <button appButton (click)="modalOpen.set(false)">Confirmar</button>
      </div>
    </app-modal>
  `,
})
export class Demo {
  protected readonly modalOpen = signal(false);
}
