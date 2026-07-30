import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { CrackedIceDivider } from '../../shared/components/cracked-ice/cracked-ice.component';
import { IceCubeDeco } from '../../shared/components/ice-cube/ice-cube.component';
import { HERO_CATEGORIAS, HeroCategoria } from './landing-categorias';

interface Bloque extends HeroCategoria {
  safeUrl: SafeResourceUrl;
}

/**
 * Landing con video de YouTube como fondo full-screen con parallax al scroll.
 * El carrusel de categorías está siempre desplegado en abanico y gira solo de
 * forma continua; el cursor sólo lo frena para poder hacer clic, y se puede
 * arrastrar para girarlo a mano.
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CrackedIceDivider, IceCubeDeco],
  template: `
    <main class="landing-wrapper">

      <!-- =====================================================
           FONDO: Video de YouTube full-screen con parallax
           ===================================================== -->
      <div class="yt-bg-wrapper" aria-hidden="true">
        <iframe
          class="yt-bg-iframe"
          #ytIframe
          [src]="ytBgUrl()"
          frameborder="0"
          allow="autoplay; encrypted-media"
          allowfullscreen
          title="Fondo visual de Ice Ice Baby Computer"
        ></iframe>
        <!-- Capa de hielo encima del video para enfriar el tono -->
        <div class="yt-bg-ice-overlay"></div>
      </div>

      <!-- =====================================================
           HERO
           ===================================================== -->
      <section class="hero" #hero aria-label="Categorías en destaque">
        <div class="hero-eyebrow-row">
          <p class="ice-eyebrow">Catálogo</p>

          <div class="hero-title-row">
            <app-ice-cube></app-ice-cube>
            <div class="hero-title-text">
              <h1 class="ice-hero-title">
                Ice Ice Baby <span class="hero-accent-word">Computer</span>
              </h1>
              <p class="hero-sub">
                Componentes y periféricos para armar tu setup.
                Arrastrá el carrusel para girarlo y elegí una categoría.
              </p>
            </div>
            <app-ice-cube></app-ice-cube>
          </div>
        </div>

        <!-- Mazo / Baraja Plegada de Hielo Unificada -->
        <div
          class="hero-stage"
          #stage
          [class.is-aligned]="aligned()"
          [class.reduced-motion]="reducedMotion()"
          (mousedown)="onDragStart($event)"
          (mousemove)="onDragMove($event)"
          (mouseup)="onDragEnd()"
          (mouseleave)="onDragEnd()"
          (touchstart)="onDragStart($event)"
          (touchmove)="onDragMove($event)"
          (touchend)="onDragEnd()"
        >
          @for (b of bloques(); track b.id; let idx = $index) {
            <button
              type="button"
              class="hero-block glass-card"
              [attr.data-id]="b.id"
              (click)="onBlock($event, b)"
              (mouseenter)="onCardMouseEnter(idx)"
              (mouseleave)="onCardMouseLeave()"
              [attr.aria-label]="'Ver ' + b.nombre"
            >
              <iframe
                [src]="b.safeUrl"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                class="hero-block-video"></iframe>
              <div class="hero-block-overlay"></div>
              <span class="hero-block-title">{{ b.nombre }}</span>
            </button>
          }
        </div>

        <!-- Reflejo de lago congelado bajo el carrusel -->
        <div class="carousel-horizon-reflection"></div>

        <div class="hero-hint" [class.hidden]="!hintVisible()">
          <span class="ice-eyebrow">↔ Arrastrá para girar el carrusel</span>
        </div>
      </section>

      <!-- =====================================================
           SECCIÓN "Qué ofrecemos"
           ===================================================== -->
      <section class="ice-container py-24 landing-section">
        <div class="ofrecemos-grid">
          <div>
            <p class="ice-eyebrow">Qué ofrecemos</p>
            <h2 class="ice-section-title mt-2">
              Todo para armar <span class="text-ice-accent">tu PC</span>
            </h2>
            <p class="mt-4 text-ice-ink-muted leading-relaxed">
              En Ice Ice Baby Computer armamos PCs a medida y vendemos
              componentes y periféricos por separado. Trabajamos solo con
              marcas confiables y soporte postventa.
            </p>
          </div>
          <div class="ofrecemos-cards">
            <div class="glass-card p-6">
              <h3 class="font-semibold mb-1">Garantía real</h3>
              <p class="text-sm text-ice-ink-muted">
                Cambio o reemplazo dentro del período de garantía de cada marca.
              </p>
            </div>
            <div class="glass-card p-6">
              <h3 class="font-semibold mb-1">Armado a medida</h3>
              <p class="text-sm text-ice-ink-muted">
                Asesoramiento para que tu PC rinda para lo que necesitás.
              </p>
            </div>
            <div class="glass-card p-6">
              <h3 class="font-semibold mb-1">Soporte postventa</h3>
              <p class="text-sm text-ice-ink-muted">
                Atención por WhatsApp y seguimiento de cada compra.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class Landing implements AfterViewInit, OnDestroy {
  /** Ángulo entre tarjetas del abanico (5 tarjetas ⇒ órbita completa). */
  private static readonly SPACING_DEG = 72;
  /** Rotación propia de cada tarjeta, proporcional a su ángulo en el abanico. */
  private static readonly SELF_ROT_FACTOR = 0.132;
  /** Desplazamiento vertical de la órbita elíptica, en px. */
  private static readonly ORBIT_RY = 34;
  /** Radio horizontal máximo de la órbita, en px. */
  private static readonly ORBIT_RX_MAX = 520;
  /** Velocidad de giro continuo, en grados por segundo. */
  private static readonly ROT_SPEED_DEG_S = 10;
  /** Fracción de la velocidad mientras el cursor está sobre una tarjeta. */
  private static readonly HOVER_SLOWDOWN = 0.12;
  private static readonly HOVER_SCALE = 1.12;
  private static readonly CARD_MIN_W = 140;
  private static readonly CARD_MAX_W = 360;

  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);

  @ViewChild('stage', { static: false }) stageRef!: ElementRef<HTMLElement>;
  @ViewChild('ytIframe', { static: false }) ytIframeRef!: ElementRef<HTMLIFrameElement>;

  protected readonly bloques = signal<Bloque[]>(
    HERO_CATEGORIAS.map((c) => ({
      ...c,
      safeUrl: this.ytUrl(c.youtubeId ?? ''),
    })),
  );

  protected readonly aligned = signal(true);
  protected readonly reducedMotion = signal(false);
  protected readonly hintVisible = signal(true);

  // URL segura del video de fondo de YouTube
  protected readonly ytBgUrl = signal<SafeResourceUrl>(
    this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.youtube.com/embed/lELgS1SuW5c?autoplay=1&mute=1&loop=1&playlist=lELgS1SuW5c&controls=0&disablekb=1&iv_load_policy=3&modestbranding=1&rel=0&showinfo=0&start=0'
    )
  );

  private scrollHandler?: () => void;
  private resizeHandler?: () => void;
  private stageObserver?: ResizeObserver;
  private rafId = 0;
  private running = false;

  private autoRotationAngle = 0;
  /** Velocidad de giro actual (deg/s), suavizada hacia su objetivo. */
  private rotationSpeed = Landing.ROT_SPEED_DEG_S;
  private lastFrame = 0;
  private elapsed = 0;
  private hoveredCardIndex: number | null = null;
  private isHovered = false;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartAngle = 0;
  private resumeTimeout: any = null;

  private ytUrl(id: string): SafeResourceUrl {
    const embed = `https://www.youtube.com/embed/${id}?controls=0&modestbranding=1&rel=0&showinfo=0&mute=1&autoplay=1&loop=1&playlist=${id}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(embed);
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.reducedMotion.set(prefersReduced);

    // Parallax del fondo con scroll
    this.scrollHandler = () => {
      const scrollY = window.scrollY;
      document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);

      // Mover el iframe de fondo hacia arriba con el scroll (parallax 0.4x)
      const iframe = this.ytIframeRef?.nativeElement;
      if (iframe) {
        iframe.style.transform = `translate3d(-50%, calc(-50% + ${scrollY * 0.4}px), 0) scale(1.15)`;
      }
    };
    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    this.scrollHandler();

    if (prefersReduced) return;

    const stageEl = this.stageRef?.nativeElement;
    if (!stageEl) return;

    this.fitCardSize();
    this.resizeHandler = () => this.fitCardSize();
    window.addEventListener('resize', this.resizeHandler);

    // El alto disponible sólo queda firme cuando el resto del hero (fuentes del
    // título, shell) dejó de mover el layout; hasta entonces la primera medición
    // se queda corta, así que se recalcula ante cualquier reflow del escenario.
    document.fonts?.ready.then(() => this.fitCardSize());
    if ('ResizeObserver' in window) {
      this.stageObserver = new ResizeObserver(() => this.fitCardSize());
      this.stageObserver.observe(stageEl);
    }

    this.running = true;
    this.rafId = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    if (!this.running) return;

    const dt = this.lastFrame ? Math.min(0.05, (now - this.lastFrame) / 1000) : 0;
    this.lastFrame = now;
    this.elapsed += dt;

    // El carrusel gira siempre. El cursor sobre una tarjeta sólo lo frena
    // (no lo detiene) para que se pueda hacer clic; el drag lo maneja a mano.
    const targetSpeed = this.isDragging
      ? 0
      : this.isHovered
        ? Landing.ROT_SPEED_DEG_S * Landing.HOVER_SLOWDOWN
        : Landing.ROT_SPEED_DEG_S;
    this.rotationSpeed += (targetSpeed - this.rotationSpeed) * Math.min(1, dt * 6);
    this.autoRotationAngle = (this.autoRotationAngle + this.rotationSpeed * dt) % 360;

    this.updateCardTransforms();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private fitCardSize() {
    const stageEl = this.stageRef?.nativeElement;
    if (typeof window === 'undefined' || !stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const centerY = stageRect.top + stageRect.height / 2;
    const margin = 12;
    const availableHalf = Math.max(120, Math.min(centerY, window.innerHeight - centerY) - margin);

    // El abanico rota las tarjetas hasta ~19deg y las desplaza ±ORBIT_RY px.
    // El alto del bounding box de una tarjeta rotada es h*cos(rot) + w*sin(rot);
    // con aspect-ratio 4/5 (h = w*1.25) queda w * boundFactor.
    const cards = Math.max(1, this.bloques().length);
    const maxSelfRotDeg =
      Landing.SPACING_DEG * ((cards - 1) / 2) * Landing.SELF_ROT_FACTOR;
    const rotRad = (maxSelfRotDeg * Math.PI) / 180;
    const boundFactor = 1.25 * Math.cos(rotRad) + Math.sin(rotRad);

    // Lo que tiene que entrar en el espacio disponible es *la mitad* del
    // bounding box, más el desplazamiento vertical de la órbita y el scale
    // extra que agrega el hover.
    const maxWidthByHeight =
      (2 * (availableHalf - Landing.ORBIT_RY)) / (boundFactor * Landing.HOVER_SCALE);
    // …y ninguna tarjeta debe comerse el ancho entero del escenario.
    const maxWidthByStage = stageRect.width / 2.4;

    const finalWidth = Math.max(
      Landing.CARD_MIN_W,
      Math.min(Landing.CARD_MAX_W, maxWidthByHeight, maxWidthByStage),
    );

    stageEl.style.setProperty('--hero-card-w', `${finalWidth}px`);
  }

  private updateCardTransforms() {
    const stageEl = this.stageRef?.nativeElement;
    if (!stageEl || this.reducedMotion()) return;
    const els = stageEl.querySelectorAll<HTMLElement>('.hero-block');
    if (!els.length) return;

    const cardHalfWidth = (els[0].offsetWidth || Landing.CARD_MAX_W) / 2;
    const maxRx = Math.max(80, stageEl.clientWidth / 2 - cardHalfWidth - 12);
    const rx = Math.min(Landing.ORBIT_RX_MAX, maxRx);
    const center = (els.length - 1) / 2;

    els.forEach((el, i) => {
      const relAngle = (i - center) * Landing.SPACING_DEG;
      const angleDegrees = relAngle + this.autoRotationAngle;
      const angleRadians = (angleDegrees * Math.PI) / 180;
      const cosVal = Math.cos(angleRadians);
      const x = rx * Math.sin(angleRadians);
      // Flotación propia de cada tarjeta: mantiene vida incluso con el giro frenado.
      const bob = Math.sin(this.elapsed * 0.9 + i * 1.3) * 7;
      const y = Landing.ORBIT_RY * cosVal + bob;
      const depth = (cosVal + 1) / 2;
      const isHov = this.hoveredCardIndex === i;
      const hoverScale = isHov ? Landing.HOVER_SCALE : 1.0;
      const hoverTranslateY = isHov ? -16 : 0;
      const scale = (0.82 + 0.18 * depth) * hoverScale;
      const zIndex = isHov ? 100 : Math.round(2 + 8 * depth);
      const brightness = 0.7 + 0.3 * depth;
      const selfRot =
        relAngle * Landing.SELF_ROT_FACTOR + Math.sin(this.elapsed * 0.7 + i) * 1.2;

      el.style.transform = `translate3d(${x}px, ${y + hoverTranslateY}px, 0) rotate(${selfRot}deg) scale(${scale})`;
      el.style.zIndex = `${zIndex}`;
      el.style.filter = `brightness(${brightness})`;

      if (isHov) {
        el.style.borderColor = '#00e5ff';
        el.style.boxShadow = '0 15px 35px rgba(0, 229, 255, 0.4), 0 0 15px rgba(0, 229, 255, 0.25)';
      } else {
        el.style.borderColor = '';
        el.style.boxShadow = '';
      }
    });
  }

  ngOnDestroy(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.stageObserver?.disconnect();
    if (typeof window !== 'undefined') {
      if (this.scrollHandler) window.removeEventListener('scroll', this.scrollHandler);
      if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.resumeTimeout) clearTimeout(this.resumeTimeout);
  }

  protected onCardMouseEnter(index: number) {
    this.hoveredCardIndex = index;
    this.isHovered = true;
  }

  protected onCardMouseLeave() {
    this.hoveredCardIndex = null;
    this.isHovered = false;
  }

  protected onDragStart(e: MouseEvent | TouchEvent) {
    this.isDragging = true;
    this.dragStartX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    this.dragStartAngle = this.autoRotationAngle;
    this.hintVisible.set(false);
    if (this.resumeTimeout) clearTimeout(this.resumeTimeout);
  }

  protected onDragMove(e: MouseEvent | TouchEvent) {
    if (!this.isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    this.autoRotationAngle = this.dragStartAngle + (clientX - this.dragStartX) * 0.35;
  }

  protected onDragEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.resumeTimeout = setTimeout(() => { this.isHovered = false; }, 3000);
  }

  protected onBlock(e: MouseEvent, b: Bloque) {
    e.stopPropagation();
    e.preventDefault();
    this.goCategoria(e, b);
  }

  protected goCategoria(e: Event, b: Bloque) {
    e.preventDefault();
    const [path, query] = b.ruta.split('?');
    const params = new URLSearchParams(query);
    const queryParams: Record<string, string> = {};
    params.forEach((v, k) => (queryParams[k] = v));
    this.router.navigate([path], { queryParams });
  }
}