export interface HeroCategoria {
  id: string;
  nombre: string;
  videoSrc: string;
  youtubeId?: string;
  ruta: string;
  /** distribución inicial dispersa (posición %, rotación grados, escala) */
  inicial: { top: string; left: string; rot: number; scale: number };
}

/**
 * 5 bloques dispersos en el hero, alineados a filmstrip en el primer scroll/tap.
 * Cada bloque usa video de YouTube embebido vía iframe (controls=0, autoplay=0, mute=1).
 * El atributo `videoSrc` se mantiene para el fallback mp4 local si en el futuro se suben archivos,
 * pero el render usa `youtubeId` prioritariamente.
 */
export const HERO_CATEGORIAS: HeroCategoria[] = [
  {
    id: 'tarjetas-graficas',
    nombre: 'Tarjetas Gráficas',
    youtubeId: 'haHP5foz8KU',
    videoSrc: 'media/tarjetas-graficas.mp4',
    ruta: '/catalogo?categoria=tarjetas-graficas',
    inicial: { top: '18%', left: '8%', rot: -6, scale: 1.05 },
  },
  {
    id: 'perifericos',
    nombre: 'Periféricos',
    youtubeId: '0VRK_bsE6nw',
    videoSrc: 'media/perifericos.mp4',
    ruta: '/catalogo?categoria=perifericos',
    inicial: { top: '40%', left: '34%', rot: 4, scale: 0.92 },
  },
  {
    id: 'procesadores',
    nombre: 'Procesadores',
    youtubeId: 'IQ0nDeOutFI',
    videoSrc: 'media/procesadores.mp4',
    ruta: '/catalogo?categoria=procesadores',
    inicial: { top: '22%', left: '62%', rot: -3, scale: 1.1 },
  },
  {
    id: 'refrigeracion-fuentes-gabinetes',
    nombre: 'Refrigeración, Fuentes y Gabinetes',
    youtubeId: 'D4NuwSAQR6c',
    videoSrc: 'media/refrigeracion-fuentes-gabinetes.mp4',
    ruta: '/catalogo?categoria=refrigeracion-fuentes-gabinetes',
    inicial: { top: '54%', left: '14%', rot: 7, scale: 0.88 },
  },
  {
    id: 'placas-madre-memorias',
    nombre: 'Placas Madre y Memorias RAM',
    youtubeId: '45kmncl5d40',
    videoSrc: 'media/placas-madre-memorias.mp4',
    ruta: '/catalogo?categoria=placas-madre-memorias',
    inicial: { top: '50%', left: '72%', rot: -8, scale: 1.0 },
  },
];
