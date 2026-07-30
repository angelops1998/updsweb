import { Component, input } from '@angular/core';

/**
 * Loader spinner tipo copo de hielo (doble anillo). Dos variantes:
 *   - overlay: cubre el contenedor padre relativo
 *   - inline: pequeño a la izquierda del texto
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    @if (overlay()) {
      <div class="ice-loader-overlay" role="status" aria-live="polite">
        <div class="ice-spinner" aria-hidden="true"></div>
        @if (label()) {
          <p class="mt-3 text-sm text-ice-ink-muted">{{ label() }}</p>
        }
      </div>
    } @else {
      <span class="ice-spinner ice-spinner-sm" role="status" aria-label="Cargando"></span>
      @if (label()) {
        <span class="ml-2 text-sm text-ice-ink-muted">{{ label() }}</span>
      }
    }
  `,
})
export class Loader {
  readonly overlay = input<boolean>(false);
  readonly label = input<string>('');
}
