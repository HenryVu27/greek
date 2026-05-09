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

// Two preset shapes: contango (calm) and backwardation (stressed). The user can
// switch and see what the term structure looks like in each regime.

const TENORS = [9, 30, 60, 90, 180, 365]; // days

const PRESETS: Record<string, number[]> = {
  Contango:        [16.0, 17.5, 18.6, 19.4, 20.2, 21.0],
  'Mild stress':   [22.0, 21.0, 20.5, 20.2, 20.0, 19.8],
  'Vol shock':     [42.0, 36.0, 30.0, 26.5, 23.5, 21.5],
};

export function VolTermStructureChart() {
  const [preset, setPreset] = useState<keyof typeof PRESETS>('Contango');

  const data = useMemo(() => {
    return TENORS.map((t, i) => ({ t, iv: PRESETS[preset][i] }));
  }, [preset]);

  return (
    <div className="not-prose my-6 rounded-lg border border-border overflow-hidden bg-background">
      <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2">
        <h4 className="text-sm font-semibold tracking-tight">VIX-style term structure</h4>
        <div className="flex gap-1">
          {Object.keys(PRESETS).map((k) => (
            <button
              key={k}
              onClick={() => setPreset(k as keyof typeof PRESETS)}
              className={`px-2.5 py-1 text-2xs rounded-md border transition-colors ${
                preset === k
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:bg-subtle'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="p-4">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="t"
              tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
              axisLine={{ stroke: 'oklch(var(--border))' }}
              tickLine={false}
              label={{ value: 'days', position: 'insideBottomRight', offset: -2, fontSize: 10, fill: 'oklch(var(--muted-foreground))' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}`}
              domain={['auto', 'auto']}
              label={{ value: 'IV (%)', position: 'insideTopLeft', offset: 6, fontSize: 10, fill: 'oklch(var(--muted-foreground))' }}
            />
            <Tooltip
              contentStyle={{
                background: 'oklch(var(--background))',
                border: '1px solid oklch(var(--border))',
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value: number) => [`${value.toFixed(1)}%`, 'IV']}
              labelFormatter={(label) => `${label} days`}
            />
            <Line
              type="monotone"
              dataKey="iv"
              stroke="oklch(var(--primary))"
              strokeWidth={2}
              dot={{ r: 3, fill: 'oklch(var(--primary))' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
