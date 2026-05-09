import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypePrettyCode from 'rehype-pretty-code';
import { getAllModules, getModule, getAdjacent, extractToc } from '@/lib/modules';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { Pagination } from '@/components/layout/pagination';
import { Clock } from 'lucide-react';

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllModules().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const mod = getModule(params.slug);
  if (!mod) return {};
  return {
    title: mod.title,
    description: mod.description,
  };
}

export default async function DocPage({ params }: { params: { slug: string } }) {
  const mod = getModule(params.slug);
  if (!mod) notFound();

  const toc = extractToc(mod.content);
  const adj = getAdjacent(params.slug);

  const { content } = await compileMDX({
    source: mod.content,
    components: mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [
          rehypeSlug,
          [rehypeKatex, { strict: false, throwOnError: false }],
          [
            rehypePrettyCode,
            {
              theme: { dark: 'github-dark-dimmed', light: 'github-light' },
              keepBackground: false,
            },
          ],
        ],
      },
    },
  });

  return (
    <>
      <article className="min-w-0 flex-1 py-10 max-w-none">
        <header className="mb-8 not-prose">
          <div className="flex items-center gap-3 text-2xs text-muted-foreground tracking-wider uppercase mb-3">
            {mod.group && <span>{mod.group}</span>}
            {mod.reading_minutes && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {mod.reading_minutes} min read
              </span>
            )}
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground text-balance">
            {mod.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground leading-relaxed text-pretty max-w-[60ch]">
            {mod.description}
          </p>
        </header>
        <div className="prose dark:prose-invert max-w-[68ch]">
          {content}
        </div>
        <Pagination prev={adj.prev} next={adj.next} />
      </article>
      <RightSidebar toc={toc} />
    </>
  );
}
