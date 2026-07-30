import { Component, input, output } from '@angular/core';
import { Button } from '../button/button.component';

/**
 * Cabecera estandarizada para paneles admin.
 *   <app-admin-head eyebrow="Admin" titulo="Categorías" (nuevo)="open()" />
 */
@Component({
  selector: 'app-admin-head',
  standalone: true,
  imports: [Button],
  template: `
    <div class="admin-head">
      <div>
        <p class="ice-eyebrow">{{ eyebrow() }}</p>
        <h1 class="ice-section-title mt-1">{{ titulo() }}</h1>
        @if (descripcion()) {
          <p class="text-ice-ink-muted mt-1 text-sm">{{ descripcion() }}</p>
        }
      </div>
      @if (showNuevo()) {
        <button appButton (click)="nuevo.emit()">{{ nuevoLabel() }}</button>
      }
    </div>
  `,
})
export class AdminHead {
  readonly eyebrow = input<string>('Admin');
  readonly titulo = input.required<string>();
  readonly descripcion = input<string>('');
  readonly showNuevo = input<boolean>(true);
  readonly nuevoLabel = input<string>('+ Nuevo');

  readonly nuevo = output<void>();
}
