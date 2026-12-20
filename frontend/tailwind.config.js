/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { brand: 'var(--color-brand)', accent: 'var(--color-accent)', surface: 'var(--color-surface)', ink: 'var(--color-ink)' }, borderRadius: { card: 'var(--radius-card)' }, boxShadow: { soft: 'var(--shadow-soft)' }, fontFamily: { sans: ['Inter', 'Noto Sans Khmer', 'system-ui', 'sans-serif'] } } },
  plugins: []
}
