import Link from 'next/link';
import type { MDXComponents } from 'mdx/types';
import { Callout } from './callout';
import { Sidenote } from './sidenote';
import { Pre } from './code-block';
import { Figure } from './figure';
import { VerdictTable } from './verdict-table';
import { Sources } from './sources';
import { Math } from './math';
import { GexProfileChart } from '@/components/charts/gex-profile';
import { VolTermStructureChart } from '@/components/charts/vol-term-structure';
import { SkewChart } from '@/components/charts/skew-chart';
import { GammaChart } from '@/components/charts/gamma-chart';

function HeadingAnchor({ id }: { id?: string }) {
  if (!id) return null;
  return (
    <a href={`#${id}`} className="heading-anchor" aria-label="Anchor link">
      #
    </a>
  );
}

function makeHeading(level: 2 | 3 | 4) {
  const Tag = `h${level}` as const;
  return function Heading({ id, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return (
      <Tag id={id} {...props}>
        {children}
        <HeadingAnchor id={id} />
      </Tag>
    );
  };
}

export const mdxComponents: MDXComponents = {
  h2: makeHeading(2),
  h3: makeHeading(3),
  h4: makeHeading(4),
  pre: (props) => <Pre {...(props as React.HTMLAttributes<HTMLPreElement>)} />,
  a: ({ href, children, ...props }) => {
    const isExternal = href?.startsWith('http');
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href ?? '#'} {...(props as React.HTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </Link>
    );
  },
  Callout,
  Sidenote,
  Figure,
  VerdictTable,
  Sources,
  Math,
  GexProfileChart,
  VolTermStructureChart,
  SkewChart,
  GammaChart,
};
