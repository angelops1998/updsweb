import { Injectable, inject } from '@angular/core';
import { CartService } from './cart.service';
import { ToastService } from './toast.service';
import { Producto } from '../models';

@Injectable({ providedIn: 'root' })
export class FlyToCartService {
  private cart = inject(CartService);
  private toast = inject(ToastService);

  /**
   * Ejecuta la animación de volar la imagen hasta el ícono del carrito en el header,
   * y al finalizar agrega el producto al carrito e incrementa el contador.
   */
  animarYAgregar(
    originElement: HTMLElement | Event,
    producto: Producto,
    imagenUrlOverride?: string,
  ): void {
    let startEl: HTMLElement | null = null;

    if (originElement instanceof Event) {
      const target = (originElement.currentTarget as HTMLElement) || (originElement.target as HTMLElement);
      startEl = target?.closest('.app-producto-card') || target?.closest('.producto-detalle-img') || target;
    } else if (originElement instanceof HTMLElement) {
      startEl = originElement;
    }

    const cartBtn = document.querySelector('.ice-cart-btn') as HTMLElement;
    const imgSrc = imagenUrlOverride || producto.imagenUrl;

    if (!startEl || !cartBtn || !imgSrc) {
      // Fallback si no hay elementos en DOM
      this.cart.add(producto, 1);
      this.toast.success(`"${producto.nombre}" agregado al carrito.`);
      return;
    }

    const imgEl = startEl.querySelector('img') || startEl;
    const startRect = imgEl.getBoundingClientRect();
    const endRect = cartBtn.getBoundingClientRect();

    // Crear clon flotante
    const flyingClone = document.createElement('img');
    flyingClone.src = imgSrc;
    flyingClone.className = 'ice-flying-item';
    flyingClone.style.position = 'fixed';
    flyingClone.style.left = `${startRect.left}px`;
    flyingClone.style.top = `${startRect.top}px`;
    flyingClone.style.width = `${startRect.width}px`;
    flyingClone.style.height = `${startRect.height}px`;
    flyingClone.style.borderRadius = '12px';
    flyingClone.style.objectFit = 'cover';
    flyingClone.style.zIndex = '999999';
    flyingClone.style.pointerEvents = 'none';
    flyingClone.style.transition = 'all 0.75s cubic-bezier(0.2, 0.8, 0.25, 1)';
    flyingClone.style.boxShadow = '0 10px 25px rgba(52, 152, 219, 0.4)';

    document.body.appendChild(flyingClone);

    // Forzar reflow para asegurar animación CSS
    void flyingClone.offsetWidth;

    // Calcular destino final (centro del botón del carrito)
    const targetX = endRect.left + endRect.width / 2 - 15;
    const targetY = endRect.top + endRect.height / 2 - 15;

    // Iniciar trayectoria
    flyingClone.style.left = `${targetX}px`;
    flyingClone.style.top = `${targetY}px`;
    flyingClone.style.width = '30px';
    flyingClone.style.height = '30px';
    flyingClone.style.opacity = '0.3';
    flyingClone.style.transform = 'scale(0.3) rotate(360deg)';

    // Al terminar la animación
    setTimeout(() => {
      if (flyingClone.parentNode) {
        flyingClone.parentNode.removeChild(flyingClone);
      }

      // 1. Agregar al carrito
      this.cart.add(producto, 1);
      this.toast.success(`"${producto.nombre}" agregado al carrito.`);
    }, 750);
  }
}
