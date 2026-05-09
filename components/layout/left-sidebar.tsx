'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useMobileNav } from '@/components/layout/mobile-nav';
import { cn } from '@/lib/utils';
import type { NavGroup } from '@/lib/modules';

export function LeftSidebar({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const mobileNav = useMobileNav();

  // close mobile nav on route change
  useEffect(() => {
    mobileNav.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      {/* desktop sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 border-r border-border"
        aria-label="Module navigation"
      >
        <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8 pr-4">
          <NavList groups={groups} pathname={pathname} />
        </div>
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileNav.isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="lg:hidden fixed inset-0 bg-foreground/30 z-40"
              onClick={mobileNav.close}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-background border-r border-border z-50 overflow-y-auto"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <span className="font-semibold tracking-tight">Navigation</span>
                <button
                  onClick={mobileNav.close}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-subtle"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4">
                <NavList groups={groups} pathname={pathname} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function NavList({
  groups,
  pathname,
}: {
  groups: NavGroup[];
  pathname: string | null;
}) {
  return (
    <nav className="space-y-7">
      {groups.map((g) => (
        <div key={g.title}>
          <h4 className="px-3 mb-2 text-2xs font-semibold tracking-wider uppercase text-muted-foreground/70">
            {g.title}
          </h4>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const href = `/docs/${item.slug}`;
              const active = pathname === href;
              return (
                <li key={item.slug}>
                  <Link
                    href={href}
                    className={cn(
                      'block rounded-md px-3 py-1.5 text-sm transition-colors',
                      active
                        ? 'bg-subtle text-foreground font-medium'
                        : 'text-muted-foreground hover:text-foreground hover:bg-subtle/50',
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
