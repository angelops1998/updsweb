import { Component, computed, ElementRef, inject, input } from '@angular/core';

type Variant = 'primary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

/**
 * Botón estilizado del sistema de diseño. Atributo selector basado en
 * etiqueta (`button[appButton]` o `a[appButton]`) para preservar semántica
 * y accesibilidad natural del navegador.
 */
@Component({
  selector: 'button[appButton], a[appButton]',
  standalone: true,
  template: `<ng-content></ng-content>`,
  host: {
    '[class]': 'classes()',
    '[attr.disabled]': 'isButton() && disabled() ? true : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.type]': 'isButton() ? type() : null',
  },
})
export class Button {
  readonly variant = input<Variant>('primary');
  readonly size = input<Size>('md');
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly block = input<boolean>(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected isButton = computed(() => this.host.nativeElement.tagName === 'BUTTON');

  protected classes = computed(() => {
    const base = 'ice-btn';
    const v =
      this.variant() === 'primary'
        ? 'ice-btn-primary'
        : this.variant() === 'ghost'
          ? 'ice-btn-ghost'
          : 'ice-btn-danger';
    const s =
      this.size() === 'sm' ? 'ice-btn-sm' : this.size() === 'lg' ? 'ice-btn-lg' : '';
    const block = this.block() ? 'ice-btn-block' : '';
    const disabled = this.disabled() ? 'ice-btn-disabled' : '';
    return [base, v, s, block, disabled].filter(Boolean).join(' ');
  });
}
