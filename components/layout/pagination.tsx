import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ModuleFrontmatter } from '@/lib/modules';

export function Pagination({
  prev,
  next,
}: {
  prev?: ModuleFrontmatter;
  next?: ModuleFrontmatter;
}) {
  return (
    <nav className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4 not-prose">
      {prev ? (
        <Link
          href={`/docs/${prev.slug}`}
          className="group flex flex-col gap-1 rounded-lg border border-border bg-background hover:bg-subtle/40 hover:border-foreground/20 transition-colors p-4"
        >
          <span className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-muted-foreground">
            <ArrowLeft className="h-3 w-3" /> Previous
          </span>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {prev.title}
          </span>
        </Link>
      ) : <div />}
      {next ? (
        <Link
          href={`/docs/${next.slug}`}
          className="group flex flex-col gap-1 sm:items-end rounded-lg border border-border bg-background hover:bg-subtle/40 hover:border-foreground/20 transition-colors p-4 text-right"
        >
          <span className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-muted-foreground">
            Next <ArrowRight className="h-3 w-3" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {next.title}
          </span>
        </Link>
      ) : <div />}
    </nav>
  );
}
