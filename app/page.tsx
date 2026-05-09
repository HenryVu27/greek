import Link from 'next/link';
import { ArrowRight, Layers, BookOpen, Compass } from 'lucide-react';
import { getAllModules } from '@/lib/modules';

export default function Home() {
  const modules = getAllModules();
  const intro = modules.find((m) => m.slug === 'intro');
  const toc = modules.filter((m) => m.slug !== 'intro');

  return (
    <main className="container py-16 lg:py-24">
      <section className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-subtle/50 px-3 py-1 text-2xs text-muted-foreground tracking-wider uppercase mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-positive animate-pulse" />
          Study guide · v0.1
        </div>
        <h1 className="font-display text-5xl lg:text-6xl font-semibold tracking-tight text-balance">
          Market microstructure for the swing trader.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed text-pretty max-w-[58ch]">
          The mechanical flows that move equity prices — dealer hedging, gamma profiles,
          calendar effects, mechanical positioning — explained at the depth that actually
          matters for days-to-months horizon trades. With math, with sources, and with
          honest verdicts about what still has edge.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={intro ? `/docs/${intro.slug}` : `/docs/${toc[0]?.slug ?? 'intro'}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-medium text-background hover:bg-foreground/90 transition-colors"
          >
            Start reading <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/docs/honest-verdicts"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-subtle transition-colors"
          >
            Jump to verdicts
          </Link>
        </div>
      </section>

      <section className="mt-24 border-t border-border pt-12">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Modules</h2>
          <span className="text-2xs text-muted-foreground tracking-wider uppercase">
            {toc.length} chapters
          </span>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2">
          {toc.map((m, i) => (
            <li key={m.slug}>
              <Link
                href={`/docs/${m.slug}`}
                className="group block rounded-lg border border-border bg-background p-5 hover:border-foreground/30 hover:bg-subtle/40 transition-colors h-full"
              >
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="font-mono text-2xs text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {m.group && (
                    <span className="text-2xs text-muted-foreground/70 uppercase tracking-wider">
                      {m.group}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-semibold tracking-tight text-foreground group-hover:text-foreground">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {m.description}
                </p>
                {m.reading_minutes && (
                  <div className="mt-3 text-2xs text-muted-foreground">
                    {m.reading_minutes} min
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24 border-t border-border pt-12 grid gap-6 sm:grid-cols-3">
        <FeatureBlurb
          icon={Layers}
          title="Mechanism, not magic"
          body="Every signal gets the math: dealer GEX from open interest, charm/vanna decay rates, term-structure curvature."
        />
        <FeatureBlurb
          icon={Compass}
          title="Honest verdicts"
          body="Each chapter ends with a table — what works at what horizon, what's reflexive, what's been crowded out."
        />
        <FeatureBlurb
          icon={BookOpen}
          title="Real sources"
          body="Avellaneda-Stoikov, Cont-Bouchaud, Sinclair, Garleanu-Pedersen, plus practitioner work from Karsan, Sidial, Eifert."
        />
      </section>
    </main>
  );
}

function FeatureBlurb({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div>
      <Icon className="h-4 w-4 text-muted-foreground mb-3" />
      <h3 className="font-display text-sm font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
