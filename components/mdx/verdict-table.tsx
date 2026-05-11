import { cn } from '@/lib/utils';

export type VerdictRow = {
  signal: string;
  horizon: string;
  edge: 'gone' | 'thin' | 'real' | 'execution';
  instrument?: string;
  notes: string;
};

const EDGE_STYLES: Record<VerdictRow['edge'], { label: string; className: string }> = {
  real:      { label: 'Real',          className: 'bg-positive/10 text-positive border-positive/30' },
  thin:      { label: 'Thin',          className: 'bg-warning/10 text-warning border-warning/30' },
  execution: { label: 'Execution-only', className: 'bg-info/10 text-info border-info/30' },
  gone:      { label: 'Crowded out',   className: 'bg-negative/10 text-negative border-negative/30' },
};

export function VerdictTable({ rows, caption }: { rows: VerdictRow[]; caption?: string }) {
  return (
    <div className="not-prose my-7 rounded-lg border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-subtle/50 text-2xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left font-medium px-4 py-2.5">Signal</th>
              <th className="text-left font-medium px-4 py-2.5">Horizon</th>
              <th className="text-left font-medium px-4 py-2.5">Edge</th>
              <th className="text-left font-medium px-4 py-2.5">How to express</th>
              <th className="text-left font-medium px-4 py-2.5">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const style = EDGE_STYLES[r.edge];
              return (
                <tr key={i} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-medium text-foreground">{r.signal}</td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums whitespace-nowrap">{r.horizon}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center rounded-md border px-2 py-0.5 text-2xs font-medium',
                      style.className,
                    )}>
                      {style.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground leading-relaxed text-pretty whitespace-nowrap">
                    {r.instrument ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground leading-relaxed text-pretty">
                    {r.notes}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {caption && (
        <div className="border-t border-border bg-subtle/30 px-4 py-2 text-2xs text-muted-foreground">
          {caption}
        </div>
      )}
    </div>
  );
}
