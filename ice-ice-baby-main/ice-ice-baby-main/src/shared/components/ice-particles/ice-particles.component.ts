import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  input,
  signal,
} from '@angular/core';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: number;
}

/**
 * Fondo de partículas de polvo de hielo flotando muy sutil.
 * Densidad baja (por defecto ~45 partículas) para no distraer del contenido.
 * Dibuja en canvas, gestionado dentro de requestAnimationFrame y
 * pausado cuando el documento está oculto.
 */
@Component({
  selector: 'app-ice-particles',
  standalone: true,
  host: {
    class: 'ice-particles-host',
    '[class.is-fixed]': 'fixed()',
  },
  template: `<canvas #canvas></canvas>`,
})
export class IceParticles implements AfterViewInit, OnDestroy {
  readonly density = input<number>(35);
  readonly fixed = input<boolean>(true);
  readonly speed = input<number>(0.25);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private canvas?: HTMLCanvasElement;
  private ctx?: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private rafId = 0;
  private running = false;
  readonly ready = signal(false);

  ngAfterViewInit(): void {
    this.canvas = this.host.nativeElement.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.resize();
    this.spawn();
    this.zone.runOutsideAngular(() => this.loop());
    window.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  ngOnDestroy(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private resize = () => {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.host.nativeElement.clientWidth;
    const h = this.host.nativeElement.clientHeight;
    this.canvas.width = Math.max(1, w * dpr);
    this.canvas.height = Math.max(1, h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private spawn() {
    const w = this.host.nativeElement.clientWidth || 1280;
    const h = this.host.nativeElement.clientHeight || 480;
    const n = this.density();
    this.particles = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (0.1 + Math.random() * 0.5) * this.speed(),
      alpha: 0.15 + Math.random() * 0.2,
      hue: 195 + Math.random() * 18,
    }));
    this.ready.set(true);
  }

  private onVisibility = () => {
    if (document.hidden) {
      this.running = false;
      cancelAnimationFrame(this.rafId);
    } else if (!this.running) {
      this.zone.runOutsideAngular(() => this.loop());
    }
  };

  private loop = () => {
    if (!this.running && !document.hidden) this.running = true;
    if (!this.running || !this.ctx || !this.canvas) return;
    const w = this.host.nativeElement.clientWidth;
    const h = this.host.nativeElement.clientHeight;
    this.ctx.clearRect(0, 0, w, h);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y > h + 4) {
        p.y = -4;
        p.x = Math.random() * w;
      }
      if (p.x < -4) p.x = w + 4;
      else if (p.x > w + 4) p.x = -4;
      this.ctx.beginPath();
      this.ctx.fillStyle = `hsla(${p.hue}, 70%, 90%, ${p.alpha})`;
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.rafId = requestAnimationFrame(this.loop);
  };
}
