'use client';

import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';

// Gamma curve as a function of moneyness, for selectable DTE.
// Visualizes how gamma concentrates near ATM and how it sharpens
// as expiry approaches — the mechanism behind 0DTE / OPEX dynamics.

function normPdf(x: number): number {
  return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
}

function bsGamma(S: number, K: number, T: number, sigma: number): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = (Math.log(S / K) + (0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  return normPdf(d1) / (S * sigma * Math.sqrt(T));
}

const DTES = [1, 7, 30, 90];
const COLORS = ['oklch(var(--negative))', 'oklch(var(--warning))', 'oklch(var(--info))', 'oklch(var(--primary))'];

export function GammaChart() {
  const [iv, setIv] = useState(0.30);

  const data = useMemo(() => {
    const out: Array<Record<string, number>> = [];
    for (let m = 0.85; m <= 1.15; m += 0.005) {
      const row: Record<string, number> = { moneyness: m };
      for (const dte of DTES) {
        row[`d${dte}`] = bsGamma(100, 100 / m, dte / 365, iv) * 100;
      }
      out.push(row);
    }
    return out;
  }, [iv]);

  return (
    <div className="not-prose my-6 rounded-lg border border-border overflow-hidden bg-background">
      <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-3">
        <h4 className="text-sm font-semibold tracking-tight">Gamma vs moneyness — by DTE</h4>
        <label className="flex items-center gap-2 text-2xs text-muted-foreground">
          IV
          <input
            type="range"
            min={0.10}
            max={0.80}
            step={0.01}
            value={iv}
            onChange={(e) => setIv(parseFloat(e.target.value))}
            className="w-24 accent-primary cursor-pointer"
          />
          <span className="font-mono tabular-nums text-foreground">{(iv*100).toFixed(0)}%</span>
        </label>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="moneyness"
              type="number"
              domain={[0.85, 1.15]}
              tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
              tickFormatter={(v) => v.toFixed(2)}
              axisLine={{ stroke: 'oklch(var(--border))' }}
              tickLine={false}
              label={{ value: 'S / K', position: 'insideBottomRight', offset: -2, fontSize: 10, fill: 'oklch(var(--muted-foreground))' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v.toFixed(2)}
              label={{ value: 'gamma · 100', position: 'insideTopLeft', offset: 6, fontSize: 10, fill: 'oklch(var(--muted-foreground))' }}
            />
            <Tooltip
              contentStyle={{
                background: 'oklch(var(--background))',
                border: '1px solid oklch(var(--border))',
                borderRadius: 8,
                fontSize: 12,
              }}
              labelFormatter={(label) => `S/K = ${label}`}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} iconType="line" />
            <ReferenceLine x={1.0} stroke="oklch(var(--border))" />
            {DTES.map((dte, i) => (
              <Line
                key={dte}
                type="monotone"
                dataKey={`d${dte}`}
                name={`${dte}d`}
                stroke={COLORS[i]}
                strokeWidth={1.75}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
