"use client";

import { useEffect, useState } from "react";

type Period = "W" | "M" | "Y";

interface Bucket {
  label: string;
  value: number;
  revenue: number;
}

export default function SalesVelocityChart() {
  const [period, setPeriod] = useState<Period>("W");
  const [data, setData] = useState<Bucket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/dashboard/sales-velocity?period=${period}`)
      .then((r) => r.json())
      .then((d) => setData(d.data || []))
      .finally(() => setLoading(false));
  }, [period]);

  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="neo-glass p-lg rounded-xl border border-outline-variant/20">
      <div className="flex justify-between items-start mb-lg">
        <div>
          <h4 className="text-headline-md font-headline-md text-on-surface">
            Sales Velocity
          </h4>
          <p className="text-body-sm text-on-surface-variant">
            Real-time revenue attribution per channel
          </p>
        </div>
        <div className="flex bg-surface-container-highest/30 p-xs rounded-lg border border-outline-variant/20">
          {(["W", "M", "Y"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-md py-xs text-label-caps rounded-md transition-all ${
                period === p
                  ? "text-primary bg-primary/10"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full relative">
        {/* Grid lines */}
        <div className="absolute inset-0 grid grid-rows-4 pointer-events-none">
          <div className="border-t border-outline-variant/10" />
          <div className="border-t border-outline-variant/10" />
          <div className="border-t border-outline-variant/10" />
          <div className="border-t border-outline-variant/10" />
        </div>

        {/* Bars */}
        <div className="absolute inset-0 flex items-end gap-sm px-sm pb-md">
          {loading
            ? Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-1/2 bg-surface-container-high/40 rounded-t-sm animate-pulse"
                />
              ))
            : data.map((bucket, i) => {
                const heightPct = Math.max((bucket.value / max) * 100, 5);
                const peak = bucket.value === max;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-xs">
                    <div
                      className={`w-full rounded-t-sm bg-primary/30 border-t border-primary/60 transition-all duration-500 ${
                        peak
                          ? "shadow-[0_-5px_15px_rgba(137,206,255,0.3)]"
                          : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] text-on-surface-variant font-label-caps">
                      {bucket.label}
                    </span>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
