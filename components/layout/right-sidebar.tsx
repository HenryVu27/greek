'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { TocEntry } from '@/lib/modules';

export function RightSidebar({ toc }: { toc: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (toc.length === 0) return;
    const headings = toc
      .map((t) => document.getElementById(t.slug))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        // among intersecting headings, pick the topmost
        const intersecting = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (intersecting.length > 0) {
          setActiveId(intersecting[0].target.id);
        }
      },
      {
        rootMargin: '-10% 0% -75% 0%',
        threshold: [0, 1],
      },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [toc]);

  if (toc.length === 0) return null;

  return (
    <aside
      className="hidden xl:block w-56 shrink-0"
      aria-label="On this page"
    >
      <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8 pl-4">
        <h4 className="text-2xs font-semibold tracking-wider uppercase text-muted-foreground/70 mb-3">
          On this page
        </h4>
        <ul className="space-y-0.5">
          {toc.map((t) => (
            <li key={t.slug}>
              <a
                href={`#${t.slug}`}
                data-depth={t.depth}
                data-active={activeId === t.slug ? 'true' : 'false'}
                className={cn('toc-link')}
              >
                {t.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
