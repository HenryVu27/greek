'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Hash, BookOpen } from 'lucide-react';
import FlexSearch from 'flexsearch';

type SearchRecord = {
  id: string;
  slug: string;
  title: string;
  heading: string;
  anchor: string;
  content: string;
};

type CommandMenuContextValue = {
  open: () => void;
  close: () => void;
};

const CommandMenuContext = createContext<CommandMenuContextValue>({
  open: () => {},
  close: () => {},
});

export function useCommandMenu() {
  return useContext(CommandMenuContext);
}

export function CommandMenuProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<SearchRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const open = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setActiveIdx(0);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  // global ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          close();
        } else {
          open();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, open, close]);

  // lazy load index when first opened
  useEffect(() => {
    if (!isOpen || loaded) return;
    fetch('/search-index.json')
      .then((r) => r.json())
      .then((data: SearchRecord[]) => {
        setRecords(data);
        setLoaded(true);
      })
      .catch((e) => console.error('[search] failed to load index', e));
  }, [isOpen, loaded]);

  const flex = useMemo(() => {
    if (!loaded || records.length === 0) return null;
    // flexsearch v0.7's type defs are inaccurate around `store: string[]`.
    // The runtime accepts the field-list form; cast to any for the option block.
    const idx = new FlexSearch.Document<SearchRecord>({
      tokenize: 'forward',
      preset: 'match',
      cache: true,
      document: {
        id: 'id',
        index: ['title', 'heading', 'content'],
        store: ['slug', 'title', 'heading', 'anchor', 'content'],
      },
    } as unknown as FlexSearch.IndexOptions<SearchRecord>);
    for (const r of records) idx.add(r);
    return idx;
  }, [loaded, records]);

  const results = useMemo(() => {
    if (!flex || query.trim().length < 2) {
      // empty query: surface module titles
      const seen = new Set<string>();
      return records
        .filter((r) => {
          if (seen.has(r.slug)) return false;
          seen.add(r.slug);
          return true;
        })
        .slice(0, 7);
    }
    const found = flex.search(query, { limit: 12, enrich: true }) as unknown as Array<{
      field: string;
      result: Array<{ id: string; doc: SearchRecord }>;
    }>;
    const flat: SearchRecord[] = [];
    const seenIds = new Set<string>();
    for (const block of found) {
      for (const item of block.result) {
        if (seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        flat.push(item.doc);
      }
    }
    return flat.slice(0, 12);
  }, [flex, query, records]);

  // keep activeIdx in range
  useEffect(() => {
    setActiveIdx(0);
  }, [query, isOpen]);

  const navigate = useCallback(
    (r: SearchRecord) => {
      const target = r.anchor ? `/docs/${r.slug}#${r.anchor}` : `/docs/${r.slug}`;
      router.push(target);
      close();
    },
    [router, close],
  );

  const onKeyDownInput = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const r = results[activeIdx];
      if (r) navigate(r);
    }
  };

  return (
    <CommandMenuContext.Provider value={{ open, close }}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={(o) => (o ? open() : close())}>
        <AnimatePresence>
          {isOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild aria-describedby={undefined}>
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.99 }}
                  transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
                  className="fixed left-1/2 top-[18%] -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl rounded-xl border border-border bg-background shadow-pop overflow-hidden"
                >
                  <Dialog.Title className="sr-only">Search documentation</Dialog.Title>
                  <div className="flex items-center gap-3 px-4 border-b border-border">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <input
                      ref={inputRef}
                      autoFocus
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={onKeyDownInput}
                      placeholder="Search modules, headings, and concepts..."
                      className="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                    <kbd className="text-2xs text-muted-foreground border border-border rounded px-1.5 py-0.5 font-mono">
                      esc
                    </kbd>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto py-2">
                    {!loaded ? (
                      <div className="px-4 py-6 text-sm text-muted-foreground">Loading index...</div>
                    ) : results.length === 0 ? (
                      <div className="px-4 py-6 text-sm text-muted-foreground">
                        No matches for <span className="text-foreground">{query}</span>.
                      </div>
                    ) : (
                      results.map((r, i) => (
                        <button
                          key={r.id}
                          onMouseEnter={() => setActiveIdx(i)}
                          onClick={() => navigate(r)}
                          className={`w-full text-left px-4 py-2.5 flex items-start gap-3 group transition-colors ${
                            i === activeIdx ? 'bg-subtle' : 'hover:bg-subtle/40'
                          }`}
                        >
                          {r.anchor ? (
                            <Hash className="h-3.5 w-3.5 text-muted-foreground mt-1 shrink-0" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5 text-muted-foreground mt-1 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <div className="text-sm font-medium text-foreground truncate">
                                {r.heading}
                              </div>
                              <div className="text-2xs text-muted-foreground truncate shrink-0">
                                {r.title}
                              </div>
                            </div>
                            {r.content && (
                              <div className="text-2xs text-muted-foreground line-clamp-1 mt-0.5">
                                {r.content.slice(0, 140)}
                              </div>
                            )}
                          </div>
                          <ArrowRight className={`h-3.5 w-3.5 text-muted-foreground shrink-0 transition-opacity ${
                            i === activeIdx ? 'opacity-100' : 'opacity-0'
                          }`} />
                        </button>
                      ))
                    )}
                  </div>
                  <div className="border-t border-border bg-subtle/30 px-4 py-2 flex items-center justify-between text-2xs text-muted-foreground">
                    <span>↑↓ navigate · ↵ select · esc close</span>
                    <span className="font-mono">{results.length} results</span>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </CommandMenuContext.Provider>
  );
}
