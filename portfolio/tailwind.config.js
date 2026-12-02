/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: 'var(--bg)',
        panel: 'var(--bg-elevated)',
        // Brand orange. Stored as RGB channels so opacity modifiers work (border-accent/50).
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft-rgb) / <alpha-value>)',
        // Orange for TEXT — darker in light mode to stay readable (AA). Use this, not `accent`, for text.
        'accent-ink': 'var(--accent-ink)',
        fg: 'var(--fg)',
        'fg-muted': 'var(--fg-muted)',
        'fg-faint': 'var(--fg-faint)',
        hairline: 'var(--hairline)',
        'hairline-strong': 'var(--hairline-strong)',
        'btn-primary': 'var(--btn-primary-bg)',
        'btn-primary-fg': 'var(--btn-primary-fg)',
        glass: 'var(--glass-bg)',
        // Status colors — theme-aware (the old fixed -400 shades were ~1.8:1 on white)
        ok: 'var(--ok)',
        warn: 'var(--warn)',
        bad: 'var(--bad)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
