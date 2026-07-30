import { computed, Injectable, signal } from '@angular/core';

import { CarritoItem, Producto } from '../models';

const STORAGE_KEY = 'iibc.cart';

export interface FuenteInfo {
  producto: Producto;
  potenciaWatts: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CarritoItem[]>(this.restore());
  readonly items = this._items.asReadonly();

  readonly count = computed(() =>
    this._items().reduce((acc, it) => acc + it.cantidad, 0),
  );
  readonly total = computed(() =>
    this._items().reduce((acc, it) => acc + it.cantidad * it.producto.precio, 0),
  );

  /**
   * Calculadora de consumo eléctrico (TDP estimado en Watts) para los componentes en el carrito.
   */
  readonly consumoEstimadoWatts = computed(() => {
    const list = this._items();
    if (!list.length) return 0;

    let wattsTotal = 0;
    let tieneComponentesBase = false;

    for (const item of list) {
      const slug = item.producto.categoria?.slug || '';
      const ficha = item.producto.fichaTecnica || {};
      const cant = item.cantidad;

      if (slug === 'procesador_cpu') {
        const cpuTdp = parseWatts(ficha['tdp_watts']) ?? parseWatts(ficha['tdp']) ?? 105;
        wattsTotal += cpuTdp * cant;
        tieneComponentesBase = true;
      } else if (slug === 'tarjeta_grafica_gpu') {
        const gpuTdp = parseWatts(ficha['tdp_watts']) ?? parseWatts(ficha['tdp_conector_alimentacion']) ?? 250;
        wattsTotal += gpuTdp * cant;
        tieneComponentesBase = true;
      } else if (slug === 'placa_madre') {
        wattsTotal += 35 * cant;
        tieneComponentesBase = true;
      } else if (slug === 'memoria_ram') {
        wattsTotal += 5 * cant;
        tieneComponentesBase = true;
      } else if (slug === 'almacenamiento') {
        wattsTotal += 10 * cant;
        tieneComponentesBase = true;
      } else if (slug === 'refrigeracion') {
        wattsTotal += 15 * cant;
        tieneComponentesBase = true;
      }
    }

    if (tieneComponentesBase && wattsTotal > 0) {
      wattsTotal += 40; // Consumo base de placa madre, fans y buses del sistema
    }

    return wattsTotal;
  });

  /**
   * Detecta si hay una Fuente de Alimentación (PSU) en el carrito y extrae su potencia en Watts.
   */
  readonly fuenteEnCarrito = computed<FuenteInfo | null>(() => {
    const item = this._items().find(
      (i) => i.producto.categoria?.slug === 'fuente_alimentacion_psu',
    );
    if (!item) return null;

    const ficha = item.producto.fichaTecnica || {};
    const potencia =
      parseWatts(ficha['potencia_watts']) ??
      parseWatts(item.producto.nombre) ??
      500;

    return {
      producto: item.producto,
      potenciaWatts: potencia,
    };
  });

  /**
   * Evalúa si la fuente de alimentación elegida es insuficiente para el consumo estimado.
   * Aplica un margen de seguridad del 15% (potencia nominal < consumo * 1.15).
   */
  readonly fuenteInsuficiente = computed(() => {
    const fuente = this.fuenteEnCarrito();
    const consumo = this.consumoEstimadoWatts();
    if (!fuente || consumo === 0) return false;

    const consumoRecomendado = Math.ceil(consumo * 1.15);
    return fuente.potenciaWatts < consumoRecomendado;
  });

  add(producto: Producto, cantidad = 1): void {
    this._items.update((list) => {
      const idx = list.findIndex((i) => i.producto.id === producto.id);
      if (idx >= 0) {
        const next = [...list];
        next[idx] = { ...next[idx], cantidad: next[idx].cantidad + cantidad };
        return next;
      }
      return [...list, { producto, cantidad }];
    });
    this.persist();
  }

  setCantidad(productoId: number, cantidad: number): void {
    if (cantidad <= 0) return this.remove(productoId);
    this._items.update((list) =>
      list.map((i) =>
        i.producto.id === productoId ? { ...i, cantidad } : i,
      ),
    );
    this.persist();
  }

  remove(productoId: number): void {
    this._items.update((list) =>
      list.filter((i) => i.producto.id !== productoId),
    );
    this.persist();
  }

  clear(): void {
    this._items.set([]);
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items()));
    } catch {
      /* ignore */
    }
  }

  private restore(): CarritoItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CarritoItem[]) : [];
    } catch {
      return [];
    }
  }
}

function parseWatts(val: unknown): number | null {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const match = val.match(/(\d+)\s*W/i) || val.match(/(\d+)/);
    if (match) return parseInt(match[1], 10);
  }
  return null;
}

