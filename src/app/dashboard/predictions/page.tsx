"use client";

import { useEffect, useState } from "react";
import {
  Area,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Icon from "@/components/Icon";

interface ForecastPoint {
  month: string;
  historical: number | null;
  predicted: number | null;
  ciHigh: number | null;
  ciLow: number | null;
}

interface Prediction {
  id: string;
  kind: string;
  title: string;
  body: string;
  value: string;
  confidence: number;
  createdAt: string;
}

interface PredictionsData {
  confidence: number;
  confidenceDelta: number;
  projectedRevenue: string;
  growthDelta: number;
  forecast: ForecastPoint[];
  predictions: Prediction[];
}

const KIND_META: Record<string, { icon: string; tone: string }> = {
  revenue: { icon: "trending_up", tone: "text-primary" },
  churn: { icon: "warning_amber", tone: "text-error" },
  pipeline: { icon: "show_chart", tone: "text-tertiary" },
  ltv: { icon: "diamond", tone: "text-secondary" },
};

export default function PredictionsPage() {
  const [data, setData] = useState<PredictionsData | null>(null);

  useEffect(() => {
    fetch("/api/predictions")
      .then((r) => r.json())
      .then(setData);
  }, []);

  return (
    <section className="p-lg space-y-lg animate-fade-in">
      {/* ── Top stats grid ──────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-lg stagger">
        <div className="neo-glass rounded-xl p-lg border-l-4 border-primary col-span-1">
          <div className="flex justify-between items-start mb-md">
            <span className="text-label-caps text-on-surface-variant tracking-widest">
              Forecast Confidence
            </span>
            <Icon name="verified" className="text-primary" />
          </div>
          <div className="flex items-baseline gap-xs">
            <span className="text-display-xl font-display-xl">
              {data?.confidence ?? "—"}
            </span>
            <span className="text-headline-md text-primary">%</span>
          </div>
          <p className="text-body-sm text-on-surface-variant mt-sm">
            High-precision neural model active. Accuracy increased by{" "}
            {data?.confidenceDelta ?? 0}% since last refresh.
          </p>
        </div>
        <div className="neo-glass rounded-xl p-lg col-span-1">
          <div className="flex justify-between items-start mb-md">
            <span className="text-label-caps text-on-surface-variant tracking-widest">
              Projected Revenue (Q4)
            </span>
            <Icon name="trending_up" className="text-secondary" />
          </div>
          <div className="text-display-xl font-display-xl">
            {data?.projectedRevenue ?? "—"}
          </div>
          <p className="text-body-sm text-on-surface-variant mt-sm">
            Optimistic projection: +{data?.growthDelta ?? 0}% growth vs previous
            quarter.
          </p>
        </div>

        {/* AI insight ribbon spans 2 cols on lg */}
        <div className="lg:col-span-2 space-y-md">
          <div className="intelligence-soft rounded-xl p-md flex items-center justify-between gap-md">
            <div className="flex items-center gap-md flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full intelligence-gradient flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(14,165,233,0.4)]">
                <Icon name="psychology" filled className="text-on-primary" />
              </div>
              <div className="min-w-0">
                <span className="text-label-caps text-primary tracking-widest">
                  AI Insight
                </span>
                <p className="text-body-sm italic truncate">
                  &quot;Upcoming market volatility detected. Recommend
                  adjusting resource allocation in APAC.&quot;
                </p>
              </div>
            </div>
            <button className="text-primary hover:underline text-label-caps tracking-widest hidden sm:block">
              Details
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <div className="neo-glass rounded-xl p-md flex items-center gap-sm border border-outline-variant/20">
              <span className="w-2 h-2 rounded-full bg-error animate-ping flex-shrink-0" />
              <span className="text-label-caps tracking-widest">
                Anomalous Growth in SaaS Tier 2
              </span>
            </div>
            <div className="neo-glass rounded-xl p-md flex items-center gap-sm border border-outline-variant/20">
              <Icon name="bolt" className="text-tertiary text-[18px]" />
              <span className="text-label-caps tracking-widest">
                Churn Risk Reduced by 4%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Forecasting chart ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        <div className="lg:col-span-2 neo-glass rounded-xl p-lg border border-outline-variant/20 relative overflow-hidden">
          <div className="flex items-center justify-between mb-lg">
            <div>
              <h2 className="text-headline-lg font-headline-lg">
                Revenue Forecasting
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Real-time time-series projection vs historical baseline
              </p>
            </div>
            <div className="flex bg-surface-container rounded-full p-xs">
              <button className="px-md py-xs rounded-full bg-primary text-on-primary text-label-caps">
                12 Months
              </button>
              <button className="px-md py-xs rounded-full text-on-surface-variant hover:text-on-surface text-label-caps">
                Quarterly
              </button>
            </div>
          </div>

          <div className="h-80 w-full">
            {data && (
              <ResponsiveContainer>
                <ComposedChart
                  data={data.forecast}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="ci-grad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#89ceff" stopOpacity={0.18} />
                      <stop
                        offset="100%"
                        stopColor="#89ceff"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    stroke="#88929b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#88929b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#171c20",
                      border: "1px solid #3e4850",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#bec8d2" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ciHigh"
                    stroke="none"
                    fill="url(#ci-grad)"
                    isAnimationActive
                  />
                  <Area
                    type="monotone"
                    dataKey="ciLow"
                    stroke="none"
                    fill="#0f1418"
                    isAnimationActive
                  />
                  <Line
                    type="monotone"
                    dataKey="historical"
                    stroke="#bec8d2"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="#89ceff"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#89ceff" }}
                    activeDot={{ r: 6 }}
                  />
                  <Legend
                    iconType="line"
                    wrapperStyle={{ fontSize: 11, color: "#bec8d2" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Risk Factors panel */}
        <div className="neo-glass rounded-xl p-lg border border-outline-variant/20 space-y-md">
          <h3 className="text-headline-md font-headline-md">Risk Factors</h3>
          <div className="space-y-sm">
            <RiskRow label="Macro Economic" weight={0.72} tone="primary" />
            <RiskRow label="Product Adoption" weight={0.45} tone="tertiary" />
            <RiskRow label="Market Competition" weight={0.61} tone="secondary" />
            <RiskRow label="Pipeline Velocity" weight={0.83} tone="primary" />
            <RiskRow label="Geo-Regulatory" weight={0.31} tone="tertiary" />
          </div>
          <div className="border-t border-outline-variant/10 pt-md">
            <p className="text-label-caps text-on-surface-variant tracking-widest mb-sm">
              MODEL VERSION
            </p>
            <p className="font-data-mono text-body-sm">
              if-neural-v4.2.1 (mainline)
            </p>
          </div>
        </div>
      </div>

      {/* ── Prediction cards ──────────────────── */}
      <div>
        <h3 className="text-headline-md font-headline-md mb-md">
          Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          {!data
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="neo-glass rounded-xl p-lg border border-outline-variant/20 h-40 animate-pulse"
                />
              ))
            : data.predictions.map((p) => {
                const meta = KIND_META[p.kind] ?? KIND_META.revenue;
                return (
                  <div
                    key={p.id}
                    className="neo-glass rounded-xl p-lg border border-outline-variant/20 flex flex-col gap-sm relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
                    <div className="flex items-center gap-sm">
                      <Icon name={meta.icon} className={meta.tone} />
                      <span
                        className={`text-label-caps tracking-widest ${meta.tone}`}
                      >
                        {p.title}
                      </span>
                      <span className="ml-auto text-label-caps text-on-surface-variant">
                        {p.confidence.toFixed(1)}% conf
                      </span>
                    </div>
                    <h4 className="text-display-xl font-data-mono">
                      {p.value}
                    </h4>
                    <p className="text-body-sm text-on-surface-variant">
                      {p.body}
                    </p>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}

function RiskRow({
  label,
  weight,
  tone,
}: {
  label: string;
  weight: number;
  tone: "primary" | "secondary" | "tertiary";
}) {
  const colors = {
    primary: "bg-primary",
    secondary: "bg-secondary",
    tertiary: "bg-tertiary",
  } as const;
  return (
    <div className="space-y-xs">
      <div className="flex justify-between text-body-sm">
        <span>{label}</span>
        <span className="font-data-mono text-on-surface-variant">
          {(weight * 100).toFixed(0)}%
        </span>
      </div>
      <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${colors[tone]} transition-all duration-700`}
          style={{ width: `${weight * 100}%` }}
        />
      </div>
    </div>
  );
}
