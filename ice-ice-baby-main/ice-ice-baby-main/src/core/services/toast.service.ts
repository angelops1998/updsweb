import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _id = 0;
  readonly toasts = signal<ToastItem[]>([]);

  show(message: string, kind: ToastKind = 'info', ttl = 4000): void {
    const id = ++this._id;
    this.toasts.update((list) => [...list, { id, message, kind }]);
    if (ttl > 0) {
      setTimeout(() => this.dismiss(id), ttl);
    }
  }

  success(message: string, ttl = 4000): void {
    this.show(message, 'success', ttl);
  }
  error(message: string, ttl = 5000): void {
    this.show(message, 'error', ttl);
  }
  warning(message: string, ttl = 5000): void {
    this.show(message, 'warning', ttl);
  }
  info(message: string, ttl = 4000): void {
    this.show(message, 'info', ttl);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
