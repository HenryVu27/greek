'use client';

import { useId, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Sidenote: numbered superscript marker; on click, expands inline.
// (We don't render in marginalia because the right column is occupied by TOC.)
export function Sidenote({ children }: { children: React.ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="sidenote-host">
      <button
        type="button"
        className="sidenote-marker"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      />
      <AnimatePresence initial={false}>
        {open && (
          <motion.span
            id={id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            className="block my-2 ml-0 pl-3 border-l-2 border-border text-xs leading-relaxed text-muted-foreground italic overflow-hidden"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
