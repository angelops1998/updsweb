/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        // Ice Ice Baby Computer palette
        ice: {
          base: '#F5F8FA', // fondo_base
          card: '#F0F4F8', // fondo_tarjetas
          accent: '#3498DB', // hielo_accento_botones
          soft: '#E0F7FA', // reflejo_secundario
          border: '#D1D9E0', // bordes_divisores
          ink: {
            DEFAULT: '#2C3E50', // texto_principal
            muted: '#7F8C8D', // texto_secundario
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'hero-title': ['clamp(2.5rem, 5vw, 4rem)', { fontWeight: '700', lineHeight: '1.05' }],
        'section-title': ['1.75rem', { fontWeight: '600', lineHeight: '1.2' }],
        'card-title': ['1rem', { fontWeight: '600', lineHeight: '1.3' }],
        body: ['0.95rem', { fontWeight: '400', lineHeight: '1.5' }],
        price: ['1.1rem', { fontWeight: '700' }],
      },
      boxShadow: {
        ice: '0 8px 24px rgba(52,152,219,0.12)',
        'ice-md': '0 12px 36px rgba(52,152,219,0.18)',
        'ice-lg': '0 20px 60px rgba(52,152,219,0.22)',
      },
      borderRadius: {
        card: '18px',
        pill: '999px',
        btn: '12px',
      },
      backdropBlur: {
        glass: '12px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
