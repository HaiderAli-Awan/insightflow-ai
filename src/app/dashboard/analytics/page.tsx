"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

interface Summary {
  totalRevenue: number;
  totalRevenueDelta: number;
  conversionRate: number;
  conversionRateDelta: number;
  activeUsers: number;
  activeUsersDelta: number;
  aiEfficiency: number;
  aiEfficiencyDelta: number;
  departments: string[];
}

interface Txn {
  id: string;
  txnCode: string;
  department: string;
  revenue: number;
  status: string;
  stream: string;
  occurredAt: string;
}

interface TxnPage {
  page: number;
  totalPages: number;
  total: number;
  transactions: Txn[];
}

function fmtMoney(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

const STREAMS = [
  { value: "all", label: "Direct & Enterprise" },
  { value: "direct", label: "Direct" },
  { value: "enterprise", label: "Enterprise" },
  { value: "self-serve", label: "Self-Serve" },
  { value: "partner", label: "Partner" },
];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [txnPage, setTxnPage] = useState<TxnPage | null>(null);
  const [dept, setDept] = useState("all");
  const [stream, setStream] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const qs = new URLSearchParams({ dept, stream });
    fetch(`/api/analytics/summary?${qs}`)
      .then((r) => r.json())
      .then(setSummary);
  }, [dept, stream]);

  useEffect(() => {
    const qs = new URLSearchParams({
      dept,
      stream,
      page: String(page),
      limit: "8",
    });
    fetch(`/api/analytics/transactions?${qs}`)
      .then((r) => r.json())
      .then(setTxnPage);
  }, [dept, stream, page]);

  function resetPage() {
    setPage(1);
  }

  return (
    <section className="p-lg space-y-lg animate-fade-in">
      {/* ── Filter bar ──────────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-md flex flex-col md:flex-row gap-md md:items-end">
        <div className="flex-1 min-w-[180px]">
          <label className="text-label-caps text-on-surface-variant block mb-xs tracking-widest">
            Date Range
          </label>
          <div className="px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 flex items-center gap-sm">
            <Icon name="calendar_today" className="text-base text-on-surface-variant" />
            <span className="text-body-sm">Oct 01 — Oct 31, 2024</span>
            <Icon name="expand_more" className="text-base text-on-surface-variant ml-auto" />
          </div>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="text-label-caps text-on-surface-variant block mb-xs tracking-widest">
            Department
          </label>
          <select
            value={dept}
            onChange={(e) => {
              setDept(e.target.value);
              resetPage();
            }}
            className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 text-body-sm focus:outline-none focus:border-primary/60"
          >
            <option value="all">All Departments</option>
            {summary?.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="text-label-caps text-on-surface-variant block mb-xs tracking-widest">
            Revenue Stream
          </label>
          <select
            value={stream}
            onChange={(e) => {
              setStream(e.target.value);
              resetPage();
            }}
            className="w-full px-md py-sm rounded-lg border border-outline-variant/30 bg-surface-container-lowest/40 text-body-sm focus:outline-none focus:border-primary/60"
          >
            {STREAMS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-xs">
          <button
            onClick={() => {
              setDept("all");
              setStream("all");
              resetPage();
            }}
            className="p-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-colors"
            aria-label="Reset filters"
          >
            <Icon name="filter_alt_off" />
          </button>
          <button
            onClick={() => {
              setPage(page);
            }}
            className="p-sm rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-colors"
            aria-label="Refresh"
          >
            <Icon name="refresh" />
          </button>
        </div>
      </div>

      {/* ── KPI bars ────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg stagger">
        <AnalyticsCard
          label="Total Revenue"
          value={summary ? fmtMoney(summary.totalRevenue) : "—"}
          delta={summary?.totalRevenueDelta ?? 0}
          icon="payments"
          comparison="vs $1.1M previous month"
          progress={86}
        />
        <AnalyticsCard
          label="Conversion Rate"
          value={summary ? `${summary.conversionRate}%` : "—"}
          delta={summary?.conversionRateDelta ?? 0}
          icon="trending_up"
          comparison="vs 5.12% previous month"
          progress={66}
        />
        <AnalyticsCard
          label="Active Users"
          value={summary ? summary.activeUsers.toLocaleString() : "—"}
          delta={summary?.activeUsersDelta ?? 0}
          icon="group"
          comparison="vs 66.0k previous month"
          progress={92}
        />
        <AnalyticsCard
          label="AI Efficiency"
          value={summary ? `${summary.aiEfficiency}%` : "—"}
          delta={summary?.aiEfficiencyDelta ?? 0}
          icon="psychology"
          comparison="System optimization active"
          progress={94}
          gradient
        />
      </div>

      {/* ── Forecast hero card ─────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg space-y-md">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-md">
          <div>
            <h4 className="text-headline-md font-headline-md">
              Revenue Projection
            </h4>
            <p className="text-body-sm text-on-surface-variant">
              Real-time comparison vs historical benchmark
            </p>
          </div>
          <div className="flex gap-md text-label-caps text-on-surface-variant">
            <span className="flex items-center gap-xs">
              <span className="w-3 h-0.5 bg-primary" /> Current Period
            </span>
            <span className="flex items-center gap-xs">
              <span className="w-3 h-0.5 border-t border-dashed border-on-surface-variant" />
              Historical
            </span>
          </div>
        </div>
        <div className="h-64 rounded-lg border border-outline-variant/20 bg-surface-container-lowest/40 relative overflow-hidden p-md">
          <svg viewBox="0 0 800 240" className="w-full h-full" preserveAspectRatio="none">
            {[60, 120, 180].map((y) => (
              <line
                key={y}
                x1="0"
                x2="800"
                y1={y}
                y2={y}
                stroke="rgba(136, 146, 155, 0.1)"
                strokeWidth="1"
              />
            ))}
            {/* Historical baseline (dashed) */}
            <path
              d="M0 200 Q 100 180, 200 170 T 400 150 T 600 130 T 800 110"
              stroke="rgba(188, 200, 210, 0.4)"
              strokeWidth="2"
              strokeDasharray="6 4"
              fill="none"
            />
            {/* Current with shaded area */}
            <path
              d="M0 210 Q 100 170, 200 150 T 400 100 T 600 75 T 800 50 L 800 240 L 0 240 Z"
              fill="url(#grad-area)"
            />
            <path
              d="M0 210 Q 100 170, 200 150 T 400 100 T 600 75 T 800 50"
              stroke="#89ceff"
              strokeWidth="3"
              fill="none"
              className="glow-line"
            />
            <defs>
              <linearGradient id="grad-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="rgba(137, 206, 255, 0.3)" />
                <stop offset="100%" stopColor="rgba(137, 206, 255, 0)" />
              </linearGradient>
            </defs>
            {/* Peak callout */}
            <circle cx="400" cy="100" r="6" fill="#0f1418" stroke="#89ceff" strokeWidth="2" />
          </svg>
          <div className="absolute top-md left-1/2 -translate-x-1/2 px-md py-xs rounded-full intelligence-soft text-primary text-label-caps">
            Peak: $142k
          </div>
        </div>
      </div>

      {/* ── AI Action Center ────────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 p-lg space-y-md">
        <h4 className="text-headline-md font-headline-md">AI Action Center</h4>
        <div className="space-y-sm">
          <div className="border-l-2 border-primary pl-md py-sm">
            <p className="text-label-caps text-primary mb-xs">INSIGHT</p>
            <p className="text-body-sm">
              Unusual traffic spike detected from North America. Recommend
              adjusting regional server scaling.
            </p>
          </div>
          <div className="border-l-2 border-tertiary pl-md py-sm">
            <p className="text-label-caps text-tertiary mb-xs">EFFICIENCY ALERT</p>
            <p className="text-body-sm">
              Ad spend on &lsquo;Enterprise&rsquo; segment is yielding 12% lower
              ROI than predicted benchmark.
            </p>
          </div>
        </div>
        <button className="w-full py-md rounded-full intelligence-gradient text-on-primary font-bold tracking-widest text-label-caps shadow-[0_0_20px_rgba(137,206,255,0.3)] hover:scale-[1.01] transition-transform">
          OPTIMIZE NOW
        </button>
      </div>

      {/* ── Transactions table ──────────────────── */}
      <div className="neo-glass rounded-xl border border-outline-variant/20 overflow-hidden">
        <div className="p-lg flex flex-col sm:flex-row justify-between gap-md sm:items-end border-b border-outline-variant/10">
          <div>
            <h4 className="text-headline-md font-headline-md">
              Transactional Intelligence
            </h4>
            <p className="text-body-sm text-on-surface-variant">
              Real-time feed of cross-department revenue streams
            </p>
          </div>
          <div className="flex gap-xs">
            <button className="px-md py-xs rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-colors flex items-center gap-xs text-label-caps">
              <Icon name="picture_as_pdf" className="text-base" />
              PDF
            </button>
            <button className="px-md py-xs rounded-lg border border-outline-variant/30 hover:bg-surface-bright/10 transition-colors flex items-center gap-xs text-label-caps">
              <Icon name="table_chart" className="text-base" />
              Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-outline-variant/10">
                <th className="px-lg py-md text-left text-label-caps text-on-surface-variant text-[11px] tracking-widest">
                  Transaction ID
                </th>
                <th className="px-lg py-md text-left text-label-caps text-on-surface-variant text-[11px] tracking-widest">
                  Department
                </th>
                <th className="px-lg py-md text-left text-label-caps text-on-surface-variant text-[11px] tracking-widest">
                  Stream
                </th>
                <th className="px-lg py-md text-right text-label-caps text-on-surface-variant text-[11px] tracking-widest">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              {!txnPage
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-outline-variant/5">
                      <td colSpan={4} className="px-lg py-md">
                        <div className="h-4 w-full bg-surface-container-high/30 rounded animate-pulse" />
                      </td>
                    </tr>
                  ))
                : txnPage.transactions.map((t, i) => (
                    <tr
                      key={t.id}
                      className={`border-b border-outline-variant/5 hover:bg-surface-bright/5 transition-colors ${
                        i % 2 === 1 ? "bg-surface-container-low/40" : ""
                      }`}
                    >
                      <td className="px-lg py-md font-data-mono text-body-sm">
                        {t.txnCode}
                      </td>
                      <td className="px-lg py-md text-body-sm">
                        {t.department}
                      </td>
                      <td className="px-lg py-md text-body-sm capitalize text-on-surface-variant">
                        {t.stream}
                      </td>
                      <td className="px-lg py-md text-right font-data-mono text-primary">
                        {fmtMoney(t.revenue)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        <div className="px-lg py-md flex justify-between items-center border-t border-outline-variant/10">
          <span className="text-body-sm text-on-surface-variant">
            {txnPage
              ? `Showing ${txnPage.transactions.length} of ${txnPage.total.toLocaleString()} transactions`
              : "Loading..."}
          </span>
          <div className="flex items-center gap-xs">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-xs rounded-md border border-outline-variant/30 hover:bg-surface-bright/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Icon name="chevron_left" />
            </button>
            <span className="px-md py-xs rounded-md bg-primary/10 text-primary text-label-caps">
              {page} / {txnPage?.totalPages ?? 1}
            </span>
            <button
              disabled={!txnPage || page >= txnPage.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-xs rounded-md border border-outline-variant/30 hover:bg-surface-bright/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Icon name="chevron_right" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function AnalyticsCard({
  label,
  value,
  delta,
  icon,
  comparison,
  progress,
  gradient,
}: {
  label: string;
  value: string;
  delta: number;
  icon: string;
  comparison: string;
  progress: number;
  gradient?: boolean;
}) {
  const isUp = delta >= 0;
  return (
    <div className="neo-glass p-lg rounded-xl border border-outline-variant/20 space-y-sm">
      <div className="flex justify-between items-start">
        <span className="text-label-caps text-on-surface-variant tracking-widest">
          {label}
        </span>
        <Icon name={icon} className="text-on-surface-variant text-base" />
      </div>
      <div className="flex items-baseline gap-sm">
        <h3 className="text-headline-lg font-data-mono">{value}</h3>
        <span
          className={`text-body-sm font-bold ${isUp ? "text-primary" : "text-error"}`}
        >
          {isUp ? "+" : ""}
          {delta}%
        </span>
      </div>
      <div className="w-full h-1 rounded-full bg-surface-container-highest overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            gradient ? "intelligence-gradient" : "bg-primary"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-body-sm text-on-surface-variant">{comparison}</p>
    </div>
  );
}
