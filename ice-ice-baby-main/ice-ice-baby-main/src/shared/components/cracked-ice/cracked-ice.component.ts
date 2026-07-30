import { Component, input } from '@angular/core';

/**
 * Línea decorativa tipo grieta de hielo, SVG con cracks finos
 * sobre tono #E0F7FA. Úsese como separador entre secciones.
 *   <app-cracked-ice />
 *   <app-cracked-ice [thickness]="2" />
 */
@Component({
  selector: 'app-cracked-ice',
  standalone: true,
  template: `
    <div class="ice-crack" [attr.data-thick]="thickness()" aria-hidden="true">
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ice-crack-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#E0F7FA" stop-opacity="0" />
            <stop offset="0.5" stop-color="#E0F7FA" stop-opacity="1" />
            <stop offset="1" stop-color="#E0F7FA" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,30 L160,28 L210,12 L280,40 L360,18 L460,34 L540,10 L640,42 L740,16 L820,38 L900,22 L1000,36 L1080,14 L1200,30"
          stroke="currentColor"
          stroke-width="0.8"
          fill="none"
          opacity="0.85"
        />
        <path
          d="M0,36 L120,30 L220,18 L300,44 L420,24 L520,38 L600,16 L700,46 L800,22 L900,42 L1000,28 L1100,38 L1200,32"
          stroke="currentColor"
          stroke-width="0.5"
          fill="none"
          opacity="0.4"
        />
        <path
          d="M340,22 L360,8 M540,10 L560,2 M740,16 L760,4 M980,30 L1000,16"
          stroke="currentColor"
          stroke-width="0.4"
          fill="none"
          opacity="0.35"
        />
      </svg>
    </div>
  `,
  host: {
    style: 'color: var(--ice-border); display: block;',
  },
})
export class CrackedIceDivider {
  readonly thickness = input<number>(1);
}
