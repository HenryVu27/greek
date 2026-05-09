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
} from 'recharts';

// Illustrative IV smile / skew across delta. Two regimes: equity (put-skewed)
// and commodity-style (call-skewed). User can adjust skew steepness and
// curvature (volga).

export function SkewChart() {
  const [putSkew, setPutSkew] = useState(0.40);  // steepness of put wing
  const [callSkew, setCallSkew] = useState(-0.05); // call wing typically slight smile up
  const [atmIv, setAtmIv] = useState(0.28);

  const data = useMemo(() => {
    // delta range: 0.05 (deep OTM puts) to 0.95 (deep OTM calls)
    const points = [];
    for (let d = 0.05; d <= 0.95; d += 0.025) {
      const x = d - 0.5;
      // simple parabolic + asymmetric linear: ATM + putSkew * |x_neg| + callSkew * |x_pos| + 0.4 * x^2
      const left = x < 0 ? -x : 0;
      const right = x > 0 ? x : 0;
      const iv = atmIv + putSkew * left + callSkew * right + 0.25 * x * x;
      points.push({ delta: d, iv: iv * 100 });
    }
    return points;
  }, [putSkew, callSkew, atmIv]);

  return (
    <div className="not-prose my-6 rounded-lg border border-border overflow-hidden bg-background">
      <div className="grid lg:grid-cols-[1fr_auto] gap-0">
        <div className="p-4 lg:border-r border-border">
          <div className="flex items-baseline justify-between mb-3">
            <h4 className="text-sm font-semibold tracking-tight">Implied volatility skew</h4>
            <span className="text-2xs text-muted-foreground">delta-strike</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="delta"
                type="number"
                domain={[0.05, 0.95]}
                tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                tickFormatter={(v) => v.toFixed(2)}
                axisLine={{ stroke: 'oklch(var(--border))' }}
                tickLine={false}
                label={{ value: 'call delta', position: 'insideBottomRight', offset: -2, fontSize: 10, fill: 'oklch(var(--muted-foreground))' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v.toFixed(0)}`}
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
                labelFormatter={(label) => `Δ = ${label}`}
              />
              <ReferenceLine x={0.5} stroke="oklch(var(--primary))" strokeDasharray="3 3"
                label={{ value: 'ATM', fill: 'oklch(var(--primary))', fontSize: 10, position: 'top' }}
              />
              <Line
                type="monotone"
                dataKey="iv"
                stroke="oklch(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 min-w-[220px] flex flex-col gap-4 bg-subtle/30">
          <div>
            <div className="text-2xs uppercase tracking-wider text-muted-foreground">25Δ Risk reversal</div>
            <div className="font-display text-2xl font-semibold tracking-tight tabular-nums">
              {(callSkew - putSkew).toFixed(2) /* approx */}
            </div>
            <div className="text-2xs text-muted-foreground">25Δ call IV − 25Δ put IV</div>
          </div>
          <div className="space-y-3">
            <Slider label="ATM IV" value={atmIv} min={0.10} max={0.80} step={0.01} onChange={setAtmIv} formatter={(v) => `${(v*100).toFixed(0)}%`} />
            <Slider label="Put-wing slope" value={putSkew} min={0.0} max={1.0} step={0.01} onChange={setPutSkew} formatter={(v) => v.toFixed(2)} />
            <Slider label="Call-wing slope" value={callSkew} min={-0.3} max={0.5} step={0.01} onChange={setCallSkew} formatter={(v) => v.toFixed(2)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatter,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  formatter?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-1">
        <span className="text-2xs text-muted-foreground">{label}</span>
        <span className="text-2xs font-mono tabular-nums text-foreground">
          {formatter ? formatter(value) : value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-primary cursor-pointer"
      />
    </label>
  );
}
