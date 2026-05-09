'use client';

import { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

// rehype-pretty-code outputs <pre><code>...</code></pre>. We wrap it with a
// client component to add a copy button. Used via the components.pre override.
export function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    const el = ref.current;
    if (!el) return;
    const text = el.innerText;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore — older browsers
    }
  };

  return (
    <div className="not-prose group relative my-5">
      <pre ref={ref} {...props} className={cn('relative', props.className)}>
        {children}
      </pre>
      <button
        type="button"
        onClick={onCopy}
        aria-label="Copy code"
        className={cn(
          'absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-md',
          'bg-background/70 backdrop-blur border border-border',
          'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity',
        )}
      >
        {copied
          ? <Check className="h-3.5 w-3.5 text-positive" />
          : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
      </button>
    </div>
  );
}
