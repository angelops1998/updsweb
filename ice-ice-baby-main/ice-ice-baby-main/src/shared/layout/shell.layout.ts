import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CrackedIceDivider } from '../components/cracked-ice/cracked-ice.component';
import { Header } from '../components/header/header.component';
import { Footer } from '../components/footer/footer.component';
import { IceParticles } from '../components/ice-particles/ice-particles.component';
import { Toast } from '../components/toast/toast.component';

/**
 * ShellLayout: layout de la aplicación con partículas de fondo, header
 * sticky, footer y outlet de rutas. Monta también el UI de toasts y
 * maneja la interactividad premium en todo el sitio (mouse hover effects).
 *
 * Contiene el sistema visual de fondo estilo glaciar avanzado:
 * 1. Base aurora (radial gradient animado)
 * 2. Textura de cristal (SVG frost/lattice)
 * 3. Siluetas de icebergs vectoriales (SVG horizonte)
 * 4. Grietas glaciares crevasses (SVG líneas finas)
 * 5. Niebla en movimiento lento continuo
 * 6. Destellos luminosos twinkles
 * 7. Viñeta fría en las esquinas
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    IceParticles,
    Header,
    Footer,
    Toast,
    CrackedIceDivider,
  ],
  template: `
    <!-- Sistema de Fondo Glaciar Avanzado -->
    <div class="ice-bg-base" aria-hidden="true"></div>
    <div class="ice-bg-texture" aria-hidden="true"></div>
    
    <!-- Siluetas de icebergs en el horizonte -->
    <div class="glacier-horizon-icebergs" aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
        <!-- Icebergs lejanos muy suaves -->
        <polygon points="-50,300 200,90 450,300" fill="rgba(224, 247, 250, 0.28)" />
        <polygon points="350,300 650,50 950,300" fill="rgba(224, 247, 250, 0.28)" />
        <polygon points="800,300 1050,90 1300,300" fill="rgba(224, 247, 250, 0.28)" />
        <!-- Icebergs frontales levemente más oscuros -->
        <polygon points="100,300 350,125 600,300" fill="rgba(195, 230, 245, 0.38)" />
        <polygon points="550,300 800,105 1050,300" fill="rgba(195, 230, 245, 0.38)" />
      </svg>
    </div>

    <!-- Grietas glaciares crevasses -->
    <div class="glacier-crevasses" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path d="M 120,0 Q 140,300 80,600 T 200,1000" stroke="rgba(52, 152, 219, 0.12)" stroke-width="2" fill="none" />
        <path d="M 80,600 Q 180,680 280,720" stroke="rgba(52, 152, 219, 0.1)" stroke-width="1.5" fill="none" />
        <path d="M 880,100 Q 820,400 890,700 T 780,1000" stroke="rgba(52, 152, 219, 0.12)" stroke-width="2" fill="none" />
        <path d="M 890,700 Q 770,740 700,820" stroke="rgba(52, 152, 219, 0.08)" stroke-width="1.5" fill="none" />
      </svg>
    </div>

    <!-- Niebla flotante horizontal -->
    <div class="glacier-fog-container" aria-hidden="true">
      <div class="glacier-fog-layer"></div>
      <div class="glacier-fog-layer glacier-fog-layer-reverse"></div>
    </div>

    <!-- Blobs de profundidad ambiental (Parallax) -->
    <div class="ice-parallax-blobs" aria-hidden="true">
      <div class="ice-bg-blob blob-1"></div>
      <div class="ice-bg-blob blob-2"></div>
      <div class="ice-bg-blob blob-3"></div>
    </div>

    <!-- Destellos twinkles -->
    <div class="ice-sparkles-container" aria-hidden="true">
      <div class="ice-sparkle" style="top: 15%; left: 10%; animation-delay: 0s; animation-duration: 7s;"></div>
      <div class="ice-sparkle" style="top: 30%; left: 80%; animation-delay: 2s; animation-duration: 9s;"></div>
      <div class="ice-sparkle" style="top: 55%; left: 25%; animation-delay: 1.5s; animation-duration: 6s;"></div>
      <div class="ice-sparkle" style="top: 75%; left: 70%; animation-delay: 4.3s; animation-duration: 8s;"></div>
      <div class="ice-sparkle" style="top: 85%; left: 40%; animation-delay: 3s; animation-duration: 10s;"></div>
      <div class="ice-sparkle" style="top: 45%; left: 5%; animation-delay: 5s; animation-duration: 7.5s;"></div>
      <div class="ice-sparkle" style="top: 60%; left: 90%; animation-delay: 0.8s; animation-duration: 8.5s;"></div>
      <div class="ice-sparkle" style="top: 95%; left: 15%; animation-delay: 3.5s; animation-duration: 9.5s;"></div>
    </div>

    <!-- Viñeta fría global en las esquinas -->
    <div class="cold-vignette" aria-hidden="true"></div>

    <app-ice-particles></app-ice-particles>
    <app-header></app-header>
    <main class="ice-shell-main">
      <router-outlet></router-outlet>
    </main>
    <app-footer></app-footer>
    <app-toast></app-toast>
  `,
  host: {
    class: 'ice-shell',
  },
})
export class ShellLayout implements OnInit, OnDestroy {
  private mouseMoveListener?: (e: MouseEvent) => void;
  private scrollListener?: () => void;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;

    // Actualizar variable de scroll CSS para parallax en los blobs
    this.scrollListener = () => {
      document.documentElement.style.setProperty('--scroll-y', `${window.scrollY}px`);
    };
    window.addEventListener('scroll', this.scrollListener, { passive: true });
    this.scrollListener();

    // Respetar prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Escuchador de mousemove global centralizado y de alta performance
    this.mouseMoveListener = (e: MouseEvent) => {
      // 1. Efecto magnético sutil en botones principales (CTAs)
      const ctas = document.querySelectorAll<HTMLElement>(
        '.ice-btn-primary, .ice-btn-glow, button[type="submit"]'
      );
      ctas.forEach((btn) => {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY);

        if (distance < 70) {
          const strength = 14; // Desplazamiento máximo en px
          const dx = (e.clientX - centerX) / distance;
          const dy = (e.clientY - centerY) / distance;
          const power = (70 - distance) / 70; // 1.0 en el centro, 0.0 en 70px

          btn.style.transform = `translate3d(${dx * strength * power}px, ${dy * strength * power}px, 0) scale(1.02)`;
          btn.style.transition = 'transform 0.1s ease-out';
        } else if (btn.style.transform) {
          btn.style.transform = '';
          btn.style.transition = 'transform 0.4s ease-out';
        }
      });

      // 2. Efecto 3D Parallax en tarjetas del catálogo y del carrusel
      const cards = document.querySelectorAll<HTMLElement>(
        '.app-producto-card, .filmstrip-item, .hero-block, .ofrecemos-cards .ice-card'
      );
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();

        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;

          // Porcentaje de distancia desde el centro
          const pctX = (e.clientX - centerX) / rect.width;
          const pctY = (e.clientY - centerY) / rect.height;

          const maxRotX = -8;
          const maxRotY = 8;

          card.style.transform = `perspective(800px) rotateX(${pctY * maxRotX}deg) rotateY(${pctX * maxRotY}deg) translateY(-6px) scale(1.01)`;
          card.style.transition = 'transform 0.1s ease-out';
          card.style.zIndex = '5';
        } else if (card.style.transform) {
          card.style.transform = '';
          card.style.transition = 'transform 0.4s ease-out';
          card.style.zIndex = '';
        }
      });
    };

    window.addEventListener('mousemove', this.mouseMoveListener);
  }

  ngOnDestroy(): void {
    if (this.scrollListener && typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.scrollListener);
    }
    if (this.mouseMoveListener && typeof window !== 'undefined') {
      window.removeEventListener('mousemove', this.mouseMoveListener);
    }
  }
}
