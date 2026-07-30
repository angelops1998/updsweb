import { Component } from '@angular/core';

/**
 * Cubo de hielo isométrico decorativo con humo de vapor animado.
 * Una grieta sutil graficada en una cara.
 * El movimiento es una flotación vertical leve y lenta.
 */
@Component({
  selector: 'app-ice-cube',
  standalone: true,
  host: {
    class: 'ice-cube-deco',
    'aria-hidden': 'true',
  },
  template: `
    <div class="ice-cube-wrap">
      <!-- Cubo isométrico -->
      <svg viewBox="0 0 100 120" class="ice-cube-svg" xmlns="http://www.w3.org/2000/svg">
        <!-- Cara superior -->
        <polygon points="50,10 90,34 50,58 10,34"
                 fill="#E0F7FA" stroke="#D1D9E0" stroke-width="1.2" />
        <!-- Cara lateral izquierda -->
        <polygon points="10,34 50,58 50,98 10,74"
                 fill="#B3D9F2" stroke="#D1D9E0" stroke-width="1.2" />
        <!-- Cara frontal -->
        <polygon points="50,58 90,34 90,74 50,98"
                 fill="#D0ECFB" stroke="#D1D9E0" stroke-width="1.2" />
        <!-- Grieta sobre cara superior -->
        <path d="M42,22 L38,28 L46,32 L40,26 L44,30" stroke="#3498DB" stroke-width="0.7" fill="none" opacity="0.6" />
        <!-- Grieta sobre cara frontal -->
        <path d="M64,68 L68,78" stroke="#3498DB" stroke-width="0.6" fill="none" opacity="0.5" />
        <!-- Brillo leve -->
        <circle cx="38" cy="28" r="2.5" fill="rgba(255,255,255,0.6)" />
      </svg>

      <!-- Partículas de humo -->
      <span class="ice-vapor p0"></span>
      <span class="ice-vapor p1"></span>
      <span class="ice-vapor p2"></span>
      <span class="ice-vapor p3"></span>
    </div>
  `,
})
export class IceCubeDeco {}