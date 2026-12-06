"use client";

import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { AlertCircle } from "lucide-react";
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
import { NumberTicker } from "@/components/ui/number-ticker";
import { useTranslation } from "@/components/LanguageProvider";

function CustomTooltip({ active, payload, label, t }) {
  if (!active || !payload || payload.length === 0) return null;
  const histPoint = payload.find((p) => p.dataKey === "historical");
  const forecastPoint = payload.find((p) => p.dataKey === "forecast");
  const value = histPoint?.value ?? forecastPoint?.value;
  const isForecast = !histPoint && Boolean(forecastPoint);

  return (
    <div className="rounded-xl bg-forest-green text-on-forest-green px-3 py-2 shadow-lg border border-harvest-gold/30 max-w-52">
      <p className="font-label text-label-sm text-dark-on-surface-variant">{label}</p>
      <p className="font-mono text-mono-md text-harvest-gold tabular-nums">
        ₹{Number(value).toLocaleString("en-IN")}
        {t("common.perQtl")}
      </p>
      <p className="font-label text-label-sm text-dark-secondary">
        {isForecast ? t("trends.tooltipForecast") : t("trends.tooltipModal")}
      </p>
    </div>
  );
}

export function PriceTrendChart({
  days = 30,
  onDaysChange,
  series = [],
  forecastPoints = [],
  stats = null,
  found = true,
  isLoading = false,
  error = "",
}) {
  const { t, formatDate } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  // Combine historical points with real linear-regression forecast points
  const { chartData, yDomain } = useMemo(() => {
    if (!Array.isArray(series) || series.length === 0) {
      return { chartData: [], yDomain: [0, 1000] };
    }

    const mapped = series.map((pt, index) => {
      const isLast = index === series.length - 1;
      return {
        label: formatDate(pt.date, { day: "numeric", month: "short", timeZone: "UTC" }),
        historical: pt.modalPrice,
        forecast: isLast ? pt.modalPrice : undefined,
      };
    });

    // Append real forecast points (sample +7d, +14d, +21d, +30d if full 30-day array passed)
    if (Array.isArray(forecastPoints) && forecastPoints.length > 0) {
      const checkpoints = forecastPoints.filter(
        (pt) => pt.dayOffset === 7 || pt.dayOffset === 14 || pt.dayOffset === 21 || pt.dayOffset === 30
      );
      const selected = checkpoints.length > 0 ? checkpoints : forecastPoints.slice(0, 4);
      selected.forEach((pt) => {
        mapped.push({
          label: t("trends.forecastDayOffset", { days: pt.dayOffset }),
          forecast: pt.predictedPrice,
        });
      });
    }

    const allVals = mapped
      .flatMap((d) => [d.historical, d.forecast])
      .filter((v) => typeof v === "number" && Number.isFinite(v));
    const minVal = Math.min(...allVals);
    const maxVal = Math.max(...allVals);
    const pad = Math.max(50, Math.round((maxVal - minVal) * 0.18));

    return {
      chartData: mapped,
      yDomain: [
        Math.max(0, Math.floor((minVal - pad) / 50) * 50),
        Math.ceil((maxVal + pad) / 50) * 50,
      ],
    };
  }, [series, forecastPoints, formatDate, t]);

  const changePercent = stats?.changePercent ?? 0;
  const isPositiveChange = changePercent >= 0;
  const qtlSuffix = t("common.perQtl");

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card variant="elevated">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-forest-green">
              {t("trends.chartTitle")}
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-md mt-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-forest-green">
                <span className="w-3 h-0.5 bg-leaf-green inline-block shrink-0" />
                {t("trends.legendHistorical")}
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-tertiary">
                <span className="w-3 h-0.5 border-b-2 border-dashed border-harvest-gold inline-block shrink-0" />
                {t("trends.legendForecast")}
              </span>
            </div>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded-full bg-light-surface-container-low self-start"
            role="tablist"
            aria-label={t("trends.timeframeAria")}
          >
            {[30, 90, 180].map((d) => {
              const selected = days === d;
              return (
                <button
                  key={d}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onDaysChange?.(d)}
                  className={`px-gutter-md py-1.5 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                    selected
                      ? "bg-forest-green text-on-forest-green"
                      : "text-light-on-surface-variant hover:text-forest-green"
                  }`}
                >
                  {t("trends.daysOption", { days: d })}
                </button>
              );
            })}
          </div>
        </header>

        <div className="bg-light-surface-container-low rounded-xl p-gutter-md h-64 w-full flex items-center justify-center">
          {isLoading ? (
            <div className="w-full h-full rounded-lg bg-light-surface-container animate-pulse" />
          ) : error ? (
            <div className="flex items-center gap-gutter-sm text-light-error px-gutter-md text-center">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-md">{error}</p>
            </div>
          ) : !found || chartData.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant text-center px-gutter-md">
              {t("common.noPricesFound")}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                key={`${days}-${series.length}-${forecastPoints.length}-${series[0]?.date}`}
                data={chartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="histAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3FA34D" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#3FA34D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#C2C8C1" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  minTickGap={24}
                  tick={{ fill: "#424843", fontSize: 11, fontFamily: "var(--font-active-sans)" }}
                  axisLine={{ stroke: "#C2C8C1" }}
                  tickLine={false}
                />
                <YAxis
                  domain={yDomain}
                  tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
                  tick={{ fill: "#424843", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip content={<CustomTooltip t={t} />} />
                <Area
                  type="monotone"
                  dataKey="historical"
                  stroke="#0F2E1D"
                  strokeWidth={3}
                  fill="url(#histAreaFill)"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={850}
                  animationEasing="ease-out"
                  dot={false}
                  activeDot={{ r: 5, fill: "#3FA34D", stroke: "#FFFFFF", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke="#F2B33D"
                  strokeWidth={3}
                  strokeDasharray="7 6"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={950}
                  animationBegin={200}
                  animationEasing="ease-out"
                  dot={{ r: 4, fill: "#F2B33D", stroke: "#0F2E1D", strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* Below Chart: 4 Stat Chips (Highest, Lowest, Average, Change %) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md items-stretch">
        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {t("trends.statHighest")}
          </span>
          {isLoading ? (
            <div className="h-7 w-24 rounded bg-light-surface-container animate-pulse" />
          ) : stats ? (
            <p className="font-mono text-mono-lg text-forest-green break-words">
              <NumberTicker value={stats.highest} prefix="₹" suffix={qtlSuffix} />
            </p>
          ) : (
            <p className="font-mono text-mono-lg text-light-on-surface-variant tabular-nums">—</p>
          )}
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {t("trends.statLowest")}
          </span>
          {isLoading ? (
            <div className="h-7 w-24 rounded bg-light-surface-container animate-pulse" />
          ) : stats ? (
            <p className="font-mono text-mono-lg text-forest-green break-words">
              <NumberTicker value={stats.lowest} prefix="₹" suffix={qtlSuffix} />
            </p>
          ) : (
            <p className="font-mono text-mono-lg text-light-on-surface-variant tabular-nums">—</p>
          )}
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {t("trends.statAverage")}
          </span>
          {isLoading ? (
            <div className="h-7 w-24 rounded bg-light-surface-container animate-pulse" />
          ) : stats ? (
            <p className="font-mono text-mono-lg text-forest-green break-words">
              <NumberTicker value={stats.average} prefix="₹" suffix={qtlSuffix} />
            </p>
          ) : (
            <p className="font-mono text-mono-lg text-light-on-surface-variant tabular-nums">—</p>
          )}
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest p-gutter-md border border-light-outline-variant/40 cream-shadow flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {t("trends.statChange")}
          </span>
          {isLoading ? (
            <div className="h-7 w-20 rounded bg-light-surface-container animate-pulse" />
          ) : stats ? (
            <p
              className={`font-mono text-mono-lg tabular-nums ${
                isPositiveChange ? "text-light-secondary" : "text-light-error"
              }`}
            >
              {changePercent > 0 ? `+${changePercent.toFixed(1)}%` : `${changePercent.toFixed(1)}%`}
            </p>
          ) : (
            <p className="font-mono text-mono-lg text-light-on-surface-variant tabular-nums">—</p>
          )}
        </div>
      </div>
    </div>
  );
}
