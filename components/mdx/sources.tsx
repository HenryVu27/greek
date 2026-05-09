import { ExternalLink, BookOpen } from 'lucide-react';

type Source = {
  authors: string;
  year?: string;
  title: string;
  venue?: string;
  url?: string;
  note?: string;
};

export function Sources({ items }: { items: Source[] }) {
  return (
    <section className="not-prose my-7">
      <div className="flex items-center gap-2 mb-3">
        <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="text-2xs font-semibold tracking-wider uppercase text-muted-foreground">
          Primary sources
        </h3>
      </div>
      <ul className="space-y-2.5 text-sm">
        {items.map((s, i) => (
          <li key={i} className="leading-relaxed">
            <span className="text-foreground">{s.authors}</span>
            {s.year && <span className="text-muted-foreground"> ({s.year})</span>}.{' '}
            {s.url ? (
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline decoration-border underline-offset-[3px] hover:decoration-primary inline-flex items-center gap-1"
              >
                <span>{s.title}</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </a>
            ) : (
              <span className="italic">{s.title}</span>
            )}
            {s.venue && <span className="text-muted-foreground italic">. {s.venue}</span>}
            {s.note && <span className="text-muted-foreground"> — {s.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
