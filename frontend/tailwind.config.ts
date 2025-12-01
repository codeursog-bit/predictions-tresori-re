// ============================================================================
// tailwind.config.ts - Configuration complète du Design System
// ============================================================================

import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design System AfriBiz
        primary: '#00B4D8',      // Bleu Ciel (Confiance)
        secondary: '#B8E986',    // Vert Citron (Action/Cash)
        danger: '#F87171',       // Rouge doux
        warning: '#FBBF24',      // Orange
        
        // Fonds
        'brand-bg': '#0F172A',   // Fond principal (Slate 900)
        'brand-sidebar': '#020617', // Sidebar ultra-dark
        'brand-card': 'rgba(30, 41, 59, 0.5)', // Cartes glassmorphism
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 30px rgba(0, 180, 216, 0.3)',
        'glow-secondary': '0 0 30px rgba(184, 233, 134, 0.3)',
        'card': '0 25px 50px -12px rgba(0, 180, 216, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config