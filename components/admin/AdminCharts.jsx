"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "@/components/LanguageProvider";

function AdminSeriesTooltip({ active, payload, valueLabel }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl bg-forest-green text-on-forest-green px-3 py-2 shadow-lg border border-harvest-gold/35">
      <p className="font-label text-label-sm text-harvest-gold">{item.label}</p>
      <p className="font-mono text-mono-md tabular-nums text-on-forest-green">
        {Number(item.count).toLocaleString("en-IN")} {valueLabel}
      </p>
    </div>
  );
}

function AdminDonutTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0]?.payload;
  if (!entry) return null;

  return (
    <div className="rounded-xl bg-forest-green text-on-forest-green px-3 py-2 shadow-lg border border-harvest-gold/35">
      <p className="font-label text-label-sm text-harvest-gold">{entry.name}</p>
      <p className="font-mono text-mono-md tabular-nums text-on-forest-green">
        {Number(entry.value).toLocaleString("en-IN")} ({entry.percent}%)
      </p>
    </div>
  );
}

export function AdminSignupsLineChart({ data = [] }) {
  const { t, formatDate } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const mapped = data.map((pt) => ({
    ...pt,
    label: formatDate(pt.date, { day: "numeric", month: "short", timeZone: "UTC" }),
  }));

  if (!ready || mapped.length === 0) {
    return (
      <div className="h-60 w-full rounded-xl bg-light-surface-container-low flex items-center justify-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t("admin.chartDateEmpty")}
        </p>
      </div>
    );
  }

  return (
    <div className="h-60 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={mapped} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#C2C8C1" strokeOpacity={0.45} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#424843" }}
            tickLine={false}
            axisLine={{ stroke: "#C2C8C1" }}
            minTickGap={18}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#424843" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<AdminSeriesTooltip valueLabel={t("admin.tabFarmers")} />} />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#3FA34D"
            strokeWidth={3}
            dot={{ r: 3, fill: "#0F2E1D", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#F2B33D", stroke: "#0F2E1D", strokeWidth: 2 }}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={650}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AdminLoginsBarChart({ data = [] }) {
  const { t, formatDate } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const mapped = data.map((pt) => ({
    ...pt,
    label: formatDate(pt.date, { day: "numeric", month: "short", timeZone: "UTC" }),
  }));

  if (!ready || mapped.length === 0) {
    return (
      <div className="h-60 w-full rounded-xl bg-light-surface-container-low flex items-center justify-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t("admin.chartDateEmpty")}
        </p>
      </div>
    );
  }

  return (
    <div className="h-60 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={mapped} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#C2C8C1" strokeOpacity={0.45} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#424843" }}
            tickLine={false}
            axisLine={{ stroke: "#C2C8C1" }}
            minTickGap={18}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#424843" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<AdminSeriesTooltip valueLabel={t("admin.tabLogins")} />} />
          <Bar
            dataKey="count"
            fill="#F2B33D"
            radius={[6, 6, 2, 2]}
            maxBarSize={28}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={650}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AdminProviderDonutChart({ googleUsers = 0, emailUsers = 0 }) {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const total = googleUsers + emailUsers;
  const slices = [
    {
      key: "google",
      name: t("admin.providerGoogle"),
      value: googleUsers,
      percent: total > 0 ? Math.round((googleUsers / total) * 100) : 0,
      color: "#F2B33D",
    },
    {
      key: "email",
      name: t("admin.providerEmail"),
      value: emailUsers,
      percent: total > 0 ? Math.round((emailUsers / total) * 100) : 0,
      color: "#0F2E1D",
    },
  ];

  const nonZero = slices.filter((s) => s.value > 0);

  if (!ready || total === 0) {
    return (
      <div className="h-60 w-full rounded-xl bg-light-surface-container-low flex items-center justify-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t("admin.chartDateEmpty")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-gutter-md min-w-0">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={76}
              paddingAngle={3}
              isAnimationActive={!prefersReducedMotion}
              animationDuration={650}
            >
              {nonZero.map((entry) => (
                <Cell key={entry.key} fill={entry.color} stroke="#FFFFFF" strokeWidth={1.5} />
              ))}
            </Pie>
            <Tooltip content={<AdminDonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-mono-lg text-forest-green tabular-nums">
            {total.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-gutter-md w-full">
        {slices.map((item) => (
          <div
            key={item.key}
            className="rounded-xl bg-light-surface-container-low px-gutter-sm py-2 flex items-center justify-between gap-2 min-w-0"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="font-label text-label-sm text-forest-green truncate">
                {item.name}
              </span>
            </span>
            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
              {item.percent}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
