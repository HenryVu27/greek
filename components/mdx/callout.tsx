import { Info, AlertTriangle, ScrollText, Dumbbell, Gavel } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Variant = 'info' | 'warning' | 'verdict' | 'exercise' | 'note';

const VARIANTS: Record<Variant, {
  icon: LucideIcon;
  label: string;
  classes: string;
}> = {
  info: {
    icon: Info,
    label: 'Note',
    classes: 'border-info/30 bg-info/5 [--ico:oklch(var(--info))]',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Caution',
    classes: 'border-warning/40 bg-warning/5 [--ico:oklch(var(--warning))]',
  },
  verdict: {
    icon: Gavel,
    label: 'Verdict',
    classes: 'border-verdict/35 bg-verdict/5 [--ico:oklch(var(--verdict))]',
  },
  exercise: {
    icon: Dumbbell,
    label: 'Exercise',
    classes: 'border-exercise/35 bg-exercise/5 [--ico:oklch(var(--exercise))]',
  },
  note: {
    icon: ScrollText,
    label: 'Note',
    classes: 'border-border bg-subtle/40 [--ico:oklch(var(--muted-foreground))]',
  },
};

export function Callout({
  variant = 'info',
  title,
  children,
}: {
  variant?: Variant;
  title?: string;
  children: React.ReactNode;
}) {
  const v = VARIANTS[variant];
  const Icon = v.icon;
  return (
    <div className={cn(
      'not-prose my-6 rounded-lg border-l-2 border-y border-r p-4 pl-5 relative',
      v.classes,
    )}>
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className="h-3.5 w-3.5" style={{ color: 'var(--ico)' }} />
        <span className="text-2xs font-semibold tracking-wider uppercase" style={{ color: 'var(--ico)' }}>
          {title ?? v.label}
        </span>
      </div>
      <div className="text-sm leading-relaxed text-foreground prose prose-sm dark:prose-invert max-w-none [&_p]:my-2 [&_p:last-child]:mb-0 [&_p:first-child]:mt-0 [&_ul]:my-2 [&_ol]:my-2">
        {children}
      </div>
    </div>
  );
}
