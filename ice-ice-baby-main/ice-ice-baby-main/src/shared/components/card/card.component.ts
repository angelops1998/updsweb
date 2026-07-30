import { Component, input } from '@angular/core';

/**
 * Tarjeta base del sistema de diseño. Usa el box-shadow azulado estándar
 * y, opcionalmente, el tratamiento glassmorphism.
 */
@Component({
  selector: 'app-card',
  standalone: true,
  host: {
    '[class]': 'classes()',
  },
  template: `<ng-content></ng-content>`,
})
export class Card {
  readonly glass = input<boolean>(false);
  readonly hover = input<boolean>(false);
  readonly padding = input<'none' | 'sm' | 'md' | 'lg'>('md');

  protected classes() {
    const base = this.glass() ? 'ice-glass' : 'ice-card';
    const hover = this.hover() ? 'ice-card-hover' : '';
    const pad =
      this.padding() === 'none'
        ? 'p-0'
        : this.padding() === 'sm'
          ? 'p-3'
          : this.padding() === 'lg'
            ? 'p-8'
            : 'p-5';
    return [base, hover, pad].filter(Boolean).join(' ');
  }
}
