import { Component, computed, input } from '@angular/core';

type BadgeVariant = 'new' | 'offer' | 'neutral' | 'success' | 'warn';

/**
 * Badge/Chip pequeño con variantes de estado.
 *   <app-badge variant="new">Nuevo</app-badge>
 */
@Component({
  selector: 'app-badge',
  standalone: true,
  host: {
    '[class]': 'classes()',
  },
  template: `<ng-content></ng-content>`,
})
export class Badge {
  readonly variant = input<BadgeVariant>('neutral');
  protected classes = computed(() => {
    const v = this.variant();
    return (
      'ice-badge ' +
      (v === 'new'
        ? 'ice-badge-new'
        : v === 'offer'
          ? 'ice-badge-offer'
          : v === 'success'
            ? 'ice-badge-success'
            : v === 'warn'
              ? 'ice-badge-warn'
              : 'ice-badge-neutral')
    );
  });
}
