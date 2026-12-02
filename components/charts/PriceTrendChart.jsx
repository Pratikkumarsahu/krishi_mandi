"use client";

import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";

const RANGE_DATA = {
  "30d": {
    high: "₹2,740",
    low: "₹2,340",
    avg: "₹2,535",
    chg: "+8.4%",
    series: [
      { label: "30d ago", historical: 2350 },
      { label: "25d ago", historical: 2410 },
      { label: "20d ago", historical: 2380 },
      { label: "15d ago", historical: 2485 },
      { label: "10d ago", historical: 2560 },
      { label: "Today", historical: 2640, forecast: 2640 },
      { label: "+7d Est.", forecast: 2705 },
      { label: "+14d Est.", forecast: 2760 },
    ],
  },
  "90d": {
    high: "₹2,740",
    low: "₹2,260",
    avg: "₹2,480",
    chg: "+12.1%",
    series: [
      { label: "90d ago", historical: 2265 },
      { label: "75d ago", historical: 2310 },
      { label: "60d ago", historical: 2435 },
      { label: "45d ago", historical: 2395 },
      { label: "30d ago", historical: 2515 },
      { label: "Today", historical: 2640, forecast: 2640 },
      { label: "+7d Est.", forecast: 2690 },
      { label: "+14d Est.", forecast: 2735 },
    ],
  },
  "180d": {
    high: "₹2,740",
    low: "₹2,210",
    avg: "₹2,445",
    chg: "+15.6%",
    series: [
      { label: "180d ago", historical: 2215 },
      { label: "150d ago", historical: 2345 },
      { label: "120d ago", historical: 2295 },
      { label: "90d ago", historical: 2460 },
      { label: "60d ago", historical: 2520 },
      { label: "Today", historical: 2640, forecast: 2640 },
      { label: "+7d Est.", forecast: 2675 },
      { label: "+14d Est.", forecast: 2720 },
    ],
  },
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const histPoint = payload.find((p) => p.dataKey === "historical");
  const forecastPoint = payload.find((p) => p.dataKey === "forecast");
  const value = histPoint?.value ?? forecastPoint?.value;
  const isForecast = !histPoint && Boolean(forecastPoint);

  return (
    <div className="rounded-xl bg-forest-green text-on-forest-green px-3 py-2 shadow-lg border border-harvest-gold/30">
      <p className="font-label text-label-sm text-dark-on-surface-variant">{label}</p>
      <p className="font-mono text-mono-md text-harvest-gold tabular-nums">
        ₹{Number(value).toLocaleString("en-IN")}/qtl
      </p>
      <p className="font-label text-label-sm text-dark-secondary">
        {isForecast ? "AI Forecast" : "Mandi Modal"}
      </p>
    </div>
  );
}

export function PriceTrendChart() {
  const [range, setRange] = useState("30d");
  const active = RANGE_DATA[range];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card variant="elevated">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-forest-green">
              Historical &amp; Forecast Rate
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-md mt-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-forest-green">
                <span className="w-3 h-0.5 bg-leaf-green inline-block" />
                Historical
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-tertiary">
                <span className="w-3 h-0.5 border-b-2 border-dashed border-harvest-gold inline-block" />
                AI Forecast (+14d)
              </span>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-gutter-xs p-1 rounded-full bg-light-surface-container-low self-start"
            role="tablist"
            aria-label="Timeframe"
          >
            {["30d", "90d", "180d"].map((key) => {
              const selected = range === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setRange(key)}
                  className={`px-gutter-md py-1.5 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                    selected
                      ? "bg-forest-green text-on-forest-green"
                      : "text-light-on-surface-variant hover:text-forest-green"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </header>

        <div className="bg-light-surface-container-low rounded-xl p-gutter-md h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={active.series} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="histAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3FA34D" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#3FA34D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#C2C8C1" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#424843", fontSize: 11, fontFamily: "var(--font-dm-sans)" }}
                axisLine={{ stroke: "#C2C8C1" }}
                tickLine={false}
              />
              <YAxis
                domain={[2150, 2850]}
                tickFormatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                tick={{ fill: "#424843", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                axisLine={false}
                tickLine={false}
                width={62}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="historical"
                stroke="#0F2E1D"
                strokeWidth={3.5}
                fill="url(#histAreaFill)"
                dot={{ r: 4, fill: "#3FA34D", stroke: "#FFFFFF", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#3FA34D", stroke: "#FFFFFF", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#F2B33D"
                strokeWidth={3.5}
                strokeDasharray="7 6"
                dot={{ r: 5, fill: "#F2B33D", stroke: "#0F2E1D", strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Below Chart: 4 Stat Chips (Highest, Lowest, Average, Change %) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md items-stretch">
        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Highest</span>
          <p className="font-mono text-mono-lg text-forest-green tabular-nums">{active.high}</p>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Lowest</span>
          <p className="font-mono text-mono-lg text-forest-green tabular-nums">{active.low}</p>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Average</span>
          <p className="font-mono text-mono-lg text-forest-green tabular-nums">{active.avg}</p>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">Change %</span>
          <p className="font-mono text-mono-lg text-light-secondary tabular-nums">{active.chg}</p>
        </div>
      </div>
    </div>
  );
}
