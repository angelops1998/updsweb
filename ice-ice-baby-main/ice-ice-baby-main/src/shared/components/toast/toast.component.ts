import { Component, inject } from '@angular/core';
import { ToastService, ToastKind } from '../../../core/services/toast.service';

const KIND_ICON: Record<ToastKind, string> = {
  success: '\u2713',
  error: '\u2715',
  warning: '!',
  info: 'i',
};

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="ice-toast-stack" aria-live="polite" aria-atomic="false">
      @for (t of toast.toasts(); track t.id) {
        <div class="ice-toast" [class]="'ice-toast-' + t.kind" role="status">
          <span class="ice-toast-icon" aria-hidden="true">{{ icon(t.kind) }}</span>
          <p class="ice-toast-msg">{{ t.message }}</p>
          <button
            class="ice-toast-x"
            type="button"
            aria-label="Cerrar"
            (click)="toast.dismiss(t.id)"
          >&times;</button>
        </div>
      }
    </div>
  `,
})
export class Toast {
  protected readonly toast = inject(ToastService);
  protected icon(k: ToastKind) {
    return KIND_ICON[k];
  }
}
