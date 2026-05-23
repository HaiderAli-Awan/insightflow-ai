"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import KPICard from "@/components/KPICard";
import SalesVelocityChart from "@/components/SalesVelocityChart";
import SegmentDonut from "@/components/SegmentDonut";
import InsightCard from "@/components/InsightCard";

interface KPIs {
  totalRevenue: number;
  totalRevenueDelta: number;
  monthlyGrowth: number;
  monthlyGrowthDelta: number;
  activeCustomers: number;
  activeCustomersDelta: number;
  conversionRate: number;
  conversionRateDelta: number;
  lifetimeValue: number;
  avgLoadTime: number;
  dataUptime: number;
}

interface Insight {
  id: string;
  kind: string;
  title: string;
  body: string;
  ctaLabel: string;
}

function fmtMoney(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    fetch("/api/dashboard/kpis")
      .then((r) => r.json())
      .then(setKpis);
    fetch("/api/insights")
      .then((r) => r.json())
      .then((d) => setInsights(d.insights || []));
  }, []);

  return (
    <section className="p-lg space-y-xl animate-fade-in">
      {/* ── KPI grid ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg stagger">
        <KPICard
          label="TOTAL REVENUE"
          value={kpis ? fmtMoney(kpis.totalRevenue) : "$—"}
          delta={kpis?.totalRevenueDelta ?? 0}
          icon="payments"
          sparkline="M0 35 Q 25 35, 35 15 T 70 25 T 100 5"
        />
        <KPICard
          label="MONTHLY GROWTH"
          value={kpis ? `+${kpis.monthlyGrowth}%` : "—"}
          delta={kpis?.monthlyGrowthDelta ?? 0}
          icon="monitoring"
          sparkline="M0 38 Q 20 20, 40 30 T 80 10 T 100 5"
        />
        <KPICard
          label="ACTIVE CUSTOMERS"
          value={kpis ? kpis.activeCustomers.toLocaleString() : "—"}
          delta={kpis?.activeCustomersDelta ?? 0}
          icon="groups"
          sparkline="M0 10 Q 30 15, 50 30 T 100 35"
        />
        <KPICard
          label="CONVERSION RATE"
          value={kpis ? `${kpis.conversionRate}%` : "—"}
          delta={kpis?.conversionRateDelta ?? 0}
          icon="conversion_path"
          sparkline="M0 30 Q 10 10, 30 15 T 60 5 T 100 10"
        />
      </div>

      {/* ── Charts row ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        <div className="lg:col-span-8">
          <SalesVelocityChart />
        </div>
        <div className="lg:col-span-4">
          <SegmentDonut />
        </div>
      </div>

      {/* ── AI Insights ───────────────────────────── */}
      <div>
        <div className="flex items-center gap-sm mb-lg">
          <Icon name="psychology" filled className="text-primary" />
          <h4 className="text-headline-md font-headline-md text-on-surface">
            Autonomous AI Insights
          </h4>
          <span className="bg-primary/20 text-primary text-[10px] px-sm py-xs rounded-full font-bold ml-md animate-pulse">
            LIVE
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {insights.length === 0
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="neo-glass border border-outline-variant/20 rounded-xl p-lg min-h-[180px] animate-pulse"
                />
              ))
            : insights
                .slice(0, 3)
                .map((i) => <InsightCard key={i.id} {...i} />)}
        </div>
      </div>

      {/* ── Bottom strip: LTV + perf metrics ──────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-lg">
        <div className="md:col-span-2 neo-glass p-lg rounded-xl border border-outline-variant/20 h-48 flex flex-col justify-between">
          <span className="text-label-caps text-on-surface-variant tracking-widest">
            LIFETIME CUSTOMER VALUE
          </span>
          <h3 className="text-display-xl font-data-mono text-on-surface">
            {kpis ? fmtMoney(kpis.lifetimeValue) : "—"}
          </h3>
          <div className="w-full bg-surface-container-highest rounded-full h-1">
            <div
              className="bg-primary h-full rounded-full transition-all duration-700"
              style={{ width: "75%" }}
            />
          </div>
        </div>
        <div className="neo-glass p-lg rounded-xl border border-outline-variant/20 h-48 flex flex-col justify-center items-center text-center">
          <Icon name="speed" className="text-primary text-4xl mb-md" />
          <h3 className="text-headline-md font-data-mono text-on-surface">
            {kpis ? `${kpis.avgLoadTime}s` : "—"}
          </h3>
          <span className="text-label-caps text-on-surface-variant tracking-widest">
            AVG LOAD TIME
          </span>
        </div>
        <div className="neo-glass p-lg rounded-xl border border-outline-variant/20 h-48 flex flex-col justify-center items-center text-center">
          <Icon name="security" className="text-secondary text-4xl mb-md" />
          <h3 className="text-headline-md font-data-mono text-on-surface">
            {kpis ? `${kpis.dataUptime}%` : "—"}
          </h3>
          <span className="text-label-caps text-on-surface-variant tracking-widest">
            DATA UPTIME
          </span>
        </div>
      </div>
    </section>
  );
}
