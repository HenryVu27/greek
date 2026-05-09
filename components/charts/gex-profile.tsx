'use client';

import { useMemo, useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from 'recharts';

/*
 * GEX profile — illustrative.
 *
 * For each strike K with open interest OI_C(K) and OI_P(K), per-strike dealer
 * gamma exposure (under the convention that dealers are long calls / short
 * puts as a baseline) is roughly:
 *
 *   GEX(K) = 100 * S^2 * 0.01 * gamma(S, K, T, sigma) * (OI_C(K) - OI_P(K))
 *
 * The 100 is contract size; S^2 * 0.01 converts gamma into "$ delta change per
 * 1% move." Aggregate GEX is sum over strikes. The sign convention (calls long
 * minus puts short) is the SpotGamma-style baseline; in reality dealers can be
 * positioned either way, and the inferred sign is the largest single source of
 * error in retail GEX feeds.
 *
 * This chart parameterizes:
 *   - spot S
 *   - implied vol sigma (annualized)
 *   - days to expiry T
 *   - skew of OI distribution (calls vs puts mix, mode strike)
 * and recomputes per-strike GEX live.
 */

function normPdf(x: number): number {
  return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
}

function bsGamma(S: number, K: number, T: number, sigma: number): number {
  if (T <= 0 || sigma <= 0) return 0;
  const d1 = (Math.log(S / K) + (0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  return normPdf(d1) / (S * sigma * Math.sqrt(T));
}

type Row = { strike: number; gex: number; oiCalls: number; oiPuts: number };

export function GexProfileChart() {
  const [spot, setSpot] = useState(150);
  const [iv, setIv] = useState(0.30);
  const [dte, setDte] = useState(30);
  const [callBias, setCallBias] = useState(0.55); // 0.5 = balanced

  const data = useMemo<Row[]>(() => {
    const T = dte / 365;
    const strikes: number[] = [];
    for (let k = spot * 0.7; k <= spot * 1.3; k += spot * 0.01) {
      strikes.push(Math.round(k * 10) / 10);
    }
    // OI mode: traders cluster OI near ATM, slightly above for calls and below for puts
    const oiBase = 8000;
    return strikes.map((K) => {
      const moneyness = K / spot;
      const callMode = 1.04;
      const putMode = 0.96;
      const callDecay = Math.exp(-((moneyness - callMode) ** 2) / 0.02);
      const putDecay = Math.exp(-((moneyness - putMode) ** 2) / 0.02);
      const oiCalls = oiBase * callBias * callDecay;
      const oiPuts = oiBase * (1 - callBias) * putDecay;
      const gamma = bsGamma(spot, K, T, iv);
      // GEX(K), in thousands-of-dollars-of-delta-per-1%
      const gex = (100 * spot * spot * 0.01 * gamma * (oiCalls - oiPuts)) / 1_000_000;
      return { strike: K, gex, oiCalls, oiPuts };
    });
  }, [spot, iv, dte, callBias]);

  // total / flip strike
  const { totalGex, flipStrike } = useMemo(() => {
    const total = data.reduce((acc, r) => acc + r.gex, 0);
    // find the strike where cumulative GEX from below crosses zero
    let cum = 0;
    let flip = spot;
    for (const r of data) {
      cum += r.gex;
      if (cum >= 0) {
        flip = r.strike;
        break;
      }
    }
    return { totalGex: total, flipStrike: flip };
  }, [data, spot]);

  return (
    <div className="not-prose my-6 rounded-lg border border-border overflow-hidden bg-background">
      <div className="grid lg:grid-cols-[1fr_auto] gap-0">
        <div className="p-4 lg:border-r border-border">
          <div className="flex items-baseline justify-between mb-3">
            <h4 className="text-sm font-semibold tracking-tight text-foreground">
              Dealer gamma profile
            </h4>
            <span className="text-2xs text-muted-foreground font-mono">
              illustrative · not real-time
            </span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid stroke="oklch(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="strike"
                tickFormatter={(v) => v.toFixed(0)}
                tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                axisLine={{ stroke: 'oklch(var(--border))' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}M`}
              />
              <Tooltip
                contentStyle={{
                  background: 'oklch(var(--background))',
                  border: '1px solid oklch(var(--border))',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'gex') return [`${value.toFixed(2)}M`, 'Per-strike GEX'];
                  return [value, name];
                }}
                labelFormatter={(label) => `Strike ${label}`}
              />
              <ReferenceLine x={spot} stroke="oklch(var(--primary))" strokeWidth={1.5}
                label={{ value: 'Spot', fill: 'oklch(var(--primary))', fontSize: 10, position: 'top' }}
              />
              <ReferenceLine x={flipStrike} stroke="oklch(var(--warning))" strokeDasharray="3 3"
                label={{ value: 'Flip', fill: 'oklch(var(--warning))', fontSize: 10, position: 'top' }}
              />
              <ReferenceLine y={0} stroke="oklch(var(--border))" />
              <Bar dataKey="gex" radius={[2, 2, 0, 0]}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.gex >= 0 ? 'oklch(var(--positive) / 0.7)' : 'oklch(var(--negative) / 0.7)'} />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 min-w-[240px] flex flex-col gap-4 bg-subtle/30">
          <Stat label="Net GEX" value={`${totalGex >= 0 ? '+' : ''}${totalGex.toFixed(1)}M`} positive={totalGex >= 0} />
          <Stat label="Gamma flip" value={`${flipStrike.toFixed(1)}`} />
          <Stat label="Spot" value={`${spot.toFixed(1)}`} />
          <div className="space-y-3 mt-2">
            <Slider label="Spot" value={spot} min={80} max={250} step={1} onChange={setSpot} unit="" />
            <Slider label="IV" value={iv} min={0.10} max={1.00} step={0.01} onChange={setIv} unit="" formatter={(v) => `${(v*100).toFixed(0)}%`} />
            <Slider label="DTE" value={dte} min={1} max={120} step={1} onChange={setDte} unit="d" />
            <Slider label="Call bias" value={callBias} min={0.30} max={0.75} step={0.01} onChange={setCallBias} unit="" formatter={(v) => `${(v*100).toFixed(0)}%`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div>
      <div className="text-2xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div
        className="font-display text-2xl font-semibold tracking-tight tabular-nums"
        style={positive === undefined ? undefined : { color: positive ? 'oklch(var(--positive))' : 'oklch(var(--negative))' }}
      >
        {value}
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
  unit,
  formatter,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  unit?: string;
  formatter?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-1">
        <span className="text-2xs text-muted-foreground">{label}</span>
        <span className="text-2xs font-mono tabular-nums text-foreground">
          {formatter ? formatter(value) : `${value}${unit ?? ''}`}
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
