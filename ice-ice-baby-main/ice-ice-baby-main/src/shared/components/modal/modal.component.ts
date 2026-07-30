import {
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  output,
} from '@angular/core';

/**
 * Modal con backdrop glass. Cerrable por ESC, click fuera o botón cerrar.
 *   <app-modal [open]="show()" (closed)="show.set(false)">...</app-modal>
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div
        class="ice-modal-backdrop"
        (click)="onBackdrop($event)"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="ariaLabel()"
      >
        <div class="ice-modal ice-glass" [class.ice-modal-sm]="size() === 'sm'" [class.ice-modal-lg]="size() === 'lg'" (click)="$event.stopPropagation()">
          @if (title()) {
            <header class="ice-modal-header">
              <h2 class="ice-section-title">{{ title() }}</h2>
              <button
                class="ice-modal-close"
                type="button"
                aria-label="Cerrar"
                (click)="close.emit()"
              >&times;</button>
            </header>
          } @else {
            <button
              class="ice-modal-close ice-modal-close-float"
              type="button"
              aria-label="Cerrar"
              (click)="close.emit()"
            >&times;</button>
          }
          <div class="ice-modal-body">
            <ng-content></ng-content>
          </div>
          @if (hasFooter) {
            <footer class="ice-modal-footer">
              <ng-content select="[modalFooter]"></ng-content>
            </footer>
          }
        </div>
      </div>
    }
  `,
})
export class Modal {
  readonly open = input<boolean>(false);
  readonly title = input<string>('');
  readonly ariaLabel = input<string>('Modal');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly close = output<void>();

  protected hasFooter = false;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.open()) this.close.emit();
  }

  onBackdrop(e: MouseEvent) {
    if (e.target === e.currentTarget) this.close.emit();
  }
}
