import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formatea un número como precio en ARS.
 *   {{ 349.5 | precio }} → "$ 349,50"
 * Cambiá locale/options según moneda país.
 */
@Pipe({ name: 'precio' })
export class PrecioPipe implements PipeTransform {
  transform(value: number | null | undefined, moneda = 'ARS'): string {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    const simbolo = moneda === 'ARS' ? '$' : moneda === 'USD' ? 'U$S' : '';
    const fmt = new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${simbolo} ${fmt.format(value)}`;
  }
}
