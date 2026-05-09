'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, Github, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useCommandMenu } from '@/components/search/command-menu';
import { useMobileNav } from '@/components/layout/mobile-nav';
import { cn } from '@/lib/utils';

export function Header() {
  const { open: openCmdK } = useCommandMenu();
  const mobileNav = useMobileNav();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && (resolvedTheme ?? theme) === 'dark';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container flex h-14 items-center gap-4">
        <button
          onClick={mobileNav.toggle}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-subtle transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <Link href="/" className="flex items-center gap-2 group">
          <Logo />
          <span className="font-display font-semibold tracking-tight text-[15px]">
            Greek
          </span>
          <span className="hidden md:inline text-2xs text-muted-foreground border border-border rounded px-1.5 py-0.5 ml-1 font-mono">
            v0.1
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5 ml-6 text-sm">
          <Link href="/docs/intro" className="text-muted-foreground hover:text-foreground transition-colors">
            Docs
          </Link>
          <Link href="/docs/honest-verdicts" className="text-muted-foreground hover:text-foreground transition-colors">
            Verdicts
          </Link>
          <Link href="/docs/sources" className="text-muted-foreground hover:text-foreground transition-colors">
            Sources
          </Link>
        </nav>

        <div className="flex-1" />

        <button
          onClick={openCmdK}
          className={cn(
            'group flex items-center gap-2 rounded-md border border-border bg-subtle/50 hover:bg-subtle px-3 h-9 text-sm text-muted-foreground transition-colors',
            'min-w-[180px] md:min-w-[260px]',
          )}
        >
          <Search className="h-3.5 w-3.5 opacity-70" />
          <span className="flex-1 text-left">Search...</span>
          <kbd className="hidden md:inline-flex items-center gap-0.5 font-mono text-2xs text-muted-foreground/80">
            <span className="text-[10px]">⌘</span>K
          </kbd>
        </button>

        <button
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-subtle transition-colors"
          aria-label="Toggle theme"
        >
          {mounted ? (
            isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
          ) : (
            <div className="h-4 w-4" />
          )}
        </button>

        <a
          href="https://github.com/HenryVu27/greek"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-subtle transition-colors"
          aria-label="GitHub repository"
        >
          <Github className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* stylized Γ — gamma — sitting on a baseline curve to evoke a payoff */}
      <path d="M4 6 H17" />
      <path d="M6 6 V18" />
      <path d="M3 19 Q 9 16, 15 19 T 21 19" className="opacity-50" />
    </svg>
  );
}
