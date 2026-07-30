import { Component, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { Categoria, Producto } from '../../core/models';
import { CategoriaService } from '../../core/services/categoria.service';
import {
  OrdenProducto,
  ProductoFiltros,
  ProductoService,
} from '../../core/services/producto.service';
import { ProductoCard } from '../../shared/components/producto-card/producto-card.component';
import { Loader } from '../../shared/components/loader/loader.component';
import { CrackedIceDivider } from '../../shared/components/cracked-ice/cracked-ice.component';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [ProductoCard, Loader, CrackedIceDivider],
  template: `
    <main class="ice-container py-10">
      <!-- Header de sección -->
      <div class="catalogo-head">
        <div>
          <p class="ice-eyebrow">Tienda</p>
          <h1 class="ice-section-title mt-1">
            Catálogo de <span class="text-ice-accent">PC</span>
          </h1>
          <p class="text-ice-ink-muted mt-1 text-sm" id="catalogo-sub">
            Filtrá por categoría y encontrá lo que necesitás.
          </p>
        </div>

        <div class="catalogo-controls">
          <div class="ice-search-wrap">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="22" y2="22" />
            </svg>
            <input
              type="search"
              class="ice-input ice-search"
              placeholder="Buscar producto..."
              [value]="q()"
              (input)="onSearch($event)"
              aria-label="Buscar" />
          </div>

          <select
            class="ice-input ice-select"
            [value]="categoria()"
            (change)="onCategoria($event)"
            aria-label="Categoría">
            <option value="">Todas las categorías</option>
            @for (c of categorias(); track c.id) {
              <option [value]="c.slug">{{ c.nombre }}</option>
            }
          </select>

          <select
            class="ice-input ice-select"
            [value]="orden()"
            (change)="onOrden($event)"
            aria-label="Ordenar">
            <option value="nuevos">Novedades</option>
            <option value="precio-asc">Precio ↑</option>
            <option value="precio-desc">Precio ↓</option>
            <option value="nombre-asc">Nombre A-Z</option>
            <option value="nombre-desc">Nombre Z-A</option>
          </select>
        </div>
      </div>

      <app-cracked-ice class="block mt-4 -mx-4"></app-cracked-ice>

      @if (loading()) {
        <div class="ice-catalogo-loader">
          <app-loader [overlay]="false" label="Cargando productos..."></app-loader>
        </div>
      } @else if (productos().length === 0) {
        <div class="ice-catalogo-empty">
          <p class="text-3xl mb-2" aria-hidden="true">❄️</p>
          <h2 class="ice-section-title">Sin resultados</h2>
          <p class="text-ice-ink-muted">No encontramos productos con esos filtros.</p>
        </div>
      } @else {
        <div class="ice-catalogo-grid">
          @for (p of productos(); track p.id) {
            <app-producto-card [producto]="p"></app-producto-card>
          }
        </div>
      }
    </main>
  `,
})
export class Catalogo implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly loading = signal(true);

  protected readonly q = signal('');
  protected readonly categoria = signal('');
  protected readonly orden = signal<OrdenProducto>('nuevos');

  private sub?: Subscription;
  private searchTimer?: any;

  constructor() {
    // Carga categorías una vez
    this.categoriaService.getAll().subscribe({
      next: (list) => this.categorias.set(list),
      error: () => this.categorias.set([]),
    });

    // Reacciona a ?categoria= y ?q= query params
    this.sub = this.route.queryParamMap.subscribe((qp) => {
      const cat = qp.get('categoria') ?? '';
      const q = qp.get('q') ?? '';
      this.categoria.set(cat);
      this.q.set(q);
      this.cargar();
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  protected onSearch(e: Event) {
    const target = e.target as HTMLInputElement;
    const value = target.value;
    this.q.set(value);
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.syncQuery(), 300);
  }

  protected onCategoria(e: Event) {
    this.categoria.set((e.target as HTMLSelectElement).value);
    this.syncQuery();
  }

  protected onOrden(e: Event) {
    this.orden.set((e.target as HTMLSelectElement).value as OrdenProducto);
    this.cargar();
  }

  private syncQuery() {
    const queryParams: Record<string, string> = {};
    if (this.q()) queryParams['q'] = this.q();
    if (this.categoria()) queryParams['categoria'] = this.categoria();
    this.router.navigate(['/catalogo'], {
      queryParams,
      queryParamsHandling: 'merge',
    });
  }

  private cargar() {
    this.loading.set(true);
    const filtros: ProductoFiltros = {
      categoria: this.categoria() || undefined,
      q: this.q() || undefined,
      orden: this.orden(),
    };
    this.productoService.getAll(filtros).subscribe({
      next: (list) => {
        this.productos.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.productos.set([]);
        this.loading.set(false);
      },
    });
  }
}
