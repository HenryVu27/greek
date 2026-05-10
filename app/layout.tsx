import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { ThemeProvider } from '@/components/theme-provider';
import { CommandMenuProvider } from '@/components/search/command-menu';
import { MobileNavProvider } from '@/components/layout/mobile-nav';
import { Header } from '@/components/layout/header';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Greek — Market Microstructure & Options Dealer Flows',
    template: '%s · Greek',
  },
  description:
    'A study guide on market microstructure, options dealer hedging, and the mechanical flows that move equity prices — written for swing traders, not HFT.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <style suppressHydrationWarning>{`
          :root { --font-sans: ${GeistSans.style.fontFamily}; --font-mono: ${GeistMono.style.fontFamily}; --font-display: ${GeistSans.style.fontFamily}; }
        `}</style>
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <CommandMenuProvider>
            <MobileNavProvider>
              <Header />
              {children}
            </MobileNavProvider>
          </CommandMenuProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
