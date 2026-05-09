import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx,mdx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.mdx',
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        '2xl': '1440px',
      },
    },
    extend: {
      colors: {
        background: 'oklch(var(--background) / <alpha-value>)',
        foreground: 'oklch(var(--foreground) / <alpha-value>)',
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
        },
        subtle: 'oklch(var(--subtle) / <alpha-value>)',
        border: 'oklch(var(--border) / <alpha-value>)',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground) / <alpha-value>)',
        },
        info: {
          DEFAULT: 'oklch(var(--info) / <alpha-value>)',
          foreground: 'oklch(var(--info-foreground) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'oklch(var(--warning) / <alpha-value>)',
          foreground: 'oklch(var(--warning-foreground) / <alpha-value>)',
        },
        verdict: {
          DEFAULT: 'oklch(var(--verdict) / <alpha-value>)',
          foreground: 'oklch(var(--verdict-foreground) / <alpha-value>)',
        },
        exercise: {
          DEFAULT: 'oklch(var(--exercise) / <alpha-value>)',
          foreground: 'oklch(var(--exercise-foreground) / <alpha-value>)',
        },
        positive: 'oklch(var(--positive) / <alpha-value>)',
        negative: 'oklch(var(--negative) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        soft: '0 1px 2px 0 oklch(0 0 0 / 0.04), 0 1px 1px 0 oklch(0 0 0 / 0.02)',
        card: '0 4px 12px -2px oklch(0 0 0 / 0.04), 0 2px 4px -2px oklch(0 0 0 / 0.03)',
        pop: '0 12px 32px -8px oklch(0 0 0 / 0.12), 0 4px 8px -2px oklch(0 0 0 / 0.06)',
      },
      typography: () => ({
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: 'oklch(var(--foreground))',
            '--tw-prose-body': 'oklch(var(--foreground))',
            '--tw-prose-headings': 'oklch(var(--foreground))',
            '--tw-prose-lead': 'oklch(var(--foreground))',
            '--tw-prose-links': 'oklch(var(--primary))',
            '--tw-prose-bold': 'oklch(var(--foreground))',
            '--tw-prose-counters': 'oklch(var(--muted-foreground))',
            '--tw-prose-bullets': 'oklch(var(--muted-foreground))',
            '--tw-prose-hr': 'oklch(var(--border))',
            '--tw-prose-quotes': 'oklch(var(--foreground))',
            '--tw-prose-quote-borders': 'oklch(var(--border))',
            '--tw-prose-captions': 'oklch(var(--muted-foreground))',
            '--tw-prose-code': 'oklch(var(--foreground))',
            '--tw-prose-pre-code': 'oklch(var(--foreground))',
            '--tw-prose-pre-bg': 'oklch(var(--subtle))',
            '--tw-prose-th-borders': 'oklch(var(--border))',
            '--tw-prose-td-borders': 'oklch(var(--border))',
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            code: {
              fontWeight: '500',
              backgroundColor: 'oklch(var(--subtle))',
              padding: '0.15em 0.4em',
              borderRadius: '0.3em',
              fontSize: '0.875em',
            },
            'pre code': {
              padding: '0',
              backgroundColor: 'transparent',
              fontSize: '0.875em',
              fontWeight: '400',
            },
            a: {
              fontWeight: '500',
              textDecoration: 'underline',
              textDecorationColor: 'oklch(var(--border))',
              textUnderlineOffset: '3px',
              transition: 'color 150ms, text-decoration-color 150ms',
            },
            'a:hover': {
              textDecorationColor: 'oklch(var(--primary))',
            },
            h1: {
              fontWeight: '600',
              letterSpacing: '-0.02em',
            },
            h2: {
              fontWeight: '600',
              letterSpacing: '-0.015em',
              marginTop: '2.5em',
            },
            h3: {
              fontWeight: '600',
              letterSpacing: '-0.01em',
              marginTop: '2em',
            },
            h4: {
              fontWeight: '600',
            },
            blockquote: {
              fontWeight: '400',
              fontStyle: 'normal',
              borderLeftWidth: '2px',
            },
            table: {
              fontSize: '0.875em',
            },
            thead: {
              borderBottomWidth: '1px',
            },
            'thead th': {
              fontWeight: '600',
              paddingBottom: '0.5em',
            },
            'tbody td': {
              paddingTop: '0.6em',
              paddingBottom: '0.6em',
            },
          },
        },
      }),
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 250ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
      },
    },
  },
  plugins: [typography],
};

export default config;
